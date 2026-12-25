import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExercisePlayer } from "@/components/exercises/exercise-player";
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

  const backTo = `/stories/${id}`;

  return (
    <main className="mx-auto max-w-3xl px-6 py-8">
      <Link href={backTo} className="text-brand underline">
        {exercise.storyTitle}
      </Link>
      <h1 className="mb-6 mt-2 font-heading text-3xl font-bold">{exercise.title}</h1>

      <ExercisePlayer
        template={exercise.template}
        contents={exercise.questions}
        marksEach={exercise.marksEach}
        backTo={backTo}
      />
    </main>
  );
}