// Right and wrong are shown by shape as well as colour, for people who can't tell the colours apart.
export function ResultIcon({ correct }: { correct: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      role="img"
      aria-label={correct ? "Correct" : "Wrong"}
      className={`size-6 shrink-0 fill-none stroke-3 ${correct ? "stroke-green-700" : "stroke-orange-700"}`}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={correct ? "M5 13l5 5L19 7" : "M6 6l12 12M18 6L6 18"} />
    </svg>
  );
}