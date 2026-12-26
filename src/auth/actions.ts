"use server";

import { and, eq, gt } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { passwordLinks, sessions, users } from "@/db/schema";
import { cleanContact } from "./contact";
import { clearAttempts, countAttempt } from "./login-limit";
import { hashPassword, isCorrectPassword, MIN_PASSWORD_LENGTH } from "./password";
import { readPasswordLink } from "./password-link";
import { endSession, hashToken, startSession } from "./session";

const loginForm = z.object({
  contact: z.string().trim().min(1).max(200),
  // The longest is limited, because hashing a giant text would keep the server busy.
  password: z.string().min(1).max(200),
  keep: z.literal("on").optional(), // a checkbox sends "on", or nothing
});

export type LoginState = { error: string; contact: string } | null;

// The same message for every mistake. "No such email" would tell a stranger who has an account.
const WRONG = "The email, phone number or password is not correct.";

// "use server" makes this function run on the server when the form is sent.
// Anyone can call it directly, without our form, so it checks everything itself.
export async function login(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const typed = String(formData.get("contact") ?? "").slice(0, 200);

  const form = loginForm.safeParse(Object.fromEntries(formData));
  if (!form.success) {
    return { error: "Write your email or phone number, and your password.", contact: typed };
  }

  const contact = cleanContact(form.data.contact);
  const account = contact.email ?? contact.phone ?? "";

  if (!(await countAttempt(account))) {
    return { error: "Too many tries. Please wait 15 minutes, then try again.", contact: typed };
  }

  const [user] = await db
    .select({ id: users.id, passwordHash: users.passwordHash, isActive: users.isActive })
    .from(users)
    .where(contact.email ? eq(users.email, contact.email) : eq(users.phone, account));

  // If there is no such user, we still do the same slow work with a fake hash.
  // Otherwise a fast answer would show that the account doesn't exist.
  const isCorrect = await isCorrectPassword(form.data.password, user?.passwordHash ?? (await fakeHash));
  if (!isCorrect || !user?.passwordHash || !user.isActive) return { error: WRONG, contact: typed };

  await clearAttempts(account);
  await endSession(); // if someone else was logged in on this browser, end that first
  await startSession(user.id, form.data.keep === "on");
  redirect("/dashboard");
}

export async function logout() {
  await endSession();
  // Next.js keeps visited pages in the browser's memory. This empties it, so the Back button
  // can't show the dashboard to the next person on a shared computer.
  revalidatePath("/", "layout");
  redirect("/login");
}

// A teacher opened a password link and chose a password.
export async function choosePassword(
  token: string,
  _previous: string | null,
  formData: FormData,
): Promise<string | null> {
  const password = String(formData.get("password") ?? "");
  if (password.length < MIN_PASSWORD_LENGTH || password.length > 200) {
    return `Use at least ${MIN_PASSWORD_LENGTH} letters or numbers.`;
  }
  if (password !== formData.get("again")) return "The two passwords are not the same.";

  const LINK_ENDED = "This link has ended. Ask for a new one.";
  if (!(await readPasswordLink(token))) return LINK_ENDED;
  const passwordHash = await hashPassword(password);

  const userId = await db.transaction(async (tx) => {
    // Delete the link and use it in one step. If two people open it at the same moment,
    // only one of them gets the row back.
    const [link] = await tx
      .delete(passwordLinks)
      .where(
        and(eq(passwordLinks.tokenHash, hashToken(token)), gt(passwordLinks.expiresAt, new Date())),
      )
      .returning({ userId: passwordLinks.userId });
    if (!link) return null;

    await tx.update(users).set({ passwordHash }).where(eq(users.id, link.userId));
    await tx.delete(sessions).where(eq(sessions.userId, link.userId)); // log out everywhere
    return link.userId;
  });
  if (!userId) return LINK_ENDED;

  await endSession();
  await startSession(userId, false);
  redirect("/dashboard");
}

const fakeHash = hashPassword("nobody has this password");