// Gives a user a new password. If the email is new, it makes an EkTuk admin.
//
//   npx tsx src/db/set-password.ts
//
// It asks for the password in the terminal, so the password is never saved in a file
// or in the terminal's history.
import "dotenv/config";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { eq } from "drizzle-orm";
import { cleanContact } from "../auth/contact";
import { hashPassword, MIN_PASSWORD_LENGTH } from "../auth/password";
import { db } from "./index";
import { sessions, users } from "./schema";

let hidden = false;
const screen = new Writable({
  write(text, _encoding, done) {
    if (!hidden) process.stdout.write(text); // while hidden, show nothing
    done();
  },
});
const terminal = createInterface({ input: process.stdin, output: screen, terminal: true });

async function ask(question: string) {
  return (await terminal.question(question)).trim();
}

async function askSecret(question: string) {
  process.stdout.write(question);
  hidden = true;
  const answer = await terminal.question("");
  hidden = false;
  process.stdout.write("\n");
  return answer;
}

async function main() {
  // Shows which database will change, so you don't change the live one by mistake.
  console.log(`Database: ${new URL(process.env.DATABASE_URL!).hostname}\n`);

  const { email } = cleanContact(await ask("Email: "));
  if (!email) throw new Error("That is not an email.");

  const [user] = await db
    .select({ id: users.id, name: users.name, role: users.role })
    .from(users)
    .where(eq(users.email, email));

  let name = "";
  if (user) {
    console.log(`Found: ${user.name} (${user.role})`);
  } else {
    const answer = await ask("No user has this email. Make a new EkTuk ADMIN? (yes/no) ");
    if (answer !== "yes") throw new Error("Stopped. Nothing changed.");
    name = await ask("Name: ");
    if (!name) throw new Error("The name is empty.");
  }

  const password = await askSecret(`New password (at least ${MIN_PASSWORD_LENGTH} letters): `);
  if (password.length < MIN_PASSWORD_LENGTH) throw new Error("The password is too short.");
  if (password !== (await askSecret("Write it again: "))) throw new Error("They are not the same.");

  const passwordHash = await hashPassword(password);

  await db.transaction(async (tx) => {
    if (user) {
      await tx.update(users).set({ passwordHash }).where(eq(users.id, user.id));
      // A new password logs the user out everywhere. If someone stole the old one, they are out.
      await tx.delete(sessions).where(eq(sessions.userId, user.id));
    } else {
      await tx.insert(users).values({ name, email, passwordHash, role: "admin" });
    }
  });

  console.log(`Saved. ${email} can log in now.`);
}

main()
  .then(() => process.exit(0))
  .catch((error: Error) => {
    console.error(error.message);
    process.exit(1);
  });