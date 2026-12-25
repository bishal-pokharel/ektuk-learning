import { quizQuestion, trueFalseQuestion, fillBlankQuestion, wordQuestion } from "@/exercises/content";
import { shuffle } from "@/exercises/shuffle";
import { Quiz } from "./quiz";
import { WordMeaning } from "./word-meaning";
import { TrueFalse } from "./true-false";
import { FillBlanks } from "./fill-blanks";

type Props = {
  template: string;
  contents: unknown[]; // "unknown" means we don't trust it until it is checked
  marksEach: number;
  backTo: string;
};

// No "use client" here, so this runs on the server.
// It checks the saved questions, then picks the screen for the template.
export function ExercisePlayer({ template, contents, marksEach, backTo }: Props) {
  switch (template) {
    case "quiz": {
      const questions = contents
        .map((content) => quizQuestion.parse(content)) // stops here if the shape is wrong
        .map((q) => ({ ...q, options: shuffle(q.options) })); // same question, new option order
      return <Quiz questions={questions} marksEach={marksEach} backTo={backTo} />;
    }

    case "word_meaning": {
      const items = contents.map((content) => wordQuestion.parse(content));

      // The wrong choices come from the other words, so the teacher never writes them.
      // The Set removes repeats, in case two words have the same meaning.
      const allMeanings = [...new Set(items.map((item) => item.meaning))];

      const words = items.map((item) => {
        const others = allMeanings.filter((meaning) => meaning !== item.meaning);
        const wrong = shuffle(others).slice(0, 3); // up to 3 wrong choices
        return { ...item, choices: shuffle([item.meaning, ...wrong]) };
      });
      return <WordMeaning words={words} marksEach={marksEach} backTo={backTo} />;
    }

    case "true_false": {
      const questions = contents.map((content) => trueFalseQuestion.parse(content));
      return <TrueFalse questions={questions} marksEach={marksEach} backTo={backTo} />;
    }
    case "fill_blank": {
      const questions = contents.map((content) => fillBlankQuestion.parse(content));
      const words = shuffle(questions.map((q) => q.answer)); // the answers become the word box
      return (
        <FillBlanks questions={questions} words={words} marksEach={marksEach} backTo={backTo} />
      );
    }
    
    default:
      return <p>This exercise is coming soon.</p>;
  }
}