import { and, eq } from "drizzle-orm";
import { checkIns, db, events, tickets, ticketTypes } from "@/server/db";
import type { ScanInput } from "@/lib/validators/scan";
import { ConflictError, NotFoundError } from "./errors";

type TicketStatus = typeof tickets.$inferSelect.status;

/**
 * Marks a ticket in or out.
 *
 * The ticket row is locked, then updated conditionally on the status it had
 * when we read it, and the check-in row is written in the same transaction.
 * Two simultaneous scans of the same ticket therefore produce exactly one
 * check-in: the loser's conditional update matches nothing.
 *
 * The lookup always carries `event_id`, so a QR code from another event is
 * rejected instead of checking someone into the wrong door.
 */
export async function scanTicket(
  orgId: string,
  eventId: string,
  input: ScanInput,
  scannedBy: string,
) {
  return db.transaction(async (tx) => {
    const [event] = await tx
      .select()
      .from(events)
      .where(and(eq(events.id, eventId), eq(events.orgId, orgId)))
      .limit(1);

    if (!event) {
      throw new NotFoundError("Event not found");
    }

    if (event.trackExit === false && input.direction === "out") {
      throw new ConflictError("Exit scanning is disabled for this event");
    }

    const ticketMatch = input.token
      ? eq(tickets.token, input.token)
      : eq(tickets.id, input.ticketId as string);

    const [ticket] = await tx
      .select()
      .from(tickets)
      .where(
        and(ticketMatch, eq(tickets.eventId, eventId), eq(tickets.orgId, orgId)),
      )
      .limit(1)
      .for("update");

    if (!ticket) {
      throw new NotFoundError("This ticket is not valid for this event");
    }

    if (ticket.status === "cancelled") {
      throw new ConflictError("This ticket was cancelled");
    }

    const nextStatus: TicketStatus = input.direction === "in" ? "inside" : "outside";

    if (ticket.status === nextStatus) {
      throw new ConflictError(
        input.direction === "in"
          ? "This attendee is already inside"
          : "This attendee is already outside",
      );
    }

    const [updated] = await tx
      .update(tickets)
      .set({ status: nextStatus })
      .where(
        and(
          eq(tickets.id, ticket.id),
          eq(tickets.orgId, orgId),
          eq(tickets.status, ticket.status),
        ),
      )
      .returning();

    if (!updated) {
      throw new ConflictError(
        "This ticket changed while you were scanning it, please scan again",
      );
    }

    const [checkIn] = await tx
      .insert(checkIns)
      .values({
        orgId,
        eventId,
        ticketId: updated.id,
        scannedBy,
        direction: input.direction,
      })
      .returning();

    let ticketTypeName: string | null = null;
    if (updated.ticketTypeId) {
      const [type] = await tx
        .select({ name: ticketTypes.name })
        .from(ticketTypes)
        .where(
          and(
            eq(ticketTypes.id, updated.ticketTypeId),
            eq(ticketTypes.orgId, orgId),
          ),
        )
        .limit(1);
      ticketTypeName = type?.name ?? null;
    }

    return {
      ticket: updated,
      event,
      direction: input.direction,
      checkIn,
      ticketTypeName,
    };
  });
}
