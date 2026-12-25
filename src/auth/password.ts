import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

export const MIN_PASSWORD_LENGTH = 12;

// How much work one guess costs. These numbers come from the OWASP password guide.
// They use 32 MB of memory for each guess, which makes guessing millions of passwords very slow.
const COST = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
const HASH_BYTES = 32;

// Turns a password into text that is safe to store. It can't be turned back into the password.
export async function hashPassword(password: string) {
  // The salt is random, so two people with the same password still get different hashes.
  const salt = randomBytes(16);
  const hash = await runScrypt(password, salt);
  return `${salt.toString("base64")}.${hash.toString("base64")}`;
}

// Hashes the typed password with the same salt, and compares the results.
export async function isCorrectPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(".").map((part) => Buffer.from(part, "base64"));
  const typed = await runScrypt(password, salt);
  // A normal === stops at the first wrong letter, and that tiny time difference is a clue.
  // timingSafeEqual always takes the same time.
  return timingSafeEqual(typed, hash);
}

function runScrypt(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    // normalize: the same Nepali letters can be typed in two ways. This makes them equal.
    scrypt(password.normalize("NFKC"), salt, HASH_BYTES, COST, (error, hash) => {
      if (error) reject(error);
      else resolve(hash);
    });
  });
}