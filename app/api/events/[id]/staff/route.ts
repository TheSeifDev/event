import { NextResponse } from "next/server";
import { assignStaffSchema } from "@/lib/validators/events";
import { assignStaff, listEventStaff } from "@/server/services/events";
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
    const staff = await listEventStaff(auth.session.orgId, idCheck.data);
    return NextResponse.json({ staff }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin(req);
  if (auth.response) return auth.response;

  const idCheck = await parseEventId(context);
  if (idCheck.response) return idCheck.response;

  const parsed = await parseJsonBody(req, assignStaffSchema);
  if (parsed.response) return parsed.response;

  try {
    const result = await assignStaff(auth.session.orgId, idCheck.data, parsed.data);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
