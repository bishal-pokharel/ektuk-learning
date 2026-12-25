import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getUser } from "@/auth/user";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Log in | EkTuk",
  robots: { index: false }, // don't show this page in Google
};

export default async function LoginPage() {
  if (await getUser()) redirect("/dashboard"); // already logged in

  return (
    <main className="mx-auto max-w-md px-6 py-14">
      <h1 className="font-heading text-4xl font-bold">Log in</h1>
      <p className="mt-2 text-lg">For teachers and the EkTuk team. Students don&apos;t need an account.</p>
      <LoginForm />
      <p className="mt-6 text-slate-600">
        Forgot your password? Ask the lead teacher of your school for a new one.
      </p>
    </main>
  );
}