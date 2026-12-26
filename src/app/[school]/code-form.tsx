"use client";

import { useActionState } from "react";
import { ErrorMessage, Field, SubmitButton } from "@/components/form";
import { enterSchoolCode } from "@/schools/code-actions";

export function CodeForm({ slug }: { slug: string }) {
  const [error, formAction, isPending] = useActionState(enterSchoolCode.bind(null, slug), null);

  return (
    <form action={formAction} className="space-y-5 rounded-lg bg-white p-6">
      <ErrorMessage text={error} />
      <Field
        label="School code"
        hint="Your teacher has it. You write it only once on this device."
        name="code"
        inputMode="numeric" // phones open the number keyboard
        autoComplete="off"
        maxLength={50}
      />
      <SubmitButton isPending={isPending}>Open the lessons</SubmitButton>
    </form>
  );
}