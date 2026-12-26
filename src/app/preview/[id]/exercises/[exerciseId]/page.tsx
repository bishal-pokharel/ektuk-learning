import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExerciseView } from "@/components/exercises/exercise-view";
import { getExercisePreview } from "@/db/dashboard-queries";

export const metadata: Metadata = { title: "Preview | EkTuk", robots: { index: false } };

type Props = { params: Promise<{ id: string; exerciseId: string }> };

export default async function PreviewExercisePage({ params }: Props) {
  const { id, exerciseId } = await params;
  const exercise = await getExercisePreview(id, exerciseId); // checks the login too
  if (!exercise || exercise.questions.length === 0) notFound();

  return <ExerciseView exercise={exercise} backTo={`/preview/${id}`} />;
}