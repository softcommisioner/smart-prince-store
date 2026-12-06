import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

/**
 * Hash a password with a random salt using scrypt.
 * Format: scrypt:<saltHex>:<derivedKeyHex>
 */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, stored?: string | null): boolean {
  if (!stored) return false;

  const parts = stored.split(":");
  if (parts.length === 3 && parts[0] === "scrypt") {
    const [, salt, hash] = parts;
    try {
      const derived = scryptSync(password, salt, 64);
      const expected = Buffer.from(hash, "hex");
      if (derived.length !== expected.length) return false;
      return timingSafeEqual(derived, expected);
    } catch {
      return false;
    }
  }

  // Legacy/plain value fallback (kept for safely migrating old records).
  return stored === password;
}
