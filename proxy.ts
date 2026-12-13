import { NextResponse, type NextRequest } from "next/server";

/**
 * Optimistic auth gate for the pages that must never render for an anonymous
 * visitor. The real authority stays in the layouts and route handlers: a
 * redirect thrown inside a Suspense boundary is streamed after the status code
 * is already sent, so without this the browser would receive a 200 shell.
 *
 * The cookie format must match `server/auth/session.ts`. Verification here uses
 * Web Crypto because the proxy bundle runs outside the Node server runtime.
 */
const SESSION_COOKIE = "event_session";

function base64UrlToBytes(value: string): Uint8Array<ArrayBuffer> {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function hasValidSession(request: NextRequest): Promise<boolean> {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  if (!token) return false;

  const separator = token.lastIndexOf(".");
  if (separator <= 0) return false;

  const encoded = token.slice(0, separator);
  const signature = token.slice(separator + 1);

  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) return false;

  try {
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"],
    );

    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      base64UrlToBytes(signature),
      new TextEncoder().encode(encoded),
    );
    if (!valid) return false;

    const payload = JSON.parse(
      new TextDecoder().decode(base64UrlToBytes(encoded)),
    ) as { exp?: unknown; userId?: unknown; orgId?: unknown; role?: unknown };

    return (
      typeof payload.exp === "number" &&
      payload.exp * 1000 > Date.now() &&
      Boolean(payload.userId) &&
      Boolean(payload.orgId) &&
      (payload.role === "admin" || payload.role === "oc")
    );
  } catch {
    return false;
  }
}

export async function proxy(request: NextRequest) {
  if (await hasValidSession(request)) {
    return NextResponse.next();
  }

  const login = new URL("/login", request.url);
  login.searchParams.set("next", request.nextUrl.pathname);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ["/dashboard/:path*", "/scan/:path*"],
};
