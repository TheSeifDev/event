import crypto from "node:crypto";
import { promisify } from "node:util";
import { Pool } from "@neondatabase/serverless";

const scrypt = promisify(crypto.scrypt);

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("DATABASE_URL is not set. Copy .env.example to .env first.");
  process.exit(1);
}

const orgName = process.env.SEED_ORG_NAME || "Demo Organization";
const orgSlug = process.env.SEED_ORG_SLUG || "demo-org";
const adminEmail = (process.env.SEED_ADMIN_EMAIL || "admin@demo.test")
  .trim()
  .toLowerCase();
const adminPassword = process.env.SEED_ADMIN_PASSWORD || "ChangeMe123!";

// Must stay byte-compatible with server/auth/passwords.ts, which feeds scrypt
// the hex string of the salt rather than the raw bytes.
async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = await scrypt(password.normalize("NFKC"), salt, 64);
  return `scrypt$${salt}$${derived.toString("hex")}`;
}

// The WebSocket driver, not the HTTP one: BEGIN/COMMIT only works over a
// session, and the seed must be all-or-nothing.
const pool = new Pool({ connectionString: databaseUrl, max: 1 });
const client = await pool.connect();

const startsAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
const endsAt = new Date(startsAt.getTime() + 4 * 60 * 60 * 1000);
const eventSlug = `${orgSlug}-summit`;

try {
  await client.query("BEGIN");

  const { rows: [org] } = await client.query(
    `insert into organizations (name, slug)
     values ($1, $2)
     on conflict (slug) do update set name = excluded.name
     returning id, slug, name`,
    [orgName, orgSlug],
  );

  const passwordHash = await hashPassword(adminPassword);

  const { rows: [admin] } = await client.query(
    `insert into members (org_id, name, email, password_hash, role)
     values ($1, $2, $3, $4, 'admin')
     on conflict (org_id, email) do update
       set password_hash = excluded.password_hash, role = 'admin'
     returning id, email, role`,
    [org.id, "Event Admin", adminEmail, passwordHash],
  );

  const { rows: [staff] } = await client.query(
    `insert into members (org_id, name, email, password_hash, role)
     values ($1, $2, $3, $4, 'oc')
     on conflict (org_id, email) do update
       set password_hash = excluded.password_hash, role = 'oc'
     returning id, email, role`,
    [org.id, "Door Staff", `door@${orgSlug}.test`, passwordHash],
  );

  const { rows: [event] } = await client.query(
    `insert into events
       (org_id, name, slug, description, location, starts_at, ends_at, capacity, registration_open)
     values ($1, $2, $3, $4, $5, $6, $7, $8, true)
     on conflict (slug) do update set
       name = excluded.name,
       description = excluded.description,
       location = excluded.location,
       starts_at = excluded.starts_at,
       ends_at = excluded.ends_at,
       capacity = excluded.capacity,
       registration_open = true
     returning id, slug, name`,
    [
      org.id,
      "Demo Summit",
      eventSlug,
      "Seeded event for local development: registration, QR tickets and door scanning.",
      "Cairo, Egypt",
      startsAt,
      endsAt,
      100,
    ],
  );

  const { rows: assignment } = await client.query(
    `insert into event_staff (org_id, event_id, member_id)
     values ($1, $2, $3)
     on conflict do nothing
     returning id`,
    [org.id, event.id, staff.id],
  );

  await client.query("COMMIT");

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  console.log("\nSeed complete.");
  console.log(`  organization   ${org.name} (/${org.slug})`);
  console.log(`  admin login    ${admin.email} / ${adminPassword}`);
  console.log(`  door staff     ${staff.email} / ${adminPassword}`);
  console.log(`  event          ${event.name} -> ${event.id}`);
  console.log(`  staff assigned ${assignment.length > 0 ? "yes" : "already assigned"}`);
  console.log(`  register page  ${baseUrl}/e/${event.slug}`);
  console.log(`  scanner page   ${baseUrl}/scan/${event.id}`);
  console.log(`  dashboard      ${baseUrl}/dashboard\n`);
} catch (error) {
  await client.query("ROLLBACK").catch(() => {});
  console.error("Seed failed:", error.message);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
