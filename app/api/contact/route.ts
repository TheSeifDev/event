import { NextResponse } from "next/server";
import { isEmailConfigured, sendContactEmail } from "@/lib/email/mailer";
import { contactSchema } from "@/lib/validators/contact";
import { parseJsonBody } from "@/server/http/route-helpers";
import {
  clientIdentifier,
  consumeRateLimit,
} from "@/server/services/rate-limit";

export async function POST(request: Request) {
  const limit = await consumeRateLimit(
    "contact",
    clientIdentifier(request),
    5,
    600,
  );
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: "Too many messages, please try again later",
        code: "RATE_LIMITED",
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      },
    );
  }

  const body = await parseJsonBody(request, contactSchema);
  if (body.response) return body.response;

  const to = process.env.CONTACT_TO_EMAIL;
  if (!to || !isEmailConfigured()) {
    return NextResponse.json(
      {
        error:
          "The contact form is not available right now. Please try again later.",
        code: "CONTACT_UNAVAILABLE",
      },
      { status: 503 },
    );
  }

  try {
    await sendContactEmail({ to, ...body.data });
  } catch (error) {
    console.error("Contact email could not be sent:", error);
    return NextResponse.json(
      {
        error: "Could not send your message. Please try again later.",
        code: "EMAIL_SEND_FAILED",
      },
      { status: 502 },
    );
  }

  return NextResponse.json(
    { message: "Message sent. We will get back to you shortly." },
    { status: 201 },
  );
}
