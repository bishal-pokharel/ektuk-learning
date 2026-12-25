import "server-only";
import { createHash } from "node:crypto";
import { and, eq, gt, lt } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db";
import { loginAttempts } from "@/db/schema";

const WINDOW = 15 * 60 * 1000; // we count the last 15 minutes

const LIMITS = {
  sameAccountSamePlace: 5, // one person guessing one teacher's password
  sameAccount: 50, // many computers guessing one teacher's password
  samePlace: 100, // one computer trying many accounts. High, because a whole school shares one IP
};

// Writes down this try, then says if it is allowed.
// We write BEFORE counting, so 100 tries at the same moment can't all slip through.
export async function countAttempt(account: string) {
  const accountHash = fingerprint(account);
  const ipHash = fingerprint(await readIp());
  const since = new Date(Date.now() - WINDOW);

  await db.insert(loginAttempts).values({ accountHash, ipHash });

  const sameAccount = and(
    eq(loginAttempts.accountHash, accountHash),
    gt(loginAttempts.createdAt, since),
  );
  const samePlace = and(eq(loginAttempts.ipHash, ipHash), gt(loginAttempts.createdAt, since));

  const [both, byAccount, byPlace] = await Promise.all([
    db.$count(loginAttempts, and(sameAccount, samePlace)),
    db.$count(loginAttempts, sameAccount),
    db.$count(loginAttempts, samePlace),
  ]);

  return (
    both <= LIMITS.sameAccountSamePlace &&
    byAccount <= LIMITS.sameAccount &&
    byPlace <= LIMITS.samePlace
  );
}

// After a correct password: forget this person's tries, and clean up everything older than a day.
export async function clearAttempts(account: string) {
  const accountHash = fingerprint(account);
  const ipHash = fingerprint(await readIp());
  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);

  await db
    .delete(loginAttempts)
    .where(and(eq(loginAttempts.accountHash, accountHash), eq(loginAttempts.ipHash, ipHash)));
  await db.delete(loginAttempts).where(lt(loginAttempts.createdAt, yesterday));
}

// Vercel writes the visitor's real address here. On your own computer it is empty.
async function readIp() {
  return (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
}

// We only need to know "the same or not", so we don't keep the email or the address itself.
function fingerprint(text: string) {
  return createHash("sha256").update(text).digest("hex");
}