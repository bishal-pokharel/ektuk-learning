"use client";

import { useActionState } from "react";
import { ErrorMessage, Field, SubmitButton } from "@/components/form";
import { addTeacher } from "@/teachers/actions";
import { PasswordLink } from "./password-link";

type Props = { schoolId: string; canAddLead: boolean };

export function AddTeacherForm({ schoolId, canAddLead }: Props) {
  const [state, formAction, isPending] = useActionState(addTeacher.bind(null, schoolId), null);
  const typed = state?.typed; // only after a mistake, so the person doesn't type it all again

  return (
    <div className="space-y-5">
      <ErrorMessage text={state?.error} />
      {state?.link && <PasswordLink key={state.link} name={state.name ?? ""} link={state.link} />}

      <form action={formAction} className="grid gap-5 sm:grid-cols-2">
        <Field label="Name" name="name" defaultValue={typed?.name ?? ""} maxLength={80} />
        <Field
          label="Email or phone number"
          name="contact"
          defaultValue={typed?.contact ?? ""}
          maxLength={200}
          autoCapitalize="none"
        />
        {/* Hiding this is only for the eyes. addTeacher() checks the role again on the server. */}
        {canAddLead && (
          <label className="font-bold">
            Role
            <select
              name="role"
              key={typed?.role} // a <select> takes a new defaultValue only when it is made again
              defaultValue={typed?.role ?? "teacher"}
              className="mt-1 block min-h-12 w-full rounded-lg border border-slate-500 bg-white px-4 font-normal"
            >
              <option value="teacher">Teacher</option>
              <option value="lead_teacher">Lead teacher (can add and remove teachers)</option>
            </select>
          </label>
        )}
        <div className="self-end">
          <SubmitButton isPending={isPending}>Add teacher</SubmitButton>
        </div>
      </form>
    </div>
  );
}