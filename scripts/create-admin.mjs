/**
 * Production bootstrap: creates the organization and its first admin account.
 * Unlike scripts/seed.mjs it never creates demo events or demo staff, and it
 * has no default credentials — every value must come from the environment.
 *
 *   ADMIN_ORG_NAME="Acme Events" \
 *   ADMIN_ORG_SLUG=acme-events \
 *   ADMIN_NAME="Owner" \
 *   ADMIN_EMAIL=owner@acme.com \
 *   ADMIN_PASSWORD="..." npm run create-admin
 */
import crypto from "node:crypto";
import { promisify } from "node:util";
import { Pool } from "@neondatabase/serverless";

const scrypt = promisify(crypto.scrypt);

function fail(message) {
  console.error(`create-admin: ${message}`);
  process.exit(1);
}

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  fail("DATABASE_URL is not set. Point it at the production database.");
}

const orgName = process.env.ADMIN_ORG_NAME?.trim();
const orgSlug = process.env.ADMIN_ORG_SLUG?.trim().toLowerCase();
const adminName = process.env.ADMIN_NAME?.trim();
const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD;

const missing = [
  ["ADMIN_ORG_NAME", orgName],
  ["ADMIN_ORG_SLUG", orgSlug],
  ["ADMIN_NAME", adminName],
  ["ADMIN_EMAIL", adminEmail],
  ["ADMIN_PASSWORD", adminPassword],
]
  .filter(([, value]) => !value)
  .map(([key]) => key);

if (missing.length > 0) {
  fail(`missing required environment variables: ${missing.join(", ")}`);
}

if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(orgSlug)) {
  fail("ADMIN_ORG_SLUG must be lowercase letters, digits and single hyphens.");
}

if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(adminEmail)) {
  fail("ADMIN_EMAIL is not a valid email address.");
}

if (adminPassword.length < 12) {
  fail("ADMIN_PASSWORD must be at least 12 characters.");
}

if (adminPassword === "ChangeMe123!") {
  fail("ADMIN_PASSWORD is the demo seed password. Choose a real one.");
}

// Must stay byte-compatible with server/auth/passwords.ts: the salt passed to
// scrypt is the hex string, not the raw bytes.
async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = await scrypt(password.normalize("NFKC"), salt, 64);
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

const pool = new Pool({ connectionString: databaseUrl, max: 1 });
const client = await pool.connect();

try {
  await client.query("BEGIN");

  const {
    rows: [org],
  } = await client.query(
    `insert into organizations (name, slug)
     values ($1, $2)
     on conflict (slug) do update set name = excluded.name
     returning id, slug, name`,
    [orgName, orgSlug],
  );

  const passwordHash = await hashPassword(adminPassword);

  const {
    rows: [admin],
  } = await client.query(
    `insert into members (org_id, name, email, password_hash, role)
     values ($1, $2, $3, $4, 'admin')
     on conflict (org_id, email) do update
       set name = excluded.name,
           password_hash = excluded.password_hash,
           role = 'admin'
     returning id, email`,
    [org.id, adminName, adminEmail, passwordHash],
  );

  await client.query("COMMIT");

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  console.log("\nAdmin ready.");
  console.log(`  organization   ${org.name} (/${org.slug})`);
  console.log(`  sign in        ${admin.email}`);
  console.log(`  login page     ${baseUrl}/login\n`);
} catch (error) {
  await client.query("ROLLBACK").catch(() => {});
  console.error("create-admin failed:", error.message);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
