import { NextResponse } from "next/server";
import { createEventSchema } from "@/lib/validators/events";
import {
  createEvent,
  listEvents,
  listEventsForMember,
} from "@/server/services/events";
import {
  handleApiError,
  parseJsonBody,
  requireAdmin,
  requireSession,
} from "@/server/http/route-helpers";

export async function GET(req: Request) {
  const auth = await requireSession(req);
  if (auth.response) return auth.response;

  try {
    const { orgId, role, userId } = auth.session;
    const events =
      role === "admin"
        ? await listEvents(orgId)
        : await listEventsForMember(orgId, userId);
    return NextResponse.json({ events, role }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: Request) {
  const auth = await requireAdmin(req);
  if (auth.response) return auth.response;

  const parsed = await parseJsonBody(req, createEventSchema);
  if (parsed.response) return parsed.response;

  try {
    const result = await createEvent(auth.session.orgId, parsed.data);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
