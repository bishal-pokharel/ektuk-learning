// The drawings on the player's buttons. Each one is a path inside a 24 by 24 square.
const paths = {
  play: "M7 4v16l13-8z",
  pause: "M6 4h4v16H6zM14 4h4v16h-4z",
  sound: "M3 9v6h4l5 5V4L7 9zM15 8.5a4.5 4.5 0 0 1 0 7v-2.2a2.5 2.5 0 0 0 0-2.6zM15 4.2a8.5 8.5 0 0 1 0 15.6v-2.2a6.5 6.5 0 0 0 0-11.2z",
  muted: "M3 9v6h4l5 5V4L7 9zM15.4 8 14 9.4l2.6 2.6-2.6 2.6 1.4 1.4 2.6-2.6 2.6 2.6 1.4-1.4-2.6-2.6L22 9.4 20.6 8 18 10.6z",
  back: "M12 5V1L6 6l6 5V7a6 6 0 1 1-6 6H4a8 8 0 1 0 8-8z",
  fullscreen: "M4 4h6v2H6v4H4zM14 4h6v6h-2V6h-4zM4 14h2v4h4v2H4zM18 14h2v6h-6v-2h4z",
  exitFullscreen: "M8 4h2v6H4V8h4zM14 4h2v4h4v2h-6zM4 14h6v6H8v-4H4zM14 14h6v2h-4v4h-2z",
};

export type IconName = keyof typeof paths; // "play" | "pause" | ...

export function Icon({ name, className = "size-6" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`fill-current ${className}`}>
      <path d={paths[name]} />
    </svg>
  );
}