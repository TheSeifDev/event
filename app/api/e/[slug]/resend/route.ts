import { NextResponse } from "next/server";
import { getTicketByEmail } from "@/lib/registration/registration-service";
import { sendTicketEmail } from "@/lib/email/mailer";

const demoEvent = {
  id: "demo-event",
  slug: "demo",
};

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await context.params;

    if (slug !== demoEvent.slug) {
      return NextResponse.json(
        { error: "Event not found." },
        { status: 404 },
      );
    }

    const body: unknown = await request.json();
    const email =
      typeof body === "object" &&
      body !== null &&
      "email" in body &&
      typeof body.email === "string"
        ? body.email.trim()
        : "";

    if (!email) {
      return NextResponse.json(
        { error: "Please enter your email address." },
        { status: 400 },
      );
    }

    const ticket = getTicketByEmail(demoEvent.id, email);

    if (ticket) {
      const ticketUrl = new URL(
        `/t/${ticket.token}`,
        request.url,
      ).toString();

      await sendTicketEmail({
          to: ticket.attendee.email,
          attendeeName: ticket.attendee.name,
          eventName: "Demo Event",
          ticketUrl,
      });
    }

    return NextResponse.json({
      message:
        "If a valid registration exists for that email, a ticket email will be sent.",
    });
  } catch (error) {
    console.error("Resend ticket request failed:", error);

    return NextResponse.json(
      { error: "Could not process the request. Please try again later." },
      { status: 500 },
    );
  }
}
