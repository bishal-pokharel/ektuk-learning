import { z } from "zod";
import { cleanContact } from "@/auth/contact";

// The rules for a new person. Used for a new lead teacher and for a new teacher.
export const newTeacher = z.object({
  name: z.string().trim().min(2, "Write the full name.").max(80, "The name is too long."),
  contact: z
    .string()
    .max(200)
    .transform(cleanContact) // first clean it, then check it
    .refine(
      ({ email, phone }) =>
        email ? z.email().safeParse(email).success : /^\d{8,15}$/.test(phone ?? ""),
      "Write a correct email or phone number.",
    ),
});

// A form as a simple object: { name: "Ram", contact: "ram@..." }. Files and hidden React values
// are left out, and very long texts are cut.
export function readTyped(formData: FormData) {
  const typed: Record<string, string> = {};
  for (const [name, value] of formData) {
    if (typeof value === "string" && !name.startsWith("$")) typed[name] = value.slice(0, 5000);
  }
  return typed;
}

// PostgreSQL gives every kind of error a number. 23505 means: this value must be unique,
// but it already exists. Drizzle puts the real error inside "cause".
export function isDuplicate(error: unknown, column: string) {
  const cause = (error as { cause?: { code?: string; constraint?: string } }).cause;
  return cause?.code === "23505" && Boolean(cause.constraint?.includes(column));
}