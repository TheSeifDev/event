import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession, type Session } from "@/server/auth/session";
import { ServiceError } from "@/server/services/errors";
import { isEventStaff } from "@/server/services/events";

export const uuidParamSchema = z.string().uuid("Invalid resource ID");

type AuthResult =
  | { session: Session; response?: never }
  | { session?: never; response: NextResponse };

export async function requireSession(req: Request): Promise<AuthResult> {
  const session = await getSession(req);
  if (!session) {
    return {
      response: NextResponse.json(
        { error: "Authentication required", code: "UNAUTHORIZED" },
        { status: 401 },
      ),
    };
  }

  return { session };
}

export async function requireAdmin(req: Request): Promise<AuthResult> {
  const session = await getSession(req);
  if (!session) {
    return {
      response: NextResponse.json(
        { error: "Authentication required", code: "UNAUTHORIZED" },
        { status: 401 },
      ),
    };
  }

  if (session.role !== "admin") {
    return {
      response: NextResponse.json(
        { error: "Admin role required", code: "FORBIDDEN" },
        { status: 403 },
      ),
    };
  }

  return { session };
}

/**
 * Allows an org admin, or a member assigned as staff for this specific event.
 * Door staff (OC) need attendee lookup without getting admin-wide access.
 */
export async function requireEventAccess(
  req: Request,
  eventId: string,
): Promise<AuthResult> {
  const session = await getSession(req);
  if (!session) {
    return {
      response: NextResponse.json(
        { error: "Authentication required", code: "UNAUTHORIZED" },
        { status: 401 },
      ),
    };
  }

  if (session.role === "admin") {
    return { session };
  }

  const assigned = await isEventStaff(session.orgId, eventId, session.userId);
  if (!assigned) {
    return {
      response: NextResponse.json(
        { error: "You are not assigned to this event", code: "FORBIDDEN" },
        { status: 403 },
      ),
    };
  }

  return { session };
}

type ParseResult<T> =
  | { data: T; response?: never }
  | { data?: never; response: NextResponse };

export async function parseJsonBody<T>(
  req: Request,
  schema: z.ZodType<T>,
): Promise<ParseResult<T>> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return {
      response: NextResponse.json(
        { error: "Invalid JSON request body", code: "INVALID_JSON" },
        { status: 400 },
      ),
    };
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return {
      response: NextResponse.json(
        {
          error: "Validation failed",
          code: "VALIDATION_ERROR",
          issues: parsed.error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        },
        { status: 400 },
      ),
    };
  }

  return { data: parsed.data };
}

export async function parseEventId(context: {
  params: Promise<{ id: string }>;
}): Promise<ParseResult<string>> {
  const { id } = await context.params;
  const check = uuidParamSchema.safeParse(id);
  if (!check.success) {
    return {
      response: NextResponse.json(
        { error: "Invalid event ID", code: "VALIDATION_ERROR" },
        { status: 400 },
      ),
    };
  }
  return { data: check.data };
}

export function parseQueryParams<T>(
  req: Request,
  schema: z.ZodType<T>,
): ParseResult<T> {
  const raw = Object.fromEntries(new URL(req.url).searchParams.entries());
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return {
      response: NextResponse.json(
        {
          error: "Invalid query parameters",
          code: "VALIDATION_ERROR",
          issues: parsed.error.issues.map((issue) => ({
            path: issue.path.join("."),
            message: issue.message,
          })),
        },
        { status: 400 },
      ),
    };
  }
  return { data: parsed.data };
}

export function handleApiError(error: unknown): NextResponse {
  if (error instanceof ServiceError) {
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status: error.status },
    );
  }

  console.error("Unhandled API error:", error);
  return NextResponse.json(
    { error: "Internal server error", code: "INTERNAL_ERROR" },
    { status: 500 },
  );
}
