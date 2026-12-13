import { randomBytes } from "node:crypto";
import { and, asc, desc, eq, getTableColumns, ilike, ne, or, sql } from "drizzle-orm";
import {
  db,
  events,
  eventStaff,
  isPgUniqueViolation,
  members,
  tickets,
  ticketTypes,
  type Database,
} from "@/server/db";
import type {
  AssignStaffInput,
  AttendeesQueryInput,
  CreateEventInput,
  TicketTypeInput,
  UpdateEventInput,
} from "@/lib/validators/events";
import { createCsvStream } from "@/lib/csv";
import { ConflictError, NotFoundError, ValidationError } from "./errors";

type DbExecutor = Database | Parameters<Parameters<Database["transaction"]>[0]>[0];

function buildEventSlug(name: string): string {
  const base = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  const prefix = base.length > 0 ? base : "event";
  const suffix = randomBytes(3).toString("hex");
  return `${prefix}-${suffix}`;
}

async function findOrgEvent(executor: DbExecutor, orgId: string, eventId: string) {
  const [event] = await executor
    .select()
    .from(events)
    .where(and(eq(events.id, eventId), eq(events.orgId, orgId)))
    .limit(1);

  if (!event) {
    throw new NotFoundError("Event not found");
  }

  return event;
}

/** Creates an event scoped to `orgId` with an automatically generated unique slug. */
export async function createEvent(orgId: string, input: CreateEventInput) {
  if (input.endsAt && input.endsAt < input.startsAt) {
    throw new ValidationError("End date must be on or after start date");
  }

  if (input.ticketTypes?.length) {
    const totalQuota = input.ticketTypes.reduce((sum, t) => sum + t.quota, 0);
    if (totalQuota > input.capacity) {
      throw new ValidationError("Total ticket type quotas cannot exceed event capacity");
    }
  }

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await insertEventWithTicketTypes(orgId, input);
    } catch (error) {
      // A slug collision aborts the whole transaction, so retry in a fresh one.
      if (!isPgUniqueViolation(error)) {
        throw error;
      }
    }
  }

  throw new ConflictError("Could not generate a unique event slug");
}

async function insertEventWithTicketTypes(
  orgId: string,
  input: CreateEventInput,
) {
  return db.transaction(async (tx) => {
    const [createdEvent] = await tx
      .insert(events)
      .values({
        orgId,
        name: input.name,
        slug: buildEventSlug(input.name),
        description: input.description ?? null,
        location: input.location ?? null,
        startsAt: input.startsAt,
        endsAt: input.endsAt ?? null,
        capacity: input.capacity,
        registrationOpen: input.registrationOpen ?? true,
        trackExit: input.trackExit ?? true,
        isPublic: input.isPublic ?? false,
      })
      .returning();

    const createdTicketTypes = input.ticketTypes?.length
      ? await tx
          .insert(ticketTypes)
          .values(
            input.ticketTypes.map((t) => ({
              orgId,
              eventId: createdEvent.id,
              name: t.name,
              quota: t.quota,
            })),
          )
          .returning()
      : [];

    return { event: createdEvent, ticketTypes: createdTicketTypes };
  });
}

/** Updates an existing event (including toggling `registrationOpen`) within `orgId`. */
export async function updateEvent(
  orgId: string,
  eventId: string,
  input: UpdateEventInput,
) {
  const existing = await findOrgEvent(db, orgId, eventId);

  const effectiveStartsAt = input.startsAt ?? existing.startsAt;
  const effectiveEndsAt =
    input.endsAt !== undefined ? input.endsAt : existing.endsAt;

  if (effectiveEndsAt && effectiveEndsAt < effectiveStartsAt) {
    throw new ValidationError("End date must be on or after start date");
  }

  const updatePayload: Partial<typeof events.$inferInsert> = {
    updatedAt: new Date(),
  };

  if (input.name !== undefined) updatePayload.name = input.name;
  if (input.description !== undefined) updatePayload.description = input.description;
  if (input.location !== undefined) updatePayload.location = input.location;
  if (input.startsAt !== undefined) updatePayload.startsAt = input.startsAt;
  if (input.endsAt !== undefined) updatePayload.endsAt = input.endsAt;
  if (input.capacity !== undefined) {
    const [{ total }] = await db
      .select({ total: sql<number>`count(*)::int` })
      .from(tickets)
      .where(and(eq(tickets.eventId, eventId), ne(tickets.status, "cancelled")));

    if (input.capacity < Number(total ?? 0)) {
      throw new ValidationError(
        "Capacity cannot be lower than the number of active tickets",
      );
    }

    updatePayload.capacity = input.capacity;
  }
  if (input.registrationOpen !== undefined) {
    updatePayload.registrationOpen = input.registrationOpen;
  }
  if (input.trackExit !== undefined) {
    updatePayload.trackExit = input.trackExit;
  }
  if (input.isPublic !== undefined) {
    updatePayload.isPublic = input.isPublic;
  }

  const [updated] = await db
    .update(events)
    .set(updatePayload)
    .where(and(eq(events.id, eventId), eq(events.orgId, orgId)))
    .returning();

  if (!updated) {
    throw new NotFoundError("Event not found");
  }

  return updated;
}

/** Creates a ticket type for an event owned by `orgId` while enforcing event capacity. */
export async function createTicketType(
  orgId: string,
  eventId: string,
  input: TicketTypeInput,
) {
  return db.transaction(async (tx) => {
    const event = await findOrgEvent(tx, orgId, eventId);

    const [totals] = await tx
      .select({
        allocated: sql<number>`coalesce(sum(${ticketTypes.quota}), 0)::int`,
      })
      .from(ticketTypes)
      .where(and(eq(ticketTypes.orgId, orgId), eq(ticketTypes.eventId, eventId)));

    const allocated = Number(totals?.allocated ?? 0);
    if (allocated + input.quota > event.capacity) {
      throw new ValidationError("Total ticket type quotas cannot exceed event capacity");
    }

    const [created] = await tx
      .insert(ticketTypes)
      .values({
        orgId,
        eventId,
        name: input.name,
        quota: input.quota,
      })
      .returning();

    return created;
  });
}

/** Assigns an existing org member or creates an OC member in `orgId` and links them to the event. */
export async function assignStaff(
  orgId: string,
  eventId: string,
  input: AssignStaffInput,
) {
  return db.transaction(async (tx) => {
    await findOrgEvent(tx, orgId, eventId);

    let member: typeof members.$inferSelect | undefined;

    if ("memberId" in input) {
      const [found] = await tx
        .select()
        .from(members)
        .where(and(eq(members.id, input.memberId), eq(members.orgId, orgId)))
        .limit(1);

      if (!found) {
        throw new NotFoundError("Member not found");
      }
      member = found;
    } else {
      const normalizedEmail = input.email.trim().toLowerCase();
      const [found] = await tx
        .select()
        .from(members)
        .where(and(eq(members.email, normalizedEmail), eq(members.orgId, orgId)))
        .limit(1);

      if (found) {
        member = found;
      } else {
        const [created] = await tx
          .insert(members)
          .values({
            orgId,
            email: normalizedEmail,
            name: input.name,
            role: "oc",
          })
          .returning();
        member = created;
      }
    }

    const [existingAssignment] = await tx
      .select()
      .from(eventStaff)
      .where(
        and(
          eq(eventStaff.orgId, orgId),
          eq(eventStaff.eventId, eventId),
          eq(eventStaff.memberId, member.id),
        ),
      )
      .limit(1);

    if (existingAssignment) {
      throw new ConflictError("Staff member is already assigned to this event");
    }

    try {
      const [assignment] = await tx
        .insert(eventStaff)
        .values({
          orgId,
          eventId,
          memberId: member.id,
        })
        .returning();

      return { assignment, member };
    } catch (error) {
      if (isPgUniqueViolation(error)) {
        throw new ConflictError("Staff member is already assigned to this event");
      }
      throw error;
    }
  });
}

/** Escapes LIKE/ILIKE wildcard characters so user input is matched literally. */
export function sanitizeLikeInput(raw: string): string {
  return raw.trim().replace(/[\\%_]/g, "\\$&");
}

/** Lists all events belonging to `orgId` ordered by start date descending. */
export async function listEvents(orgId: string) {
  return db
    .select()
    .from(events)
    .where(eq(events.orgId, orgId))
    .orderBy(desc(events.startsAt));
}

/** Lists only the events a door-staff member is assigned to inside `orgId`. */
export async function listEventsForMember(orgId: string, memberId: string) {
  return db
    .select({ ...getTableColumns(events) })
    .from(events)
    .innerJoin(
      eventStaff,
      and(eq(eventStaff.eventId, events.id), eq(eventStaff.orgId, orgId)),
    )
    .where(
      and(eq(events.orgId, orgId), eq(eventStaff.memberId, memberId)),
    )
    .orderBy(desc(events.startsAt));
}

/** Fetches a single event and its ticket types within `orgId`. */
export async function getEventDetail(orgId: string, eventId: string) {
  const event = await findOrgEvent(db, orgId, eventId);
  const types = await db
    .select()
    .from(ticketTypes)
    .where(and(eq(ticketTypes.orgId, orgId), eq(ticketTypes.eventId, eventId)))
    .orderBy(asc(ticketTypes.createdAt));

  return { event, ticketTypes: types };
}

/** Lists OC/staff members assigned to an event owned by `orgId`. */
export async function listEventStaff(orgId: string, eventId: string) {
  await findOrgEvent(db, orgId, eventId);

  return db
    .select({
      assignmentId: eventStaff.id,
      assignedAt: eventStaff.createdAt,
      memberId: members.id,
      name: members.name,
      email: members.email,
      role: members.role,
    })
    .from(eventStaff)
    .innerJoin(members, and(eq(eventStaff.memberId, members.id), eq(members.orgId, orgId)))
    .where(and(eq(eventStaff.orgId, orgId), eq(eventStaff.eventId, eventId)))
    .orderBy(desc(eventStaff.createdAt));
}

/** Searches attendees by name or phone (ILIKE) with pagination within `orgId`. */
export async function listAttendees(
  orgId: string,
  eventId: string,
  query: AttendeesQueryInput,
) {
  await findOrgEvent(db, orgId, eventId);

  const sanitized = sanitizeLikeInput(query.q ?? "");
  const baseWhere = and(eq(tickets.orgId, orgId), eq(tickets.eventId, eventId));
  const whereClause = sanitized
    ? and(
        baseWhere,
        or(
          ilike(tickets.attendeeName, `%${sanitized}%`),
          ilike(tickets.phone, `%${sanitized}%`),
        ),
      )
    : baseWhere;

  const [{ total }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(tickets)
    .where(whereClause);

  const totalCount = Number(total ?? 0);
  const items = await db
    .select({
      id: tickets.id,
      eventId: tickets.eventId,
      ticketTypeId: tickets.ticketTypeId,
      ticketTypeName: ticketTypes.name,
      attendeeName: tickets.attendeeName,
      email: tickets.email,
      phone: tickets.phone,
      status: tickets.status,
      createdAt: tickets.createdAt,
    })
    .from(tickets)
    .leftJoin(
      ticketTypes,
      and(eq(tickets.ticketTypeId, ticketTypes.id), eq(ticketTypes.orgId, orgId)),
    )
    .where(whereClause)
    .orderBy(desc(tickets.createdAt))
    .limit(query.limit)
    .offset((query.page - 1) * query.limit);

  return {
    items,
    pagination: {
      page: query.page,
      limit: query.limit,
      total: totalCount,
      totalPages: Math.max(1, Math.ceil(totalCount / query.limit)),
    },
  };
}

/** Computes live attendance stats for an event in `orgId` using one aggregate query. */
export async function getEventStats(orgId: string, eventId: string) {
  const [row] = await db
    .select({
      eventId: events.id,
      capacity: events.capacity,
      registered: sql<number>`count(${tickets.id}) filter (where ${tickets.status} <> 'cancelled')::int`,
      inside: sql<number>`count(${tickets.id}) filter (where ${tickets.status} = 'inside')::int`,
      outside: sql<number>`count(${tickets.id}) filter (where ${tickets.status} = 'outside')::int`,
      cancelled: sql<number>`count(${tickets.id}) filter (where ${tickets.status} = 'cancelled')::int`,
    })
    .from(events)
    .leftJoin(
      tickets,
      and(eq(tickets.eventId, events.id), eq(tickets.orgId, orgId)),
    )
    .where(and(eq(events.id, eventId), eq(events.orgId, orgId)))
    .groupBy(events.id, events.capacity);

  if (!row) {
    throw new NotFoundError("Event not found");
  }

  const registered = Number(row.registered ?? 0);
  const inside = Number(row.inside ?? 0);
  const outside = Number(row.outside ?? 0);
  const cancelled = Number(row.cancelled ?? 0);
  const remaining = Math.max(0, row.capacity - registered);
  const attendanceRate =
    registered > 0 ? Math.round((inside / registered) * 1000) / 10 : 0;

  return {
    eventId: row.eventId,
    capacity: row.capacity,
    registered,
    inside,
    outside,
    cancelled,
    remaining,
    attendanceRate,
  };
}

/** Builds a streaming UTF-8 BOM CSV export of event attendees scoped to `orgId`. */
export async function exportEventAttendeesCsv(orgId: string, eventId: string) {
  const event = await findOrgEvent(db, orgId, eventId);
  const safeSlug = event.slug.replace(/[^a-zA-Z0-9_-]/g, "") || "event";

  const stream = createCsvStream(
    ["Name", "Email", "Phone", "Ticket Type", "Status", "Registered At"],
    (offset, batchSize) =>
      db
        .select({
          attendeeName: tickets.attendeeName,
          email: tickets.email,
          phone: tickets.phone,
          ticketTypeName: ticketTypes.name,
          status: tickets.status,
          createdAt: tickets.createdAt,
        })
        .from(tickets)
        .leftJoin(
          ticketTypes,
          and(
            eq(tickets.ticketTypeId, ticketTypes.id),
            eq(ticketTypes.orgId, orgId),
          ),
        )
        .where(and(eq(tickets.orgId, orgId), eq(tickets.eventId, eventId)))
        .orderBy(asc(tickets.createdAt))
        .limit(batchSize)
        .offset(offset),
    (row) => [
      row.attendeeName,
      row.email,
      row.phone ?? "",
      row.ticketTypeName ?? "",
      row.status,
      row.createdAt,
    ],
  );

  return { filename: `${safeSlug}-attendees.csv`, stream };
}

/** True when the member is assigned as staff for this event inside `orgId`. */
export async function isEventStaff(
  orgId: string,
  eventId: string,
  memberId: string,
): Promise<boolean> {
  const [assignment] = await db
    .select({ id: eventStaff.id })
    .from(eventStaff)
    .where(
      and(
        eq(eventStaff.orgId, orgId),
        eq(eventStaff.eventId, eventId),
        eq(eventStaff.memberId, memberId),
      ),
    )
    .limit(1);

  return Boolean(assignment);
}
