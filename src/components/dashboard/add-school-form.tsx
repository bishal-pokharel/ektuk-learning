"use client";

import { useActionState } from "react";
import { DistrictSelect } from "./district-select";
import { ErrorMessage, Field, SubmitButton } from "@/components/form";
import { addSchool } from "@/schools/actions";
import { PasswordLink } from "./password-link";

export function AddSchoolForm() {
  const [state, formAction, isPending] = useActionState(addSchool, null);
  const typed = state?.typed; // only after a mistake, so the person doesn't type it all again

  return (
    <div className="space-y-5">
      <ErrorMessage text={state?.error} />
      {state?.link && <PasswordLink key={state.link} name={state.name ?? ""} link={state.link} />}

      <form action={formAction} className="grid gap-5 sm:grid-cols-2">
        <Field
          label="School name"
          name="schoolName"
          defaultValue={typed?.schoolName ?? ""}
          maxLength={100}
        />
        <Field
          label="Link"
          name="slug"
          defaultValue={typed?.slug ?? ""}
          maxLength={40}
          autoCapitalize="none"
          placeholder="abc-school"
        />
        <DistrictSelect defaultValue={typed?.district ?? ""} />
        <Field
          label="EMIS code (if you have it)"
          name="emisCode"
          defaultValue={typed?.emisCode ?? ""}
          maxLength={20}
          required={false}
        /> 
        <Field
          label="Lead teacher's name"
          name="name"
          defaultValue={typed?.name ?? ""}
          maxLength={80}
        />
        <Field
          label="Their email or phone number"
          name="contact"
          defaultValue={typed?.contact ?? ""}
          maxLength={200}
          autoCapitalize="none"
        />
        <div>
          <SubmitButton isPending={isPending}>Add school</SubmitButton>
        </div>
      </form>
    </div>
  );
}