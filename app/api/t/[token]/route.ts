import { NextResponse } from "next/server";
import { ticketTokenSchema } from "@/lib/validators/registration";
import { getTicketByToken } from "@/server/services/registration";
import { handleApiError } from "@/server/http/route-helpers";

export async function GET(
  request: Request,
  context: RouteContext<"/api/t/[token]">,
) {
  const { token } = await context.params;

  const check = ticketTokenSchema.safeParse(token);
  if (!check.success) {
    return NextResponse.json(
      { error: "Invalid ticket token.", code: "VALIDATION_ERROR" },
      { status: 400 },
    );
  }

  try {
    const { ticket, event, ticketTypeName } = await getTicketByToken(check.data);

    return NextResponse.json({
      ticket: {
        id: ticket.id,
        attendeeName: ticket.attendeeName,
        email: ticket.email,
        phone: ticket.phone,
        status: ticket.status,
        ticketTypeName,
        createdAt: ticket.createdAt,
      },
      event: {
        id: event.id,
        name: event.name,
        slug: event.slug,
        location: event.location,
        startsAt: event.startsAt,
        endsAt: event.endsAt,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
