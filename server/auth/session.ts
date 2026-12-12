export type MemberRole = "admin" | "oc";

export interface Session {
  userId: string;
  orgId: string;
  role: MemberRole;
}

/**
 * Temporary session helper until the Senior's auth implementation is ready.
 * Returns `null` by default (fail-closed) unless local development mock headers
 * are explicitly provided outside production.
 */
export async function getSession(req?: Request): Promise<Session | null> {
  if (!req || process.env.NODE_ENV === "production") {
    return null;
  }

  if (process.env.ALLOW_DEV_MOCK_SESSION !== "true") {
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
