import { NextResponse } from "next/server";
import { createEventSchema } from "@/lib/validators/events";
import { createEvent } from "@/server/services/events";
import {
  handleApiError,
  parseJsonBody,
  requireAdmin,
} from "@/server/http/route-helpers";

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
