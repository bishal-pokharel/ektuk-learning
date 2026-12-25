"use client";

import { useEffect, useRef, useState } from "react";
import type { WordQuestion } from "@/exercises/content";
import { FlipCard } from "./flip-card";
import { ResultIcon } from "./result-icon";
import { ScorePanel } from "./score-panel";

// "&" joins two types: a word and its meaning, plus the choices shown in the test.
export type Word = WordQuestion & { choices: string[] };

type Props = { words: Word[]; marksEach: number; backTo: string };

// Three screens: learn the words, test yourself, see the result.
export function WordMeaning({ words, marksEach, backTo }: Props) {
  const [step, setStep] = useState<"learn" | "test">("learn");
  const [turned, setTurned] = useState<number[]>([]); // cards showing their meaning, e.g. [0, 2]
  const [answers, setAnswers] = useState<string[]>([]); // the test answers so far
  const [current, setCurrent] = useState(0); // the test card on the screen

  const cardLabel = useRef<HTMLParagraphElement>(null);

  // On a phone the choices are below the card, so each new card must be brought back into view.
  useEffect(() => {
    if (step === "test") cardLabel.current?.focus();
  }, [step, current]);

  function turnCard(i: number) {
    // Already turned: take it out of the list. Not turned: add it.
    setTurned(turned.includes(i) ? turned.filter((n) => n !== i) : [...turned, i]);
  }

  function tryAgain() {
    setStep("learn"); // back to the cards, so the student can learn the missed words first
    setTurned([]);
    setAnswers([]);
    setCurrent(0);
  }

  // ---------- Screen 1: learn ----------
  if (step === "learn") {
    return (
      <section>
        <p className="text-lg">Turn each card to learn its meaning. Then test yourself.</p>

        <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {words.map((item, i) => {
            const isTurned = turned.includes(i);
            return (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => turnCard(i)}
                  // Screen readers can't see the card turn, so the label tells them.
                  aria-label={
                    isTurned ? `${item.word}: ${item.meaning}` : `${item.word}. Turn the card`
                  }
                  className="block w-full rounded-xl"
                >
                  <FlipCard front={item.word} back={item.meaning} turned={isTurned} />
                </button>
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          onClick={() => setStep("test")}
          className="mt-8 min-h-12 rounded-lg bg-brand px-6 font-bold text-white"
        >
          Test myself
        </button>
      </section>
    );
  }

  // ---------- Screen 3: the result ----------
  if (current === words.length) {
    return (
      <>
        <ScorePanel
          correct={words.filter((item, i) => item.meaning === answers[i]).length}
          total={words.length}
          marksEach={marksEach}
          backTo={backTo}
          onTryAgain={tryAgain}
        />

        <h2 className="mt-8 font-heading text-2xl font-bold">Your words</h2>
        <ul className="mt-2 divide-y divide-slate-200">
          {words.map((item, i) => {
            const isCorrect = item.meaning === answers[i];
            return (
              <li key={i} className="flex gap-3 py-4 text-lg">
                <ResultIcon correct={isCorrect} />
                <div>
                  <p>
                    {item.word} = <strong>{item.meaning}</strong>
                  </p>
                  {!isCorrect && <p className="text-slate-600">You chose: {answers[i]}</p>}
                </div>
              </li>
            );
          })}
        </ul>
      </>
    );
  }

  // ---------- Screen 2: the test ----------
  const item = words[current];
  const chosen = answers[current]; // undefined until the student chooses
  const answered = chosen !== undefined;
  const isLast = current === words.length - 1;

  return (
    <section className="grid items-center gap-8 sm:grid-cols-2">
      <div>
        <p
          ref={cardLabel}
          tabIndex={-1}
          className="mb-3 scroll-mt-4 font-medium text-slate-600 outline-none"
        >
          Card {current + 1} of {words.length}
        </p>
        {/* key={current} makes a brand-new card each time. Without it, the old card would
            turn back slowly and show the next answer for a moment. */}
        <FlipCard key={current} front={item.word} back={item.meaning} turned={answered} large />
      </div>

      <div>
        <h2 className="text-xl font-bold">What does it mean?</h2>

        <ul className="mt-4 flex flex-wrap gap-3">
          {item.choices.map((choice) => (
            <li key={choice}>
              <button
                type="button"
                disabled={answered}
                onClick={() => setAnswers([...answers, choice])}
                className={`min-h-12 rounded-3xl border-2 px-5 py-2 text-left text-lg ${choiceStyle(choice, chosen, item.meaning)}`}
              >
                {choice}
              </button>
            </li>
          ))}
        </ul>

        {/* min-h keeps this space ready, so the page doesn't jump when the message appears. */}
        <div className="mt-6 min-h-24">
          {/* The card now hides the word, so the message shows the word and meaning together. */}
          <p role="status" className="text-lg font-bold">
            {answered &&
              `${chosen === item.meaning ? "Correct!" : "Not quite."} ${item.word} means ${item.meaning}.`}
          </p>
          {answered && (
            <button
              type="button"
              autoFocus
              onClick={() => setCurrent(current + 1)}
              className="mt-3 min-h-12 rounded-lg bg-brand px-6 font-bold text-white"
            >
              {isLast ? "See my score" : "Next card"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function choiceStyle(choice: string, chosen: string | undefined, meaning: string) {
  if (chosen === undefined) return "border-navy hover:bg-mist"; // before answering
  if (choice === meaning) return "border-green-700 bg-green-50 font-bold"; // the right one
  if (choice === chosen) return "border-orange-700 bg-orange-50 line-through"; // a wrong choice
  return "border-slate-200 text-slate-600"; // the others
}