import { NextResponse } from "next/server";
import { assignStaffSchema } from "@/lib/validators/events";
import { assignStaff } from "@/server/services/events";
import {
  handleApiError,
  parseJsonBody,
  requireAdmin,
  uuidParamSchema,
} from "@/server/http/route-helpers";

export async function POST(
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

  const parsed = await parseJsonBody(req, assignStaffSchema);
  if (parsed.response) return parsed.response;

  try {
    const result = await assignStaff(auth.session.orgId, idCheck.data, parsed.data);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
