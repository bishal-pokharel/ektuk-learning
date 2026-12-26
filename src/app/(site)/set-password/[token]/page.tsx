import type { Metadata } from "next";
import { MIN_PASSWORD_LENGTH } from "@/auth/password";
import { readPasswordLink } from "@/auth/password-link";
import { PasswordForm } from "./password-form";

export const metadata: Metadata = {
  title: "Choose a password | EkTuk",
  robots: { index: false },
  referrer: "no-referrer", // never tell another website this address: it is a key
};

type Props = { params: Promise<{ token: string }> };

export default async function SetPasswordPage({ params }: Props) {
  const { token } = await params;
  const person = await readPasswordLink(token); // opening the page does not use up the link

  if (!person) {
    return (
      <main className="mx-auto max-w-md px-6 py-14">
        <h1 className="font-heading text-4xl font-bold">This link has ended</h1>
        <p className="mt-3 text-lg">
          A link works once, for 3 days. Ask the person who sent it for a new one.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md px-6 py-14">
      <h1 className="font-heading text-4xl font-bold">Hello, {person.name}</h1>
      <p className="mt-2 text-lg">
        Choose a password with at least {MIN_PASSWORD_LENGTH} letters or numbers. Three or four words
        together are strong and easy to remember.
      </p>
      <PasswordForm token={token} minLength={MIN_PASSWORD_LENGTH} />
    </main>
  );
}