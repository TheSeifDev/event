import { NextResponse } from "next/server";
import { registerAttendeeSchema } from "@/lib/validators/registration";
import { registerAttendee } from "@/server/services/registration";
import { isEmailConfigured, sendTicketEmail } from "@/lib/email/mailer";
import { handleApiError, parseJsonBody } from "@/server/http/route-helpers";
import {
  clientIdentifier,
  consumeRateLimit,
} from "@/server/services/rate-limit";

export async function POST(
  request: Request,
  context: RouteContext<"/api/e/[slug]/register">,
) {
  const { slug } = await context.params;

  // Public endpoint with no session, so the budget is per visitor per event.
  const limit = await consumeRateLimit(
    `register:${slug}`,
    clientIdentifier(request),
    10,
    600,
  );
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: "Too many registration attempts, please try again later",
        code: "RATE_LIMITED",
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      },
    );
  }

  const body = await parseJsonBody(request, registerAttendeeSchema);
  if (body.response) return body.response;

  try {
    const { ticket, event, alreadyRegistered } = await registerAttendee(
      slug,
      body.data,
    );

    const ticketUrl = new URL(`/t/${ticket.token}`, request.url).toString();
    let emailSent = false;

    // A failing email must never fail the registration itself.
    if (isEmailConfigured()) {
      try {
        await sendTicketEmail({
          to: ticket.email,
          attendeeName: ticket.attendeeName,
          eventName: event.name,
          startsAt: event.startsAt,
          location: event.location,
          ticketUrl,
        });
        emailSent = true;
      } catch (emailError) {
        console.error("Ticket email could not be sent:", emailError);
      }
    }

    return NextResponse.json(
      {
        message: alreadyRegistered
          ? "You are already registered for this event."
          : "Registration successful.",
        alreadyRegistered,
        emailSent,
        ticketUrl,
        ticket: {
          id: ticket.id,
          token: ticket.token,
          status: ticket.status,
        },
      },
      { status: alreadyRegistered ? 200 : 201 },
    );
  } catch (error) {
    return handleApiError(error);
  }
}
