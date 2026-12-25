// Fills in the first story and adds five more. It does NOT delete anything,
// and running it twice is safe because it skips stories that already exist.
import "dotenv/config";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "./index";
import { chapters } from "./schema";

const stories = [
  {
    title: "Whose Is the First Bite?",
    theme: "Culture",
    coverPath: "/covers/first-bite.svg",
    description: "A question at dinner time opens the story behind the first bite of a meal.",
  },
  {
    title: "Bandipur",
    theme: "Places",
    coverPath: "/covers/bandipur.svg",
    description: "Walk through the old bazaar of Bandipur and meet the stories its houses keep.",
  },
  {
    title: "12-Day Walk",
    theme: "Life stories",
    coverPath: "/covers/twelve-day-walk.svg",
    description: "Before the road came, one journey took twelve days on foot.",
  },
  {
    title: "Hajurba's Radio",
    theme: "Life stories",
    coverPath: "/covers/hajurba-radio.svg",
    description: "Grandfather remembers his radio, and what it meant to his village.",
  },
  {
    title: "From Lake to Kathmandu",
    theme: "Culture",
    coverPath: "/covers/lake-to-kathmandu.svg",
    description: "Fly with a danphe over the legend of how a lake became the Kathmandu Valley.",
  },
];

async function main() {
  // The first story already exists. We fill in its new fields.
  await db
    .update(chapters)
    .set({
      theme: "Courage",
      coverPath: "/covers/green-classroom.svg",
      description:
        "Heavy snow closes a school in Upper Dolpo for about six months. A local teacher looks for a way to keep children learning through the winter.",
      learningPoints: [
        "Why winter stops school in Upper Dolpo",
        "How a hostel and a greenhouse can keep a school open",
        "How one person's idea can help a whole village",
      ],
      talkAbout: "What makes it hard to go to school where you live? What could your village do?",
      createdAt: new Date(), // newest, so it becomes the featured story
    })
    .where(and(eq(chapters.title, "The Green Classroom of Winter"), isNull(chapters.schoolId)));

  for (const story of stories) {
    const existing = await db
      .select({ id: chapters.id })
      .from(chapters)
      .where(and(eq(chapters.title, story.title), isNull(chapters.schoolId)));

    if (existing.length > 0) continue; // already there, go to the next one

    await db
      .insert(chapters)
      .values({ ...story, status: "published", createdAt: new Date("2026-12-01") });
  }

  console.log("Stories are ready.");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });