import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: string,
  keylen: number,
) => Promise<Buffer>;

const KEY_LENGTH = 64;
const SCHEME = "scrypt";

/** Returns `scrypt$<salt>$<derived key>` — the salt travels with the hash. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derived = await scryptAsync(password.normalize("NFKC"), salt, KEY_LENGTH);
  return `${SCHEME}$${salt}$${derived.toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  storedHash: string | null,
): Promise<boolean> {
  if (!storedHash) return false;

  const [scheme, salt, hash] = storedHash.split("$");
  if (scheme !== SCHEME || !salt || !hash) return false;

  const derived = await scryptAsync(password.normalize("NFKC"), salt, KEY_LENGTH);
  const expected = Buffer.from(hash, "hex");

  return (
    derived.length === expected.length && timingSafeEqual(derived, expected)
  );
}
