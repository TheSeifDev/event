import { NextResponse } from "next/server";
import { attendeesQuerySchema } from "@/lib/validators/events";
import { listAttendees } from "@/server/services/events";
import {
  handleApiError,
  parseEventId,
  parseQueryParams,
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

  const query = parseQueryParams(req, attendeesQuerySchema);
  if (query.response) return query.response;

  try {
    const result = await listAttendees(auth.session.orgId, idCheck.data, query.data);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
