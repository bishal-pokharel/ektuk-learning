import { z } from "zod";
import { DISTRICTS } from "./districts";

// The rules for school information. An empty box is saved as null, which means "not filled in".
// preprocess runs before the check: "  " becomes null.
function optional<T extends z.ZodType>(rule: T) {
  return z.preprocess(
    (value) => (typeof value === "string" && value.trim() ? value.trim() : null),
    rule.nullable(),
  );
}

const phone = z
  .string()
  .regex(/^\+?[\d -]{7,20}$/, "A phone number can have only numbers, spaces and dashes.");
const grade = z.coerce.number().int().min(1).max(12); // coerce: a form sends "5", we need 5

export const district = z.enum(DISTRICTS as [string, ...string[]], "Choose the district.");

export const emisCode = optional(
  z
    .string()
    .toUpperCase()
    .regex(/^[A-Z0-9]{9}$/, "The EMIS code has 9 numbers or letters."),
);

export const schoolName = z
  .string()
  .trim()
  .min(3, "Write the school's name.")
  .max(100, "The name is too long.");

// What a lead teacher may change.
export const schoolInformation = z
  .object({
    district,
    municipality: optional(z.string().max(80, "The municipality is too long.")),
    about: optional(z.string().max(600, "Use at most 600 letters about the school.")),
    phone: optional(phone),
    email: optional(z.email("Write a correct email.")),
    contactName: optional(z.string().max(80, "The contact person's name is too long.")),
    contactPhone: optional(phone),
    studentCount: optional(z.coerce.number("Write only a number of students.").int().min(1).max(20000)),
    lowestGrade: optional(grade),
    highestGrade: optional(grade),
  })
  .refine((school) => (school.lowestGrade === null) === (school.highestGrade === null), {
    message: "Choose both grades: the first and the last.",
  })
  .refine((school) => (school.lowestGrade ?? 0) <= (school.highestGrade ?? 0), {
    message: "The first grade can't be higher than the last grade.",
  });

export type SchoolInformation = z.infer<typeof schoolInformation>;

type ReadyParts = Omit<SchoolInformation, "district"> & { logo: string | null };

// How much is filled in. Gives the percent, and what is still missing.
export function checkReady(school: ReadyParts) {
  const parts = [
    { name: "municipality", isDone: school.municipality !== null },
    { name: "about the school", isDone: school.about !== null },
    { name: "phone or email", isDone: school.phone !== null || school.email !== null },
    { name: "contact person", isDone: school.contactName !== null && school.contactPhone !== null },
    { name: "number of students", isDone: school.studentCount !== null },
    { name: "grades", isDone: school.lowestGrade !== null },
  ];
  const missing = parts.filter((part) => !part.isDone).map((part) => part.name);
  const percent = Math.round(((parts.length - missing.length) / parts.length) * 100);
  return { percent, missing };
}