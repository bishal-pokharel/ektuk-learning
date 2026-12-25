"use client";

import { useEffect, useRef, useState } from "react";
import type { QuizQuestion } from "@/exercises/content";
import { ResultIcon } from "./result-icon";
import { ScorePanel } from "./score-panel";

type Props = { questions: QuizQuestion[]; marksEach: number; backTo: string };

export function Quiz({ questions, marksEach, backTo }: Props) {
  // The quiz remembers only two things. Everything else is worked out from them.
  const [answers, setAnswers] = useState<string[]>([]); // e.g. ["Heavy snow", "Six days"]
  const [current, setCurrent] = useState(0); // 0 is the first question

  const heading = useRef<HTMLHeadingElement>(null);

  // When a new question appears, move the keyboard focus to it.
  // [current] means: run this each time current changes.
  useEffect(() => {
    if (current > 0) heading.current?.focus();
  }, [current]);

  function tryAgain() {
    setAnswers([]);
    setCurrent(0);
  }

  // ---------- Screen 2: the result ----------
  // With 3 questions, current goes 0, 1, 2. At 3 there are none left.
  if (current === questions.length) {
    const correct = questions.filter((q, i) => q.answer === answers[i]).length;

    return (
      <>
        <ScorePanel
          correct={correct}
          total={questions.length}
          marksEach={marksEach}
          backTo={backTo}
          onTryAgain={tryAgain}
        />

        <h2 className="mt-8 font-heading text-2xl font-bold">Your answers</h2>
        <ol className="mt-2 divide-y divide-slate-200">
          {questions.map((q, i) => {
            const isCorrect = q.answer === answers[i];
            return (
              <li key={i} className="flex gap-3 py-4 text-lg">
                <ResultIcon correct={isCorrect} />
                <div>
                  <p>{q.question}</p>
                  <p className="font-bold">{q.answer}</p>
                  {!isCorrect && <p className="text-slate-600">You chose: {answers[i]}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      </>
    );
  }

  // ---------- Screen 1: one question ----------
  const question = questions[current];
  const chosen = answers[current]; // undefined until the student clicks
  const answered = chosen !== undefined;
  const isLast = current === questions.length - 1;

  return (
    <section>
      <p className="font-medium text-slate-600">
        Question {current + 1} of {questions.length}
      </p>

      {/* The progress bar: one piece for each question. */}
      <div aria-hidden="true" className="mt-2 flex gap-1">
        {questions.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 flex-1 rounded-full ${i <= current ? "bg-brand" : "bg-slate-200"}`}
          />
        ))}
      </div>

      <h2
        ref={heading}
        tabIndex={-1}
        className="mt-8 text-2xl font-bold leading-snug outline-none sm:text-3xl"
      >
        {question.question}
      </h2>

      <ol className="mt-6 space-y-3">
        {question.options.map((option, i) => {
          const isAnswer = answered && option === question.answer;
          const isMistake = answered && option === chosen && !isAnswer;

          return (
            <li key={option}>
              <button
                type="button"
                disabled={answered} // the first click counts, so no changing afterwards
                onClick={() => setAnswers([...answers, option])}
                className={`flex min-h-16 w-full items-center gap-4 rounded-lg border-2 px-4 py-3 text-left text-lg ${optionStyle(answered, isAnswer, isMistake)}`}
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-mist font-bold text-brand">
                  {"ABCD"[i]}
                </span>
                <span className="flex-1">{option}</span>
                {(isAnswer || isMistake) && <ResultIcon correct={isAnswer} />}
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-6 flex min-h-14 flex-wrap items-center justify-between gap-3">
        {/* role="status" makes screen readers read the message when it changes. */}
        <p role="status" className="text-lg font-bold">
          {answered &&
            (chosen === question.answer ? "Correct!" : `The answer is ${question.answer}.`)}
        </p>
        {answered && (
          <button
            type="button"
            autoFocus // so pressing Enter continues straight away
            onClick={() => setCurrent(current + 1)}
            className="min-h-12 rounded-lg bg-brand px-6 font-bold text-white"
          >
            {isLast ? "See my score" : "Next question"}
          </button>
        )}
      </div>
    </section>
  );
}

function optionStyle(answered: boolean, isAnswer: boolean, isMistake: boolean) {
  if (isAnswer) return "border-green-700 bg-green-50";
  if (isMistake) return "border-orange-700 bg-orange-50";
  if (answered) return "border-slate-200 text-slate-600"; // the options not chosen
  return "border-slate-300 hover:border-brand"; // before answering
}