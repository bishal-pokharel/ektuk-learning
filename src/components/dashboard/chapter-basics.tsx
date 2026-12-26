import { GRADES, SUBJECTS, THEMES } from "@/chapters/lists";
import { Field, Select } from "@/components/form";

type Props = {
  isStory: boolean;
  start: (name: "title" | "grade" | "subject" | "theme") => string; // what each box shows first
};

// The boxes every chapter needs. The "new" form and the edit form both use them.
export function ChapterBasics({ isStory, start }: Props) {
  return (
    <>
      <Field
        label="Title"
        name="title"
        defaultValue={start("title")}
        maxLength={120}
        autoComplete="off"
      />
      {isStory ? (
        <Choice label="Theme" name="theme" items={THEMES} value={start("theme")} />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          <Choice label="Grade" name="grade" items={GRADES} value={start("grade")} />
          <Choice label="Subject" name="subject" items={SUBJECTS} value={start("subject")} />
        </div>
      )}
    </>
  );
}

type ChoiceProps = { label: string; name: string; items: (string | number)[]; value: string };

function Choice({ label, name, items, value }: ChoiceProps) {
  return (
    <Select label={label} name={name} required defaultValue={value}>
      <option value="">Choose</option>
      {items.map((item) => (
        <option key={item}>{item}</option>
      ))}
    </Select>
  );
}