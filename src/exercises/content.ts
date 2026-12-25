import { z } from "zod";

// The shape a Quiz question must have in the database.
export const quizQuestion = z
  .object({
    question: z.string().trim().min(1).max(300),
    options: z.array(z.string().trim().min(1).max(150)).min(2).max(4),
    answer: z.string().trim(),
  })
  .refine((q) => q.options.includes(q.answer), "The answer must be one of the options")
  // A Set keeps each value once, so a smaller Set means something was repeated.
  .refine((q) => new Set(q.options).size === q.options.length, "Two options are the same");

// The TypeScript type is made from the rule above, so we never write it twice.
export type QuizQuestion = z.infer<typeof quizQuestion>;

// The shape a Word meaning question must have. The teacher writes only these two fields.
export const wordQuestion = z.object({
  word: z.string().trim().min(1).max(60),
  meaning: z.string().trim().min(1).max(150),
});

export type WordQuestion = z.infer<typeof wordQuestion>;

// The shape a True or false question must have.
export const trueFalseQuestion = z.object({
  statement: z.string().trim().min(1).max(300),
  isTrue: z.boolean(), // true or false only, not the words "True" or "False"
});

export type TrueFalseQuestion = z.infer<typeof trueFalseQuestion>;

// The shape a Fill in the blanks question must have.
// Example: { sentence: "Heavy ___ covers the road.", answer: "snow" }
export const fillBlankQuestion = z.object({
  sentence: z
    .string()
    .trim()
    .max(300)
    // Cutting the sentence at ___ must give exactly 2 pieces: before and after the blank.
    .refine((s) => s.split("___").length === 2, "Use ___ once, where the missing word goes"),
  answer: z.string().trim().min(1).max(60),
});

export type FillBlankQuestion = z.infer<typeof fillBlankQuestion>;