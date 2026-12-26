import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExerciseView } from "@/components/exercises/exercise-view";
import { getExercise } from "@/db/queries";
import { getSchoolPage } from "@/schools/access";

type Props = { params: Promise<{ school: string; id: string; exerciseId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, exerciseId } = await params;
  const exercise = await getExercise(id, exerciseId);
  return { title: exercise ? `${exercise.title} | EkTuk` : "Not found | EkTuk", robots: { index: false } };
}

export default async function SchoolStoryExercisePage({ params }: Props) {
  const { school: slug, id, exerciseId } = await params;
  const [school, exercise] = await Promise.all([getSchoolPage(slug), getExercise(id, exerciseId)]);
  if (!school || !exercise || exercise.questions.length === 0) notFound();

  return <ExerciseView exercise={exercise} backTo={`/${school.slug}/stories/${id}`} />;
}