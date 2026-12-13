import { NextResponse } from "next/server";
import { getEventStats } from "@/server/services/events";
import {
  handleApiError,
  parseEventId,
  requireEventAccess,
} from "@/server/http/route-helpers";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const idCheck = await parseEventId(context);
  if (idCheck.response) return idCheck.response;

  const auth = await requireEventAccess(req, idCheck.data);
  if (auth.response) return auth.response;

  try {
    const stats = await getEventStats(auth.session.orgId, idCheck.data);
    return NextResponse.json({ stats }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
