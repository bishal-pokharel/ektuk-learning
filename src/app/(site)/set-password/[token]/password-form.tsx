"use client";

import { useActionState, useState } from "react";
import { choosePassword } from "@/auth/actions";
import { ErrorMessage, Field, SubmitButton } from "@/components/form";

export function PasswordForm({ token, minLength }: { token: string; minLength: number }) {
  // bind puts the token in as the first value, so the action knows which link this is.
  const [error, formAction, isPending] = useActionState(choosePassword.bind(null, token), null);
  const [show, setShow] = useState(false);
  const type = show ? "text" : "password";

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <ErrorMessage text={error} />
      <Field
        label="New password"
        name="password"
        type={type}
        minLength={minLength}
        maxLength={200}
        autoComplete="new-password"
      />
      <Field
        label="Write it again"
        name="again"
        type={type}
        maxLength={200}
        autoComplete="new-password"
      />
      <label className="flex min-h-11 items-center gap-3">
        <input
          type="checkbox"
          checked={show}
          onChange={() => setShow(!show)}
          className="size-5 shrink-0 accent-brand"
        />
        Show the password
      </label>
      <SubmitButton isPending={isPending}>Save and log in</SubmitButton>
    </form>
  );
}