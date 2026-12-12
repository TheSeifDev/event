import { randomBytes } from "node:crypto";
import { and, eq, ne, sql } from "drizzle-orm";
import {
  db,
  events,
  isPgUniqueViolation,
  tickets,
  type Database,
} from "@/server/db";
import type { RegisterAttendeeInput } from "@/lib/validators/registration";
import { ConflictError, NotFoundError } from "./errors";

type DbExecutor = Database | Parameters<Parameters<Database["transaction"]>[0]>[0];

type EventRow = typeof events.$inferSelect;
type TicketRow = typeof tickets.$inferSelect;

/** Opaque 256-bit token — carries no event or attendee data. */
function generateTicketToken(): string {
  return randomBytes(32).toString("hex");
}

function countActiveTickets(executor: DbExecutor, eventId: string) {
  return executor
    .select({ total: sql<number>`count(*)::int` })
    .from(tickets)
    .where(and(eq(tickets.eventId, eventId), ne(tickets.status, "cancelled")));
}

async function findTicketByEmail(
  executor: DbExecutor,
  eventId: string,
  email: string,
): Promise<TicketRow | undefined> {
  const [ticket] = await executor
    .select()
    .from(tickets)
    .where(and(eq(tickets.eventId, eventId), eq(tickets.email, email)))
    .limit(1);

  return ticket;
}

/** Public event view for `/e/[slug]`, including how many seats are left. */
export async function getPublicEventBySlug(slug: string) {
  const [event] = await db
    .select()
    .from(events)
    .where(eq(events.slug, slug))
    .limit(1);

  if (!event) {
    throw new NotFoundError("Event not found");
  }

  const [{ total }] = await countActiveTickets(db, event.id);
  const registered = Number(total ?? 0);

  return {
    event,
    registered,
    remaining: Math.max(0, event.capacity - registered),
    isFull: registered >= event.capacity,
    isOpen: event.registrationOpen && registered < event.capacity,
  };
}

/**
 * Registers an attendee for the event identified by `slug`.
 *
 * The event row is locked (`FOR UPDATE`) before counting seats, so concurrent
 * requests cannot both pass the `sold < capacity` check and oversell the event.
 * A duplicate email returns the existing ticket instead of failing.
 */
export async function registerAttendee(slug: string, input: RegisterAttendeeInput) {
  // The unique index on (event_id, email) only matches identical strings, so
  // normalize here too instead of trusting every caller to run the validator.
  const email = input.email.trim().toLowerCase();

  const [event] = await db
    .select()
    .from(events)
    .where(eq(events.slug, slug))
    .limit(1);

  if (!event) {
    throw new NotFoundError("Event not found");
  }

  const existing = await findTicketByEmail(db, event.id, email);
  if (existing) {
    return { ticket: existing, event, alreadyRegistered: true };
  }

  if (!event.registrationOpen) {
    throw new ConflictError("Registration is closed for this event");
  }

  return db.transaction(async (tx) => {
    const [lockedEvent] = await tx
      .select()
      .from(events)
      .where(eq(events.id, event.id))
      .limit(1)
      .for("update");

    if (!lockedEvent) {
      throw new NotFoundError("Event not found");
    }

    if (!lockedEvent.registrationOpen) {
      throw new ConflictError("Registration is closed for this event");
    }

    const [{ total }] = await countActiveTickets(tx, lockedEvent.id);
    if (Number(total ?? 0) >= lockedEvent.capacity) {
      throw new ConflictError("This event is fully booked");
    }

    try {
      // Savepoint: a unique violation aborts only the insert, not the whole
      // transaction, so the losing request can still read the winner's ticket.
      const [ticket] = await tx.transaction((savepoint) =>
        savepoint
          .insert(tickets)
          .values({
            orgId: lockedEvent.orgId,
            eventId: lockedEvent.id,
            attendeeName: input.name,
            email,
            phone: input.phone,
            token: generateTicketToken(),
            status: "outside",
          })
          .returning(),
      );

      return { ticket, event: lockedEvent as EventRow, alreadyRegistered: false };
    } catch (error) {
      if (!isPgUniqueViolation(error)) {
        throw error;
      }

      const raced = await findTicketByEmail(tx, lockedEvent.id, email);
      if (raced) {
        return {
          ticket: raced,
          event: lockedEvent as EventRow,
          alreadyRegistered: true,
        };
      }

      throw error;
    }
  });
}

/** Looks a ticket up by its opaque token, together with the event it belongs to. */
export async function getTicketByToken(token: string) {
  const [ticket] = await db
    .select()
    .from(tickets)
    .where(eq(tickets.token, token))
    .limit(1);

  if (!ticket) {
    throw new NotFoundError("Ticket not found");
  }

  const [event] = await db
    .select()
    .from(events)
    .where(and(eq(events.id, ticket.eventId), eq(events.orgId, ticket.orgId)))
    .limit(1);

  if (!event) {
    throw new NotFoundError("Ticket not found");
  }

  return { ticket, event };
}
