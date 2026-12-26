"use client";

import Link from "next/link";
import { clearResults, useProgress } from "@/exercises/progress";
type Props = {
  // storyId: string;
  exercises: { id: string; title: string; questionCount: number; marksEach: number }[];
  basePath: string;
};

// The exercises card beside the video. Finished exercises get a green tick and the best score.
export function ExerciseList({ basePath, exercises }: Props) {
  const progress = useProgress();

  const doneCount = exercises.filter((exercise) => progress[exercise.id]).length;
  const allDone = doneCount === exercises.length;

  if (exercises.length === 0) {
    return (
      <div className="p-5">
        <h2 className="font-heading text-2xl font-bold">Exercises</h2>
        <p className="text-slate-600">They are coming soon.</p>
      </div>
    );
  }

  return (
    <>
      <div className="p-5">
        <h2 className="font-heading text-2xl font-bold">Exercises</h2>
        <p role="status" className={allDone ? "font-bold text-green-800" : "text-slate-600"}>
          {allDone ? "All done. Well done!" : `${doneCount} of ${exercises.length} done`}
        </p>

        {/* One piece for each exercise. It fills with green as the student finishes them. */}
        <div aria-hidden="true" className="mt-3 flex gap-1">
          {exercises.map((exercise, i) => (
            <span
              key={exercise.id}
              className={`h-1.5 flex-1 rounded-full ${i < doneCount ? "bg-green-700" : "bg-slate-200"}`}
            />
          ))}
        </div>
      </div>

      <ol className="border-t border-slate-200">
        {exercises.map((exercise, i) => {
          const result = progress[exercise.id]; // undefined until the student finishes it

          return (
            <li key={exercise.id} className="border-b border-slate-200 last:border-b-0">
              <Link
                href={`${basePath}/exercises/${exercise.id}`}
                className="flex min-h-16 items-center gap-4 px-5 py-3 hover:bg-mist"
              >
                {result ? <DoneTick /> : <NumberCircle value={i + 1} />}
                <span className="flex-1">
                  <span className="block font-bold">{exercise.title}</span>
                  <span className="block text-slate-600">
                    {result
                      ? `Best score: ${result.marks} / ${result.total}`
                      : `${exercise.questionCount} questions, ${exercise.questionCount * exercise.marksEach} marks`}
                  </span>
                </span>
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="size-5 fill-none stroke-slate-500 stroke-2"
                >
                  <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </li>
          );
        })}
      </ol>

      {doneCount > 0 && (
        <div className="border-t border-slate-200 px-5 py-1">
          <button
            type="button"
            onClick={() => clearResults(exercises.map((exercise) => exercise.id))}
            className="min-h-11 text-brand underline"
          >
            Clear my ticks
          </button>
        </div>
      )}
    </>
  );
}

function NumberCircle({ value }: { value: number }) {
  return (
    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-mist font-bold text-brand">
      {value}
    </span>
  );
}

function DoneTick() {
  return (
    <svg
      viewBox="0 0 36 36"
      role="img"
      aria-label="Done" // screen readers can't see green, so they read this word
      className="size-9 shrink-0"
    >
      <circle cx="18" cy="18" r="18" className="fill-green-700" />
      <path
        d="M11 18.5l5 5 9.5-10.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="fill-none stroke-white stroke-3"
      />
    </svg>
  );
}