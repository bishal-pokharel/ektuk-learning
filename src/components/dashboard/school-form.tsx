"use client";

import { useActionState } from "react";
import {
  ErrorMessage,
  Field,
  SavedMessage,
  Select,
  SubmitButton,
  TextArea,
} from "@/components/form";
import type { SchoolDetails } from "@/db/school-queries";
import { saveSchoolInformation } from "@/schools/actions";
import { DistrictSelect } from "./district-select";

const GRADES = Array.from({ length: 12 }, (_, i) => i + 1); // 1 to 12

type Props = { school: SchoolDetails; isAdmin: boolean };

export function SchoolForm({ school, isAdmin }: Props) {
  const [state, formAction, isPending] = useActionState(
    saveSchoolInformation.bind(null, school.id),
    null,
  );

  // What a box shows first: after a mistake, what the person typed. Otherwise, what is saved.
  function start(name: string, saved: string | number | null) {
    return state?.typed ? (state.typed[name] ?? "") : String(saved ?? "");
  }

  return (
    <form action={formAction} className="space-y-10">
      {isAdmin && (
        <FormPart title="Only EkTuk can change">
          <Field
            label="School name"
            name="schoolName"
            defaultValue={start("schoolName", school.name)}
            maxLength={100}
          />
          <Field
            label="EMIS code"
            name="emisCode"
            defaultValue={start("emisCode", school.emisCode)}
            maxLength={20}
            required={false}
          />
        </FormPart>
      )}

      <FormPart title="Everyone sees this on the school page">
        <DistrictSelect defaultValue={start("district", school.district)} />
        <Field
          label="Municipality"
          name="municipality"
          defaultValue={start("municipality", school.municipality)}
          maxLength={80}
          required={false}
        />
        <Field
          label="School phone"
          name="phone"
          type="tel"
          defaultValue={start("phone", school.phone)}
          maxLength={20}
          required={false}
        />
        <Field
          label="School email"
          name="email"
          type="email"
          defaultValue={start("email", school.email)}
          maxLength={200}
          required={false}
        />
        <div className="sm:col-span-2">
          <TextArea
            label="About the school"
            hint="Two or three sentences for students and parents."
            name="about"
            defaultValue={start("about", school.about)}
            maxLength={600}
          />
        </div>
      </FormPart>

      <FormPart title="Private: only EkTuk and your lead teachers see this">
        <Field
          label="Contact person"
          name="contactName"
          defaultValue={start("contactName", school.contactName)}
          maxLength={80}
          required={false}
        />
        <Field
          label="Contact person's phone"
          name="contactPhone"
          type="tel"
          defaultValue={start("contactPhone", school.contactPhone)}
          maxLength={20}
          required={false}
        />
        <Field
          label="Number of students"
          name="studentCount"
          inputMode="numeric"
          defaultValue={start("studentCount", school.studentCount)}
          maxLength={5}
          required={false}
        />
        <div className="grid grid-cols-2 gap-5">
          <GradeSelect
            label="First grade"
            name="lowestGrade"
            defaultValue={start("lowestGrade", school.lowestGrade)}
          />
          <GradeSelect
            label="Last grade"
            name="highestGrade"
            defaultValue={start("highestGrade", school.highestGrade)}
          />
        </div>
      </FormPart>

      {/* The answer is beside the button, because on a long form nobody sees the top. */}
      <div className="space-y-5">
        <ErrorMessage text={state?.error} />
        <SavedMessage show={state?.isSaved && !isPending} />
        <SubmitButton isPending={isPending}>Save</SubmitButton>
      </div>
    </form>
  );
}

// fieldset and legend are the HTML tags for "these boxes belong together".
function FormPart({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="font-heading text-2xl font-bold">{title}</legend>
      <div className="mt-4 grid gap-5 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

type GradeProps = { label: string; name: string; defaultValue: string };

function GradeSelect({ label, name, defaultValue }: GradeProps) {
  return (
    <Select label={label} name={name} defaultValue={defaultValue}>
      <option value="">Choose</option>
      {GRADES.map((grade) => (
        <option key={grade} value={grade}>
          {grade}
        </option>
      ))}
    </Select>
  );
}