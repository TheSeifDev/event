import { NextResponse } from "next/server";
import { updateEventSchema } from "@/lib/validators/events";
import { getEventDetail, updateEvent } from "@/server/services/events";
import {
  handleApiError,
  parseEventId,
  parseJsonBody,
  requireAdmin,
} from "@/server/http/route-helpers";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin(req);
  if (auth.response) return auth.response;

  const idCheck = await parseEventId(context);
  if (idCheck.response) return idCheck.response;

  try {
    const detail = await getEventDetail(auth.session.orgId, idCheck.data);
    return NextResponse.json(detail, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin(req);
  if (auth.response) return auth.response;

  const idCheck = await parseEventId(context);
  if (idCheck.response) return idCheck.response;

  const parsed = await parseJsonBody(req, updateEventSchema);
  if (parsed.response) return parsed.response;

  try {
    const event = await updateEvent(auth.session.orgId, idCheck.data, parsed.data);
    return NextResponse.json({ event }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
