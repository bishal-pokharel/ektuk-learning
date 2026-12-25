"use client";

import Link from "next/link";
import { useState } from "react";
import type { Round } from "@/exercises/rounds";

type Props = { rounds: Round[]; hint: string; marksEach: number; backTo: string };

export function ChoicePlayer({ rounds, hint, marksEach, backTo }: Props) {
  const [answers, setAnswers] = useState<string[]>([]); // one for each question answered
  const [current, setCurrent] = useState(0); // the question on the screen

  const correct = answers.filter((answer, i) => answer === rounds[i].answer).length;
  const score = correct * marksEach;

  if (current >= rounds.length) {
    const mistakes = rounds.filter((round, i) => answers[i] !== round.answer);

    function tryAgain() {
      setAnswers([]);
      setCurrent(0);
    }

    return (
      <section>
        <p>Your score</p>
        <p className="font-heading text-6xl font-bold">
          {score} / {rounds.length * marksEach}
        </p>
        <p className="mt-2 text-xl font-bold">{message(correct / rounds.length)}</p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={tryAgain}
            className="min-h-12 rounded-lg bg-brand px-6 font-bold text-white"
          >
            Try again
          </button>
          <Link
            href={backTo}
            className="flex min-h-12 items-center rounded-lg border border-navy px-6 font-bold"
          >
            Back to story
          </Link>
        </div>

        {mistakes.length > 0 && (
          <>
            <h2 className="mt-10 font-heading text-2xl font-bold">Look at these again</h2>
            <ul className="mt-2 divide-y divide-slate-200">
              {mistakes.map((round) => (
                <li key={round.prompt} className="py-3 text-lg">
                  <p>{round.prompt}</p>
                  <p className="font-bold text-green-800">{round.answer}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    );
  }

  const round = rounds[current];
  const chosen = answers[current]; // undefined until the student answers
  const isLast = current === rounds.length - 1;

  return (
    <section>
      <div className="flex justify-between font-bold">
        <p>
          Question {current + 1} of {rounds.length}
        </p>
        <p>Score {score}</p>
      </div>

      <p className="mt-6 text-2xl font-bold leading-snug sm:text-3xl">{round.prompt}</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {round.choices.map((choice) => (
          <button
            key={choice}
            type="button"
            disabled={chosen !== undefined}
            onClick={() => setAnswers([...answers, choice])}
            className={`min-h-14 rounded-lg border-2 px-4 text-left text-lg ${choiceColour(choice, chosen, round.answer)}`}
          >
            {choice}
          </button>
        ))}
      </div>

      <div className="mt-6 flex min-h-14 flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-lg font-bold">
          {chosen === undefined
            ? hint
            : chosen === round.answer
              ? "Correct!"
              : `The answer is: ${round.answer}`}
        </p>
        {chosen !== undefined && (
          <button
            type="button"
            onClick={() => setCurrent(current + 1)}
            className="min-h-12 rounded-lg bg-brand px-6 font-bold text-white"
          >
            {isLast ? "See my score" : "Next"}
          </button>
        )}
      </div>
    </section>
  );
}

function choiceColour(choice: string, chosen: string | undefined, answer: string) {
  if (chosen === undefined) return "border-slate-300 hover:border-brand";
  if (choice === answer) return "border-green-700 bg-green-50";
  if (choice === chosen) return "border-orange-700 bg-orange-50";
  return "border-slate-200 text-slate-600";
}

function message(share: number) {
  if (share === 1) return "Full marks!";
  if (share >= 0.8) return "Excellent work";
  if (share >= 0.5) return "Good. One more try can raise it";
  return "Keep practising";
}