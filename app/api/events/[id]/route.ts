import { NextResponse } from "next/server";
import { updateEventSchema } from "@/lib/validators/events";
import { updateEvent } from "@/server/services/events";
import {
  handleApiError,
  parseJsonBody,
  requireAdmin,
  uuidParamSchema,
} from "@/server/http/route-helpers";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdmin(req);
  if (auth.response) return auth.response;

  const { id } = await context.params;
  const idCheck = uuidParamSchema.safeParse(id);
  if (!idCheck.success) {
    return NextResponse.json(
      { error: "Invalid event ID", code: "VALIDATION_ERROR" },
      { status: 400 },
    );
  }

  const parsed = await parseJsonBody(req, updateEventSchema);
  if (parsed.response) return parsed.response;

  try {
    const event = await updateEvent(auth.session.orgId, idCheck.data, parsed.data);
    return NextResponse.json({ event }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
