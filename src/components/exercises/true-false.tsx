"use client";

import { useState } from "react";
import type { TrueFalseQuestion } from "@/exercises/content";
import { ResultIcon } from "./result-icon";
import { ScorePanel } from "./score-panel";

type Props = { questions: TrueFalseQuestion[]; marksEach: number; backTo: string };

// All statements are on one sheet, like an exam paper.
// The student can change any answer until they press "Check my answers".
export function TrueFalse({ questions, marksEach, backTo }: Props) {
  // The key is the statement's place in the list, the value is the student's answer.
  // Example: { 0: true, 2: false } means statement 1 is True and statement 3 is False.
  // We use an object here, not a list, because statements can be answered in any order.
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const [checked, setChecked] = useState(false); // false while answering, true after checking
  const [warning, setWarning] = useState("");

  function choose(i: number, value: boolean) {
    setAnswers({ ...answers, [i]: value }); // keep the other answers, change only this one
    setWarning("");
  }

  function check() {
    // The numbers of the statements without an answer, as the student sees them (1, 2, 3...).
    const missing = questions.map((_, i) => i + 1).filter((number) => !(number - 1 in answers));

    if (missing.length > 0) {
      setWarning(`Still to answer: ${missing.join(", ")}`);
      return; // stop here, so nothing is marked yet
    }
    setChecked(true);
  }

  function tryAgain() {
    setAnswers({});
    setChecked(false);
  }

  return (
    <section>
      {/* Before checking: the instruction. After checking: the score, in the same place. */}
      {checked ? (
        <ScorePanel
          correct={questions.filter((q, i) => q.isTrue === answers[i]).length}
          total={questions.length}
          marksEach={marksEach}
          backTo={backTo}
          onTryAgain={tryAgain}
        />
      ) : (
        <p className="text-lg">Read each statement and choose True or False.</p>
      )}

      <ol className="mt-6 border-t-2 border-navy">
        {questions.map((q, i) => (
          <li
            key={i}
            // flex-wrap: on a phone, the buttons move below the statement.
            className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-slate-300 py-4"
          >
            {/* items-baseline puts the number and the first line of text on the same line. */}
            <div className="flex min-w-60 flex-1 items-baseline gap-4 text-lg">
              <span className="w-5 shrink-0 font-bold text-brand">{i + 1}</span>
              <p id={`statement-${i}`}>{q.statement}</p>
            </div>

            {/* aria-labelledby tells a screen reader which statement these buttons belong to. */}
            <div role="group" aria-labelledby={`statement-${i}`} className="flex items-center gap-2">
              {/* The same button twice: once for true, once for false. */}
              {[true, false].map((value) => {
                const isChosen = answers[i] === value;
                return (
                  <button
                    key={String(value)}
                    type="button"
                    aria-pressed={isChosen}
                    disabled={checked}
                    onClick={() => choose(i, value)}
                    className={`min-h-11 w-20 rounded-lg border-2 font-bold ${buttonStyle(isChosen, checked)}`}
                  >
                    {value ? "True" : "False"}
                  </button>
                );
              })}
              {/* This space is always kept, so the row doesn't move when the mark appears. */}
              <span className="w-6">
                {checked && <ResultIcon correct={answers[i] === q.isTrue} />}
              </span>
            </div>
          </li>
        ))}
      </ol>

      {!checked && (
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={check}
            className="min-h-12 rounded-lg bg-brand px-6 font-bold text-white"
          >
            Check my answers
          </button>
          <p role="status" className="font-bold">
            {warning}
          </p>
        </div>
      )}
    </section>
  );
}

function buttonStyle(isChosen: boolean, checked: boolean) {
  if (isChosen) return "border-navy bg-navy text-white";
  if (checked) return "border-slate-200 text-slate-600"; // locked, not chosen
  return "border-slate-300 hover:border-navy"; // can still be chosen
}