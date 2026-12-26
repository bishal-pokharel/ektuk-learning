import { z } from "zod";
import { MAX_LINKS, SUBJECTS, THEMES } from "./lists";

// PostgreSQL can't save the invisible character number 0, and only an attacker would send it.
function clean(value: unknown) {
  return typeof value === "string" ? value.replaceAll("\0", "").trim() : value;
}

function needed(min: string, max: number, tooLong: string) {
  return z.preprocess(clean, z.string().min(1, min).max(max, tooLong));
}

// An empty box becomes null, which means "not filled in".
function optional(max: number, tooLong: string) {
  return z.preprocess((value) => clean(value) || null, z.string().max(max, tooLong).nullable());
}

const title = needed("Write a title.", 120, "The title is too long. Use at most 120 letters.");
const grade = z.coerce.number().int().min(1, "Choose a grade.").max(10, "Choose a grade.");
const subject = z.enum(SUBJECTS as [string, ...string[]], "Choose a subject.");
const theme = z.enum(THEMES as [string, ...string[]], "Choose a theme.");

// The small form that starts a new chapter.
export const newLesson = z.object({ title, grade, subject });
export const newStory = z.object({ title, theme });

const link = z.object({
  title: needed("Write a name for each link.", 100, "The name of a link is too long."),
  url: z.preprocess(addHttps, z.string().max(1000, "A link is too long.").refine(isSafeUrl, {
    message: "One of the links is not correct. Copy it again from the top of the browser.",
  })),
});

// Everything else. A lesson and a story share these.
const details = {
  description: optional(1000, "The description is too long. Use at most 1000 letters."),
  talkAbout: optional(500, "The question to talk about is too long. Use at most 500 letters."),
  // One box, one point on each line. Empty lines and repeats are removed.
  learningPoints: z.preprocess(
    (value) => [...new Set(String(clean(value) ?? "").split("\n").map((line) => line.trim()))].filter(Boolean),
    z
      .array(z.string().max(150, "One of the learning points is too long. Use at most 150 letters."))
      .max(8, "Use at most 8 learning points."),
  ),
  links: z
    .array(link)
    .max(MAX_LINKS, `Use at most ${MAX_LINKS} links.`)
    .refine((links) => new Set(links.map(({ url }) => url)).size === links.length, {
      message: "The same link is there twice.",
    }),
};

export const lessonDetails = newLesson.extend(details);
export const storyDetails = newStory.extend(details);

// Teachers often copy "youtube.com/..." without the start.
function addHttps(value: unknown) {
  const text = clean(value);
  if (typeof text !== "string" || !text) return text;
  return /^[a-z][a-z\d+.-]*:/i.test(text) ? text : `https://${text}`;
}

// A link can also hold code, like javascript:steal(). So we accept only real web addresses.
function isSafeUrl(text: string) {
  if (!URL.canParse(text)) return false;
  const { protocol, hostname, username, password } = new URL(text);
  return (
    (protocol === "https:" || protocol === "http:") &&
    hostname.includes(".") &&
    // https://youtube.com@bad-site.com looks like YouTube, but opens bad-site.com
    !username &&
    !password
  );
}

type Parts = {
  description: string | null;
  links: unknown[];
  exerciseCount: number;
  videoCount: number;
};

// What a chapter needs before students can see it. The page shows this list, and the publish
// action uses the same one, so they can never disagree.
export function checkParts(chapter: Parts) {
  return [
    { name: "a description", isDone: chapter.description !== null },
    {
      name: "a video, an exercise or a link",
      isDone: chapter.videoCount + chapter.exerciseCount + chapter.links.length > 0,
    },
  ];
}