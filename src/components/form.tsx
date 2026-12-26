import {
  type InputHTMLAttributes,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
  useId,
} from "react";

// Small pieces used by every form, so all forms look and work the same.

const boxStyle = "mt-1 min-h-12 w-full rounded-lg border border-slate-500 bg-white px-4";

type LabelProps = { id: string; label: string; hint?: string; children: React.ReactNode };

// The label and hint around every kind of box.
function Labelled({ id, label, hint, children }: LabelProps) {
  return (
    <div>
      <label htmlFor={id} className="font-bold">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="text-slate-600">
          {hint}
        </p>
      )}
      {children}
    </div>
  );
}

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string };

// A label, an input, and an optional hint. "...input" passes on everything else (name, type...).
export function Field({ label, hint, ...input }: FieldProps) {
  const id = useId(); // a unique id, so the label always belongs to the right input
  return (
    <Labelled id={id} label={label} hint={hint}>
      <input
        id={id}
        required // write required={false} for a box that may stay empty
        aria-describedby={hint ? `${id}-hint` : undefined}
        className={boxStyle}
        {...input}
      />
    </Labelled>
  );
}

type AreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; hint?: string };

// A bigger box for more than one line.
export function TextArea({ label, hint, ...area }: AreaProps) {
  const id = useId();
  return (
    <Labelled id={id} label={label} hint={hint}>
      <textarea
        id={id}
        rows={4}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className={`${boxStyle} py-3`}
        {...area}
      />
    </Labelled>
  );
}

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & { label: string; hint?: string };

// A menu to choose from. Put the <option>s inside.
export function Select({ label, hint, children, ...select }: SelectProps) {
  const id = useId();
  return (
    <Labelled id={id} label={label} hint={hint}>
      <select
        id={id}
        key={String(select.defaultValue)} // a <select> takes a new defaultValue only when made again
        aria-describedby={hint ? `${id}-hint` : undefined}
        className={boxStyle}
        {...select}
      >
        {children}
      </select>
    </Labelled>
  );
}

// role="alert" makes screen readers read the message as soon as it appears.
export function ErrorMessage({ text }: { text?: string | null }) {
  if (!text) return null;
  return (
    <p role="alert" className="rounded-lg border border-red-700 bg-red-50 p-4 text-red-800">
      {text}
    </p>
  );
}

export function SavedMessage({ show }: { show?: boolean }) {
  if (!show) return null;
  return (
    <p role="status" className="rounded-lg border border-green-700 bg-green-50 p-4 text-green-900">
      Saved.
    </p>
  );
}

type SubmitProps = { isPending: boolean; children: React.ReactNode };

export function SubmitButton({ isPending, children }: SubmitProps) {
  return (
    <button
      type="submit"
      disabled={isPending} // stops a double click from sending the form twice
      className="min-h-12 rounded-lg bg-brand px-6 font-bold text-white disabled:opacity-60"
    >
      {isPending ? "Saving…" : children}
    </button>
  );
}