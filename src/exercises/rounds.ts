import { z } from "zod";

// One question on the screen, ready to play.
export type Round = {
  prompt: string;
  choices: string[];
  answer: string;
};

// The shape each template's question must have in the database.
const wordMeaning = z.object({ word: z.string().min(1), meaning: z.string().min(1) });
const quiz = z
  .object({
    question: z.string().min(1),
    options: z.array(z.string().min(1)).min(2).max(4),
    answer: z.string(),
  })
  .refine((q) => q.options.includes(q.answer), "The answer must be one of the options");
const trueFalse = z.object({ statement: z.string().min(1), isTrue: z.boolean() });
const fillBlank = z.object({ sentence: z.string().includes("___"), answer: z.string().min(1) });

// Turns the saved questions of one exercise into rounds for ChoicePlayer.
// Gives null for templates that need a different player.
export function makeRounds(template: string, contents: unknown[]) {
  switch (template) {
    case "word_meaning": {
      const items = contents.map((content) => wordMeaning.parse(content));
      const meanings = items.map((item) => item.meaning);
      return {
        hint: "Choose the meaning.",
        rounds: items.map((item) => ({
          prompt: item.word,
          choices: withWrongChoices(item.meaning, meanings),
          answer: item.meaning,
        })),
      };
    }

    case "quiz": {
      const items = contents.map((content) => quiz.parse(content));
      return {
        hint: "Choose one answer.",
        rounds: items.map((item) => ({
          prompt: item.question,
          choices: shuffle(item.options),
          answer: item.answer,
        })),
      };
    }

    case "true_false": {
      const items = contents.map((content) => trueFalse.parse(content));
      return {
        hint: "Is this true or false?",
        rounds: items.map((item) => ({
          prompt: item.statement,
          choices: ["True", "False"],
          answer: item.isTrue ? "True" : "False",
        })),
      };
    }

    case "fill_blank": {
      const items = contents.map((content) => fillBlank.parse(content));
      const words = items.map((item) => item.answer);
      return {
        hint: "Choose the missing word.",
        rounds: items.map((item) => ({
          prompt: item.sentence.replace("___", "________"),
          choices: withWrongChoices(item.answer, words),
          answer: item.answer,
        })),
      };
    }

    default:
      return null;
  }
}

// The right answer plus up to 3 wrong ones, taken from the same exercise.
function withWrongChoices(answer: string, all: string[]) {
  const others = [...new Set(all)].filter((other) => other !== answer);
  return shuffle([answer, ...shuffle(others).slice(0, 3)]);
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}