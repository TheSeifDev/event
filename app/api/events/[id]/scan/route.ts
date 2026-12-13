import { NextResponse } from "next/server";
import { scanSchema } from "@/lib/validators/scan";
import {
  handleApiError,
  parseEventId,
  parseJsonBody,
  requireEventAccess,
} from "@/server/http/route-helpers";
import { scanTicket } from "@/server/services/scan";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const parsedId = await parseEventId(context);
  if (parsedId.response) {
    return parsedId.response;
  }

  const auth = await requireEventAccess(req, parsedId.data);
  if (auth.response) {
    return auth.response;
  }

  const body = await parseJsonBody(req, scanSchema);
  if (body.response) {
    return body.response;
  }

  try {
    const result = await scanTicket(
      auth.session.orgId,
      parsedId.data,
      body.data,
      auth.session.userId,
    );

    return NextResponse.json({
      message: result.direction === "in" ? "Checked in" : "Checked out",
      direction: result.direction,
      ticket: {
        id: result.ticket.id,
        attendeeName: result.ticket.attendeeName,
        email: result.ticket.email,
        status: result.ticket.status,
        ticketTypeName: result.ticketTypeName,
      },
      event: {
        id: result.event.id,
        name: result.event.name,
        slug: result.event.slug,
      },
      checkIn: {
        id: result.checkIn.id,
        scannedAt: result.checkIn.scannedAt,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
