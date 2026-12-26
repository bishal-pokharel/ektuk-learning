"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { saveResult } from "@/exercises/progress";

type Props = {
  correct: number; // how many answers were right
  total: number; // how many questions there were
  marksEach: number; // marks for one question, set by the teacher
  backTo: string; // the address of the story page
  onTryAgain: () => void; // a function: the exercise decides how to restart itself
};

// Every exercise ends with this panel, so students always know where to look.
export function ScorePanel({ correct, total, marksEach, backTo, onTryAgain }: Props) {
  // The exercise's id is already in the address: /stories/[id]/exercises/[exerciseId]
  const { exerciseId } = useParams<{ exerciseId: string }>();
  const marks = correct * marksEach;
  const totalMarks = total * marksEach;

  // useRef gives us the real <section> on the page.
  const panel = useRef<HTMLElement>(null);

  // useEffect with [] runs once, after the panel appears.
  // focus() moves the page to the score, and screen readers read it out.
  useEffect(() => panel.current?.focus(), []);

  // Seeing the score means the exercise is finished, so we save it here.
  // All the exercises use this panel, so every template gets its tick from this one place.
  useEffect(() => {
    saveResult(exerciseId, { marks, total: totalMarks });
  }, [exerciseId, marks, totalMarks]);

  return (
    <section
      ref={panel}
      tabIndex={-1} // lets our code focus it, without adding a stop for the Tab key
      aria-label="Your score"
      className="flex flex-wrap items-center justify-between gap-6 rounded-lg bg-navy p-6 text-white outline-none"
    >
      <div>
        <p className="font-heading text-5xl font-bold">
          {marks} / {totalMarks}
        </p>
        <p className="mt-1 text-lg">{message(correct / total)}</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onTryAgain}
          className="min-h-12 rounded-lg bg-white px-5 font-bold text-navy"
        >
          Try again
        </button>
        <Link
          href={backTo}
          className="flex min-h-12 items-center rounded-lg border border-white px-5 font-bold"
        >
          Back to Excercise
        </Link>
      </div>
    </section>
  );
}

// share is between 0 and 1: 0.5 means half the answers were right.
function message(share: number) {
  if (share === 1) return "Full marks. Well done!";
  if (share >= 0.8) return "Excellent work.";
  if (share >= 0.5) return "Good. One more try can raise it.";
  return "Read the answers, then try again.";
}