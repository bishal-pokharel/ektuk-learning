"use client";

import { useActionState, useState } from "react";
import { login } from "@/auth/actions";

const inputStyle = "mt-1 min-h-12 w-full rounded-lg border border-slate-500 bg-white px-4";

export function LoginForm() {
  // state = what login() gave back (an error, or null). isPending = still waiting for the server.
  const [state, formAction, isPending] = useActionState(login, null);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form action={formAction} className="mt-8 space-y-5">
      {/* role="alert" makes screen readers read the message as soon as it appears. */}
      {state && (
        <p role="alert" className="rounded-lg border border-red-700 bg-red-50 p-4 text-red-800">
          {state.error}
        </p>
      )}

      <div>
        <label htmlFor="contact" className="font-bold">
          Email or phone number
        </label>
        <input
          id="contact"
          name="contact"
          type="text"
          required
          maxLength={200}
          autoComplete="username" // lets the browser and password managers fill it in
          autoCapitalize="none"
          spellCheck={false}
          defaultValue={state?.contact} // after a mistake, they don't need to type it again
          className={inputStyle}
        />
      </div>

      <div>
        <div className="flex items-end justify-between">
          <label htmlFor="password" className="font-bold">
            Password
          </label>
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            aria-pressed={showPassword}
            className="-my-2 min-h-11 text-brand underline"
          >
            Show password
          </button>
        </div>
        <input
          id="password"
          name="password"
          type={showPassword ? "text" : "password"}
          required
          maxLength={200}
          autoComplete="current-password"
          className={inputStyle}
        />
      </div>

      <label className="flex min-h-11 items-center gap-3">
        <input type="checkbox" name="keep" className="size-5 shrink-0 accent-brand" />
        Keep me logged in (not on a shared computer)
      </label>

      <button
        type="submit"
        disabled={isPending}
        className="min-h-12 w-full rounded-lg bg-brand px-6 font-bold text-white disabled:opacity-60"
      >
        {isPending ? "Checking…" : "Log in"}
      </button>
    </form>
  );
}