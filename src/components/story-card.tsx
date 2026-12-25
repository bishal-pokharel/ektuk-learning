import Image from "next/image";
import Link from "next/link";

type Props = {
  story: {
    id: string;
    title: string;
    description: string | null;
    theme: string | null;
    coverPath: string | null;
    exerciseCount: number;
  };
};

// One story in a list. Used on the home page and under "More stories".
export function StoryCard({ story }: Props) {
  return (
    // "group" lets the title change colour when any part of the card is hovered.
    <article className="group relative flex flex-col">
      <Cover path={story.coverPath} />
      <p className="mt-3 text-slate-600">
        {story.theme}
        {story.exerciseCount > 0 && `, ${story.exerciseCount} exercises`}
      </p>
      <h3 className="mt-0.5 text-xl font-bold leading-snug group-hover:text-brand">
        {/* The ::after layer covers the whole card, so a click anywhere opens the story,
            but a screen reader reads only the title as the link. */}
        <Link href={`/stories/${story.id}`} className="after:absolute after:inset-0">
          {story.title}
        </Link>
      </h3>
      {story.description && <p className="mt-1 line-clamp-2">{story.description}</p>}
    </article>
  );
}

type CoverProps = { path: string | null; priority?: boolean; rounded?: boolean };

// The story picture in a 16:9 frame. Shows a plain colour if there is no picture yet.
export function Cover({ path, priority = false, rounded = true }: CoverProps) {
  return (
    <div className={`relative aspect-video overflow-hidden bg-mist ${rounded ? "rounded-lg" : ""}`}>
      {path && (
        <Image
          src={path}
          alt="" // decoration only: the title next to it already says what it is
          fill // fills the frame around it
          sizes="(min-width: 1024px) 640px, 100vw" // tells the browser how big a file it needs
          preload={priority} // load early: only for the big picture at the top
          className="object-cover"
        />
      )}
    </div>
  );
}