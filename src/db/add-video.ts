// Connects a video and its subtitles to a story.
//
//   npx tsx src/db/add-video.ts green-classroom "The Green Classroom of Winter"
//                               (the folder)     (the title of the story)
//
// The folder public/videos/green-classroom can hold:
//   video.mp4      the clear video (needed)
//   video-low.mp4  a small copy for slow internet
//   en.srt, ne.srt the subtitles
//
// Changed a file? Run it again. The old links are replaced.
import "dotenv/config";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { and, eq, inArray, isNull } from "drizzle-orm";
import { db } from "./index";
import { chapters, files } from "./schema";

async function main() {
  const [folder, title] = process.argv.slice(2); // the words after the file name
  if (!folder || !title) throw new Error("Write the folder name, then the story title in quotes.");
  if (!/^[a-z0-9-]+$/.test(folder)) {
    throw new Error("The folder name can have only small letters, numbers and dashes.");
  }

  const place = join("public", "videos", folder);
  if (!existsSync(join(place, "video.mp4"))) throw new Error(`${place}/video.mp4 is missing.`);

  const [story] = await db
    .select({ id: chapters.id })
    .from(chapters)
    .where(and(eq(chapters.title, title), isNull(chapters.schoolId)));
  if (!story) throw new Error(`No EkTuk Story has the title "${title}".`);

  const rows: (typeof files.$inferInsert)[] = [];

  for (const name of ["video.mp4", "video-low.mp4"]) {
    if (!existsSync(join(place, name))) continue;
    rows.push({ chapterId: story.id, type: "video", ...describe(folder, name) });
  }

  for (const language of ["en", "ne"] as const) {
    if (!existsSync(join(place, `${language}.srt`))) continue;

    const { vtt, count } = srtToVtt(
      readFileSync(join(place, `${language}.srt`), "utf8"),
      `${language}.srt`,
    );
    writeFileSync(join(place, `${language}.vtt`), vtt);
    rows.push({
      chapterId: story.id,
      type: "subtitle",
      language,
      ...describe(folder, `${language}.vtt`),
    });
    console.log(`${language}.srt: ${count} lines`);
  }

  // A transaction does both steps or none. If saving fails, the old links are still there.
  await db.transaction(async (tx) => {
    await tx
      .delete(files)
      .where(and(eq(files.chapterId, story.id), inArray(files.type, ["video", "subtitle"])));
    await tx.insert(files).values(rows);
  });

  console.log(`Saved ${rows.length} files for "${title}".`);
}

function describe(folder: string, name: string) {
  const bytes = statSync(join("public", "videos", folder, name)).size;
  // The browser sees the "public" folder as the start of the site.
  return { path: `/videos/${folder}/${name}`, sizeKb: Math.ceil(bytes / 1024) };
}

// Editing apps give .srt files, but browsers read only .vtt. They are nearly the same:
// .vtt starts with WEBVTT, and writes 00:00:04.500 where .srt writes 00:00:04,500.
function srtToVtt(srt: string, name: string) {
  const text = srt.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").trim();
  const blocks = text.split(/\n\s*\n/); // an empty line separates the subtitles
  let count = 0;

  const converted = blocks.map((block) => {
    const lines = block.trim().split("\n");
    if (/^\d+$/.test(lines[0])) lines.shift(); // the number is not needed

    const time = lines[0]?.match(
      /^(\d{2}:\d{2}:\d{2})[,.](\d{3}) --> (\d{2}:\d{2}:\d{2})[,.](\d{3})\s*$/,
    );
    if (!time) throw new Error(`${name}: the time is not right here:\n\n${block}\n`);

    const start = `${time[1]}.${time[2]}`;
    const end = `${time[3]}.${time[4]}`;
    if (end <= start) throw new Error(`${name}: it ends before it starts here:\n\n${block}\n`);
    if (lines.length < 2) throw new Error(`${name}: the words are missing here:\n\n${block}\n`);

    count += 1;
    return `${start} --> ${end}\n${lines.slice(1).join("\n")}`;
  });

  return { vtt: `WEBVTT\n\n${converted.join("\n\n")}\n`, count };
}

main()
  .then(() => process.exit(0))
  .catch((error: Error) => {
    console.error(error.message);
    process.exit(1);
  });