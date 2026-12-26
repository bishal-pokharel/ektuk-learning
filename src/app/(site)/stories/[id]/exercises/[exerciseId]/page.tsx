import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExerciseView } from "@/components/exercises/exercise-view";
import { getExercise } from "@/db/queries";

// Both values come from the web address: /stories/[id]/exercises/[exerciseId]
type Props = { params: Promise<{ id: string; exerciseId: string }> };

// The text on the browser tab.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, exerciseId } = await params;
  const exercise = await getExercise(id, exerciseId);
  return { title: exercise ? `${exercise.title} | EkTuk` : "Not found | EkTuk" };
}

export default async function ExercisePage({ params }: Props) {
  const { id, exerciseId } = await params;
  const exercise = await getExercise(id, exerciseId);

  // Wrong address, private lesson, or an exercise with no questions yet.
  if (!exercise || exercise.questions.length === 0) notFound();

  return <ExerciseView exercise={exercise} backTo={`/stories/${id}`} />;
}