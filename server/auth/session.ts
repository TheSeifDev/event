import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export type MemberRole = "admin" | "oc";

export interface Session {
  userId: string;
  orgId: string;
  role: MemberRole;
}

export const SESSION_COOKIE = "event_session";
const MAX_AGE_SECONDS = 60 * 60 * 8;

interface SessionPayload extends Session {
  exp: number;
}

function getSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "SESSION_SECRET must be set to at least 32 characters before signing sessions",
    );
  }
  return secret;
}

function sign(payload: string): string {
  return createHmac("sha256", getSecret())
    .update(payload)
    .digest("base64url");
}

/** Serializes and signs a session for the HTTP-only cookie. */
export function createSessionToken(session: Session): string {
  const payload: SessionPayload = {
    ...session,
    exp: Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );

  return `${encoded}.${sign(encoded)}`;
}

/** Returns the session only when the signature is valid and unexpired. */
export function readSessionToken(token: string | undefined): Session | null {
  if (!token) return null;

  const separator = token.lastIndexOf(".");
  if (separator <= 0) return null;

  const encoded = token.slice(0, separator);
  const signature = token.slice(separator + 1);

  const expected = Buffer.from(sign(encoded));
  const actual = Buffer.from(signature);
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
    return null;
  }

  let payload: SessionPayload;
  try {
    payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as SessionPayload;
  } catch {
    return null;
  }

  if (typeof payload.exp !== "number" || payload.exp * 1000 < Date.now()) {
    return null;
  }
  if (!payload.userId || !payload.orgId) return null;
  if (payload.role !== "admin" && payload.role !== "oc") return null;

  return { userId: payload.userId, orgId: payload.orgId, role: payload.role };
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  };
}

function readCookieHeader(
  header: string | null,
  name: string,
): string | undefined {
  if (!header) return undefined;

  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }

  return undefined;
}

/**
 * Resolves the caller's session from the signed cookie. Pass the request in a
 * route handler; call it with no arguments inside a server component or layout.
 *
 * Outside production, `ALLOW_DEV_MOCK_SESSION=true` keeps the mock headers
 * working so the team can drive the API from a REST client.
 */
export async function getSession(req?: Request): Promise<Session | null> {
  if (!req) {
    const store = await cookies();
    return readSessionToken(store.get(SESSION_COOKIE)?.value);
  }

  const fromCookie = readSessionToken(
    readCookieHeader(req.headers.get("cookie"), SESSION_COOKIE),
  );
  if (fromCookie) return fromCookie;

  if (
    process.env.NODE_ENV === "production" ||
    process.env.ALLOW_DEV_MOCK_SESSION !== "true"
  ) {
    return null;
  }

  const userId = req.headers.get("x-mock-user-id");
  const orgId = req.headers.get("x-mock-org-id");
  const role = req.headers.get("x-mock-role");

  if (!userId || !orgId || (role !== "admin" && role !== "oc")) {
    return null;
  }

  return { userId, orgId, role };
}
