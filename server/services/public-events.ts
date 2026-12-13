import { and, asc, eq, sql } from "drizzle-orm";
import { db, events } from "@/server/db";

export interface PublicEvent {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  location: string | null;
  startsAt: Date;
  registrationOpen: boolean;
}

/**
 * Cross-org by design: only events the organiser explicitly marked public are
 * listed, and only the fields safe to show on a public page are selected.
 */
export async function listPublicUpcomingEvents(
  limit = 50,
): Promise<PublicEvent[]> {
  return db
    .select({
      id: events.id,
      name: events.name,
      slug: events.slug,
      description: events.description,
      location: events.location,
      startsAt: events.startsAt,
      registrationOpen: events.registrationOpen,
    })
    .from(events)
    .where(and(eq(events.isPublic, true), sql`${events.startsAt} >= now()`))
    .orderBy(asc(events.startsAt))
    .limit(limit);
}
