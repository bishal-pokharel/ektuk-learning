import Link from "next/link";
import type { Exercise } from "@/db/queries";
import { ExercisePlayer } from "./exercise-player";

// The page for one exercise, for stories and for school lessons.
export function ExerciseView({ exercise, backTo }: { exercise: Exercise; backTo: string }) {
  return (
    <main className="mx-auto max-w-3xl px-6 py-8">
      <Link href={backTo} className="text-brand underline">
        {exercise.chapterTitle}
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