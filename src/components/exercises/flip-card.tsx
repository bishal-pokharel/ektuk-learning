type Props = {
  front: string; // the word
  back: string; // the meaning
  turned: boolean; // false shows the front, true shows the back
  large?: boolean; // the big card used in the test
};

// A card with two sides. It keeps no state: whoever uses it decides when it turns.
export function FlipCard({ front, back, turned, large = false }: Props) {
  // Styles both sides share.
  // [grid-area:1/1] puts both sides in the same place, one on top of the other.
  // backface-hidden hides a side when it faces away from us, like a real card.
  // wrap-anywhere lets a very long word break instead of leaving the card.
  const side = `flex items-center justify-center rounded-xl p-4 text-center font-bold wrap-anywhere backface-hidden [grid-area:1/1] ${
    large ? "min-h-56" : "min-h-32"
  }`;

  return (
    // perspective gives depth, so the turn looks 3D and not flat.
    <span className="block perspective-distant">
      <span
        // This is the part that turns: half a circle around its middle.
        // motion-reduce: no movement for people who have "Reduce motion" on.
        className={`grid grid-cols-1 transition-transform duration-500 transform-3d motion-reduce:transition-none ${
          turned ? "rotate-y-180" : ""
        }`}
      >
        <span
          aria-hidden={turned} // screen readers read only the side we can see
          className={`${side} bg-navy text-white ${large ? "text-3xl sm:text-4xl" : "text-lg sm:text-2xl"}`}
        >
          {front}
        </span>
        <span
          aria-hidden={!turned}
          // The back starts already turned, so it reads the right way round after the flip.
          className={`${side} rotate-y-180 border-2 border-navy bg-white ${large ? "text-2xl" : "text-base sm:text-lg"}`}
        >
          {back}
        </span>
      </span>
    </span>
  );
}