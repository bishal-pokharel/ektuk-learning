import "server-only";
import { randomBytes } from "node:crypto";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { passwordLinks, users } from "@/db/schema";
import { hashToken } from "./session";

const THREE_DAYS = 3 * 24 * 60 * 60 * 1000;

// "tx" is a database transaction. The type means: the normal db, or a transaction.
type Database = typeof db | Parameters<Parameters<typeof db.transaction>[0]>[0];

// Makes a link where this person can choose a password. We can show it only now: the database
// keeps just its fingerprint, like the login token.
export async function makePasswordLink(userId: string, database: Database = db) {
  const token = randomBytes(32).toString("base64url");
  const values = { tokenHash: hashToken(token), expiresAt: new Date(Date.now() + THREE_DAYS) };

  await database
    .insert(passwordLinks)
    .values({ userId, ...values })
    .onConflictDoUpdate({ target: passwordLinks.userId, set: values }); // the old link stops working

  return `/set-password/${token}`;
}

// Whose link is this? Gives null if it is wrong, used, or too old.
export async function readPasswordLink(token: string) {
  const [person] = await db
    .select({ id: users.id, name: users.name })
    .from(passwordLinks)
    .innerJoin(users, eq(users.id, passwordLinks.userId))
    .where(
      and(
        eq(passwordLinks.tokenHash, hashToken(token)),
        gt(passwordLinks.expiresAt, new Date()),
        eq(users.isActive, true),
      ),
    );
  return person ?? null;
}