"use client";

import { useState } from "react";
import type { FillBlankQuestion } from "@/exercises/content";
import { ResultIcon } from "./result-icon";
import { ScorePanel } from "./score-panel";

type Props = {
  questions: FillBlankQuestion[];
  words: string[]; // the word box: all the answers, in random order
  marksEach: number;
  backTo: string;
};

// A word box at the top, and blanks inside the sentences.
// The student marks a blank, then chooses a word for it.
export function FillBlanks({ questions, words, marksEach, backTo }: Props) {
  // One place for each blank. It holds the word's POSITION in the word box, or null when empty.
  // Example: [2, null, 0] means blank 1 has words[2], blank 2 is empty, blank 3 has words[0].
  // We save the position and not the word, because the same word can be in the box twice.
  const [filled, setFilled] = useState<(number | null)[]>(questions.map(() => null));
  const [active, setActive] = useState(0); // the marked blank, where the next word will go
  const [checked, setChecked] = useState(false);
  const [warning, setWarning] = useState("");

  // The word inside a blank, or null when the blank is empty.
  function wordIn(blank: number) {
    const position = filled[blank];
    return position === null ? null : words[position];
  }

  function chooseWord(position: number) {
    const next = filled.map((old, i) => (i === active ? position : old));
    setFilled(next);
    setWarning("");

    // Mark the next empty blank, so the student can keep choosing words.
    const nextEmpty = next.indexOf(null); // indexOf gives -1 when nothing is found
    if (nextEmpty !== -1) setActive(nextEmpty);
  }

  function pressBlank(blank: number) {
    setActive(blank);
    // Empty the blank. Its word becomes free in the word box again.
    setFilled(filled.map((old, i) => (i === blank ? null : old)));
  }

  function check() {
    const missing = questions.map((_, i) => i + 1).filter((number) => filled[number - 1] === null);

    if (missing.length > 0) {
      setWarning(`Still to fill: ${missing.join(", ")}`);
      return;
    }
    setChecked(true);
  }

  function tryAgain() {
    setFilled(questions.map(() => null));
    setActive(0);
    setChecked(false);
  }

  return (
    <section>
      {checked ? (
        <ScorePanel
          correct={questions.filter((q, i) => q.answer === wordIn(i)).length}
          total={questions.length}
          marksEach={marksEach}
          backTo={backTo}
          onTryAgain={tryAgain}
        />
      ) : (
        <>
          <p className="text-lg">
            Choose a word for the marked blank. Press a filled blank to empty it.
          </p>
          <ul
            aria-label="Word box"
            // sticky keeps the word box on the screen while the student scrolls down.
            // max-h and overflow: with many words on a phone, the box scrolls inside itself,
            // so it never covers the sentences.
            className="sticky top-0 z-10 mt-6 flex max-h-[35vh] flex-wrap gap-2 overflow-y-auto rounded-lg border-2 border-navy bg-white p-3"
          >
            {words.map((word, position) => (
              <li key={position}>
                <button
                  type="button"
                  disabled={filled.includes(position)} // already used in a sentence
                  onClick={() => chooseWord(position)}
                  className="min-h-11 rounded-md bg-mist px-3 text-base font-bold text-brand hover:bg-slate-200 disabled:bg-white disabled:text-slate-500 disabled:line-through sm:text-lg"
                >
                  {word}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}

      <ol className="mt-6 space-y-2">
        {questions.map((q, i) => {
          const [before, after] = q.sentence.split("___"); // the text on each side of the blank
          const word = wordIn(i);
          const isCorrect = word === q.answer;
          const isActive = !checked && active === i;

          return (
            // The tall line height leaves room for the blank inside the text.
            <li key={i} className="flex gap-4 text-xl leading-[3.25rem]">
              <span className="w-5 shrink-0 font-bold text-brand">{i + 1}</span>

              <div className="flex-1">
                <p>
                  {before}
                  {/* The blank is a button, so it works by touch and by keyboard. */}
                  <button
                    type="button"
                    disabled={checked}
                    aria-label={`Blank ${i + 1}: ${word ?? "empty"}`}
                    aria-current={isActive ? "true" : undefined}
                    onClick={() => pressBlank(i)}
                    className={`mx-1 inline-block min-h-11 min-w-28 rounded-t-md border-b-4 px-3 align-middle font-bold leading-normal ${blankStyle(checked, isCorrect, isActive)}`}
                  >
                    {/* ?? means: use the word, or if it is null, use an empty space. */}
                    {word ?? "\u00a0"}
                  </button>
                  {after}
                </p>
                {checked && !isCorrect && (
                  <p className="text-lg leading-normal">
                    The answer is <strong>{q.answer}</strong>.
                  </p>
                )}
              </div>

              {checked && (
                <span className="mt-3.5">
                  <ResultIcon correct={isCorrect} />
                </span>
              )}
            </li>
          );
        })}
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

function blankStyle(checked: boolean, isCorrect: boolean, isActive: boolean) {
  if (checked && isCorrect) return "border-green-700 bg-green-50";
  if (checked) return "border-orange-700 bg-orange-50";
  if (isActive) return "border-brand bg-mist"; // the next word goes here
  return "border-slate-400";
}