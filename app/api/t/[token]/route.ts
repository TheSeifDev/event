import { NextResponse } from "next/server";
import { getTicketByToken } from "@/lib/registration/registration-service";

export async function GET(
  request: Request,
  context: RouteContext<"/api/t/[token]">,
) {
  try {
    const { token } = await context.params;

    if (!/^[a-f0-9]{64}$/i.test(token)) {
      return NextResponse.json(
        { error: "Invalid ticket token." },
        { status: 400 },
      );
    }

    const ticket = getTicketByToken(token);

    if (!ticket || ticket.status !== "valid") {
      return NextResponse.json(
        { error: "Ticket not found or no longer valid." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      ticket: {
        id: ticket.id,
        eventId: ticket.eventId,
        attendee: ticket.attendee,
        answers: ticket.answers,
        status: ticket.status,
        createdAt: ticket.createdAt,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Could not retrieve ticket." },
      { status: 500 },
    );
  }
}
