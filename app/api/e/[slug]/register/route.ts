import { NextResponse } from "next/server";
import { registerAttendee } from "@/lib/registration/registration-service";
import { sendTicketEmail } from "@/lib/email/mailer";
import type { RegistrationInput } from "@/lib/registration/types";

// Temporary event data until the database is connected.
const demoEvent = {
  id: "demo-event",
  slug: "demo",
  capacity: 100,
  sold: 0,
  isOpen: true,
};

export async function POST(
  request: Request,
  context: RouteContext<"/api/e/[slug]/register">,
) {
  try {
    const { slug } = await context.params;

    if (slug !== demoEvent.slug) {
      return NextResponse.json(
        { error: "Event not found." },
        { status: 404 },
      );
    }

    const body: RegistrationInput = await request.json();

    if (
      !body.attendee?.name?.trim() ||
      !body.attendee?.email?.trim() ||
      !body.attendee?.phone?.trim() ||
      !body.answers
    ) {
      return NextResponse.json(
        { error: "Please provide all required registration information." },
        { status: 400 },
      );
    }

    const ticket = registerAttendee(demoEvent, body);

    let emailSent = false;

    if (process.env.EMAIL_USER && process.env.EMAIL_PASSWORD) {
      const ticketUrl = new URL(
        `/t/${ticket.token}`,
        request.url,
      ).toString();

      try {
        await sendTicketEmail({
          to: ticket.attendee.email,
          attendeeName: ticket.attendee.name,
          eventName: "Demo Event",
          ticketUrl,
        });

        emailSent = true;
      } catch (emailError) {
        console.error("Ticket email could not be sent:", emailError);
      }
    }

    return NextResponse.json(
      {
        message: "Registration successful.",
        emailSent,
        ticket: {
          id: ticket.id,
          token: ticket.token,
          status: ticket.status,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Registration failed.";

    const status =
      message === "Registration is closed." ||
      message === "This event is fully booked."
        ? 409
        : 400;

    return NextResponse.json({ error: message }, { status });
  }
}
