import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { eq, lt } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "@/db";
import { sessions } from "@/db/schema";

const isOnline = process.env.NODE_ENV === "production";

// "__Host-" makes the browser stricter: the cookie works only on this exact site, with https.
const COOKIE = isOnline ? "__Host-ektuk-session" : "ektuk-session";

const HOUR = 60 * 60 * 1000;
const SHORT = 12 * HOUR; // a normal login: one school day
const LONG = 30 * 24 * HOUR; // with "Keep me logged in"

// Called after a correct password. Gives this browser a new, secret token.
export async function startSession(userId: string, keep: boolean) {
  const token = randomBytes(32).toString("base64url"); // too random for anyone to guess
  const expiresAt = new Date(Date.now() + (keep ? LONG : SHORT));

  await db.delete(sessions).where(lt(sessions.expiresAt, new Date())); // clean up old ones
  await db.insert(sessions).values({ tokenHash: hashToken(token), userId, expiresAt });

  (await cookies()).set(COOKIE, token, {
    httpOnly: true, // JavaScript in the page can't read it, so a bad script can't steal it
    secure: isOnline, // online, send it only over https
    sameSite: "lax", // other websites can't send forms with it
    path: "/",
    // No date = the browser forgets it when it closes. Better for shared school computers.
    expires: keep ? expiresAt : undefined,
  });
}

// The fingerprint of this browser's token, or null if there is no cookie.
export async function readSessionHash() {
  const token = (await cookies()).get(COOKIE)?.value;
  return token ? hashToken(token) : null;
}

// Log out. We delete the row too, so a copied cookie stops working as well.
export async function endSession() {
  const tokenHash = await readSessionHash();
  if (tokenHash) await db.delete(sessions).where(eq(sessions.tokenHash, tokenHash));

  (await cookies()).set(COOKIE, "", { path: "/", secure: isOnline, httpOnly: true, maxAge: 0 });
}

// We store only the fingerprint. If someone copies the database, they still can't log in.
// A fast hash is fine here: the token is long and random, unlike a password.
export function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}