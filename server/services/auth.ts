import { and, eq } from "drizzle-orm";
import { db, members, organizations } from "@/server/db";
import { verifyPassword } from "@/server/auth/passwords";
import type { Session } from "@/server/auth/session";
import type { LoginInput } from "@/lib/validators/auth";
import { UnauthorizedError } from "./errors";

export interface OrganizationOption {
  slug: string;
  name: string;
}

export type LoginOutcome =
  | {
      status: "ok";
      session: Session;
      memberName: string;
      organizationName: string;
    }
  | { status: "organization-required"; organizations: OrganizationOption[] };

/**
 * Verifies credentials against the member rows that carry this email.
 *
 * Members are unique per organisation, not globally, so the same email can
 * belong to two organisations with two different passwords. When that happens
 * the caller must say which organisation they are signing in to.
 */
export async function login(input: LoginInput): Promise<LoginOutcome> {
  const candidates = await db
    .select({
      id: members.id,
      orgId: members.orgId,
      name: members.name,
      role: members.role,
      passwordHash: members.passwordHash,
      orgSlug: organizations.slug,
      orgName: organizations.name,
    })
    .from(members)
    .innerJoin(organizations, eq(members.orgId, organizations.id))
    .where(
      input.orgSlug
        ? and(eq(members.email, input.email), eq(organizations.slug, input.orgSlug))
        : eq(members.email, input.email),
    )
    .limit(5);

  if (candidates.length === 0) {
    throw new UnauthorizedError();
  }

  if (candidates.length > 1 && !input.orgSlug) {
    return {
      status: "organization-required",
      organizations: candidates.map((candidate) => ({
        slug: candidate.orgSlug,
        name: candidate.orgName,
      })),
    };
  }

  const candidate = candidates[0];
  const passwordMatches = await verifyPassword(
    input.password,
    candidate.passwordHash,
  );

  if (!passwordMatches) {
    throw new UnauthorizedError();
  }

  return {
    status: "ok",
    session: {
      userId: candidate.id,
      orgId: candidate.orgId,
      role: candidate.role,
    },
    memberName: candidate.name,
    organizationName: candidate.orgName,
  };
}
