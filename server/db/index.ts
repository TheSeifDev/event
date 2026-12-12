import { Pool } from "@neondatabase/serverless";
import { drizzle, type NeonDatabase } from "drizzle-orm/neon-serverless";
import * as schema from "./schema";

export type Database = NeonDatabase<typeof schema>;

let cachedDb: Database | undefined;

/** Returns a lazily initialized Drizzle client backed by Neon Postgres. */
export function getDb(): Database {
  if (cachedDb) return cachedDb;

  const connectionString =
    process.env.DATABASE_URL_POOLED ?? process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "Missing DATABASE_URL_POOLED or DATABASE_URL environment variable",
    );
  }

  const pool = new Pool({ connectionString });
  cachedDb = drizzle(pool, { schema });
  return cachedDb;
}

/** True when Postgres rejected a write because of a unique constraint (SQLSTATE 23505). */
export function isPgUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "23505"
  );
}

export const db: Database = new Proxy({} as Database, {
  get(_target, prop, receiver) {
    return Reflect.get(getDb(), prop, receiver);
  },
});

export * from "./schema";
