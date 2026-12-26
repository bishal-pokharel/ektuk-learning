import Image from "next/image";
import Link from "next/link";

type Props = {
  story: {
    id: string;
    title: string;
    description: string | null;
    theme?: string | null; // EkTuk Stories
    subject?: string | null; // school lessons
    coverPath: string | null;
    exerciseCount: number;
  };
  // A school lesson uses the same card, with its own address and small text.
  href?: string;
  label?: string | null;
};

// One story or lesson in a list.
export function StoryCard({ story, href = `/stories/${story.id}`, label = story.theme }: Props) {
  const exerciseWord = story.exerciseCount === 1 ? "exercise" : "exercises";

  return (
    // "group" lets the title change colour when any part of the card is hovered.
    <article className="group relative flex flex-col">
      <Cover path={story.coverPath} text={story.subject ?? story.theme} />
      <p className="mt-3 text-slate-600">
        {label}
        {story.exerciseCount > 0 && `, ${story.exerciseCount} ${exerciseWord}`}
      </p>
      <h3 className="mt-0.5 text-xl font-bold leading-snug group-hover:text-brand">
        {/* The ::after layer covers the whole card, so a click anywhere opens the story,
            but a screen reader reads only the title as the link. */}
        <Link href={href} className="after:absolute after:inset-0">
          {story.title}
        </Link>
      </h3>
      {story.description && <p className="mt-1 line-clamp-2">{story.description}</p>}
    </article>
  );
}

type CoverProps = {
  path: string | null;
  text?: string | null; // shown when there is no picture, e.g. "Science"
  priority?: boolean;
  rounded?: boolean;
};

// The picture in a 16:9 frame. Many teachers won't add one, so then it shows the subject.
export function Cover({ path, text, priority = false, rounded = true }: CoverProps) {
  return (
    <div className={`relative aspect-video overflow-hidden bg-mist ${rounded ? "rounded-lg" : ""}`}>
      {!path && text && (
        // aria-hidden: the subject is already written under the picture.
        <p
          aria-hidden="true"
          className="flex h-full items-center justify-center border-b-8 border-lamp px-4 text-center font-heading text-3xl font-bold text-navy"
        >
          {text}
        </p>
      )}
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