import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validators/auth";
import {
  SESSION_COOKIE,
  createSessionToken,
  sessionCookieOptions,
} from "@/server/auth/session";
import {
  handleApiError,
  parseJsonBody,
} from "@/server/http/route-helpers";
import { login } from "@/server/services/auth";
import {
  clientIdentifier,
  consumeRateLimit,
} from "@/server/services/rate-limit";

export async function POST(req: Request) {
  // Brute-force protection happens before the body is parsed, so a flooded
  // endpoint never reaches the password hash.
  const limit = await consumeRateLimit("login", clientIdentifier(req), 10, 600);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: "Too many sign-in attempts, please try again later",
        code: "RATE_LIMITED",
      },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      },
    );
  }

  const body = await parseJsonBody(req, loginSchema);
  if (body.response) {
    return body.response;
  }

  try {
    const outcome = await login(body.data);

    if (outcome.status === "organization-required") {
      return NextResponse.json(
        {
          error: "Choose the organization you are signing in to",
          code: "ORGANIZATION_REQUIRED",
          organizations: outcome.organizations,
        },
        { status: 409 },
      );
    }

    const response = NextResponse.json({
      message: "Signed in",
      role: outcome.session.role,
      memberName: outcome.memberName,
      organizationName: outcome.organizationName,
    });

    response.cookies.set(
      SESSION_COOKIE,
      createSessionToken(outcome.session),
      sessionCookieOptions(),
    );

    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
