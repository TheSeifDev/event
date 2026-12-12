import { exportEventAttendeesCsv } from "@/server/services/events";
import {
  handleApiError,
  parseEventId,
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
    const { filename, stream } = await exportEventAttendeesCsv(
      auth.session.orgId,
      idCheck.data,
    );

    return new Response(stream, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
