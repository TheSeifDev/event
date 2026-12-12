import { sql } from "drizzle-orm";
import { db, rateLimits } from "@/server/db";

export interface RateLimitResult {
  allowed: boolean;
  hits: number;
  limit: number;
  retryAfterSeconds: number;
}

/**
 * Fixed-window counter stored in Postgres so every serverless instance shares
 * the same budget. An in-memory limiter would reset on each cold start.
 */
export async function consumeRateLimit(
  action: string,
  identifier: string,
  limit: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  const key = `${action}:${identifier}`.slice(0, 200);
  const stillInWindow = sql`${rateLimits.windowStart} > now() - make_interval(secs => ${windowSeconds})`;

  const [row] = await db
    .insert(rateLimits)
    .values({ key, windowStart: new Date(), hits: 1 })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        hits: sql`case when ${stillInWindow} then ${rateLimits.hits} + 1 else 1 end`,
        windowStart: sql`case when ${stillInWindow} then ${rateLimits.windowStart} else now() end`,
      },
    })
    .returning({ hits: rateLimits.hits, windowStart: rateLimits.windowStart });

  const hits = Number(row?.hits ?? 1);
  const windowEnd = row
    ? new Date(row.windowStart).getTime() + windowSeconds * 1000
    : Date.now() + windowSeconds * 1000;

  return {
    allowed: hits <= limit,
    hits,
    limit,
    retryAfterSeconds: Math.max(
      1,
      Math.ceil((windowEnd - Date.now()) / 1000),
    ),
  };
}

/** Best-effort client identity behind a proxy such as Vercel. */
export function clientIdentifier(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  const ip =
    forwarded?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";

  return ip;
}
