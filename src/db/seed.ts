// Fills the database with sample data. WARNING: it deletes all existing data first.
import "dotenv/config";
import { sql } from "drizzle-orm";
import { db } from "./index";
import { chapters, exercises, questions, sceneLanguages, scenes, schools, users } from "./schema";

async function main() {
  if (!process.env.DATABASE_URL?.includes("localhost")) {
    throw new Error("Stopped: the seed only runs on your own computer.");
  }

  await db.execute(sql`truncate table schools, users, chapters cascade`);

  // One school and its lead teacher
  const [school] = await db
    .insert(schools)
    .values({ name: "ABC School", slug: "abc-school", code: "482715" })
    .returning();

  const [sita] = await db
    .insert(users)
    .values({ name: "Sita", email: "sita@example.com", role: "lead_teacher", schoolId: school.id })
    .returning();

  // An EkTuk Story: it has no school
  const [story] = await db
    .insert(chapters)
    .values({ title: "The Green Classroom of Winter", theme: "Courage", status: "published" })
    .returning();

  const [words] = await db
    .insert(exercises)
    .values({ chapterId: story.id, template: "word_meaning", title: "Word meaning", position: 1 })
    .returning();

  await db.insert(questions).values([
    { exerciseId: words.id, position: 1, content: { word: "हिउँ", meaning: "snow" } },
    { exerciseId: words.id, position: 2, content: { word: "शिक्षक", meaning: "teacher" } },
    { exerciseId: words.id, position: 3, content: { word: "विद्यालय", meaning: "school" } },
    { exerciseId: words.id, position: 4, content: { word: "तरकारी", meaning: "vegetables" } },
    { exerciseId: words.id, position: 5, content: { word: "हिउँद", meaning: "winter" } },
  ]);

  const [storyQuiz, trueFalse, fillBlank] = await db
    .insert(exercises)
    .values([
      { chapterId: story.id, template: "quiz", title: "Quiz", position: 2 },
      { chapterId: story.id, template: "true_false", title: "True or false", position: 3 },
      { chapterId: story.id, template: "fill_blank", title: "Fill in the blanks", position: 4 },
    ])
    .returning();

  await db.insert(questions).values([
    {
      exerciseId: storyQuiz.id,
      position: 1,
      content: {
        question: "Why does the school close in winter?",
        options: ["Heavy snow", "A flood", "A festival", "Too much heat"],
        answer: "Heavy snow",
      },
    },
    {
      exerciseId: storyQuiz.id,
      position: 2,
      content: {
        question: "About how long does the school stay closed?",
        options: ["Six days", "Six weeks", "Six months"],
        answer: "Six months",
      },
    },
    {
      exerciseId: storyQuiz.id,
      position: 3,
      content: {
        question: "What helps the school grow vegetables?",
        options: ["A greenhouse", "A river", "A market"],
        answer: "A greenhouse",
      },
    },
    {
      exerciseId: trueFalse.id,
      position: 1,
      content: { statement: "The story takes place in Upper Dolpo.", isTrue: true },
    },
    {
      exerciseId: trueFalse.id,
      position: 2,
      content: { statement: "The teacher decides to give up.", isTrue: false },
    },
    {
      exerciseId: trueFalse.id,
      position: 3,
      content: { statement: "The school builds a hostel.", isTrue: true },
    },
    {
      exerciseId: fillBlank.id,
      position: 1,
      content: { sentence: "Heavy ___ covers the road to school.", answer: "snow" },
    },
    {
      exerciseId: fillBlank.id,
      position: 2,
      content: { sentence: "A local ___ collects money to help.", answer: "teacher" },
    },
    {
      exerciseId: fillBlank.id,
      position: 3,
      content: { sentence: "Children can stay in the new ___.", answer: "hostel" },
    },
    {
      exerciseId: fillBlank.id,
      position: 4,
      content: { sentence: "Vegetables grow in the ___.", answer: "greenhouse" },
    },
  ]);

  // A School Lesson: it belongs to ABC School
  const [lesson] = await db
    .insert(chapters)
    .values({
      schoolId: school.id,
      createdBy: sita.id,
      title: "Electricity and circuits",
      grade: 10,
      subject: "Science",
      status: "published",
    })
    .returning();

  const [scene] = await db
    .insert(scenes)
    .values({ chapterId: lesson.id, position: 1, prompt: "A battery lights a bulb" })
    .returning();

  await db.insert(sceneLanguages).values([
    { sceneId: scene.id, language: "en", words: "The battery pushes current through the wire." },
    { sceneId: scene.id, language: "ne", words: "ब्याट्रीले तारमा विद्युत धारा पठाउँछ।" },
  ]);

  const [quiz] = await db
    .insert(exercises)
    .values({ chapterId: lesson.id, template: "quiz", title: "Quiz", position: 1 })
    .returning();

  await db.insert(questions).values({
    exerciseId: quiz.id,
    position: 1,
    content: {
      question: "What is the unit of electric current?",
      options: ["Volt", "Ampere", "Ohm", "Watt"],
      answer: "Ampere",
    },
  });

  console.log("Sample data added: 1 school, 1 teacher, 2 chapters, 16 questions.");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });