"use client";

import { moveToTrash, restoreChapter } from "@/chapters/actions";

type Props = { id: string; title: string };

export function TrashButton({ id, title }: Props) {
  return (
    <form
      action={() => moveToTrash(id)}
      onSubmit={(event) => {
        const sure = window.confirm(
          `Move "${title}" to the trash? Students can't open it any more. You can bring it back later.`,
        );
        if (!sure) event.preventDefault();
      }}
    >
      <button type="submit" className="min-h-11 text-red-800 underline">
        Move to trash
      </button>
    </form>
  );
}

export function RestoreButton({ id, title }: Props) {
  return (
    <form action={() => restoreChapter(id)}>
      <button
        type="submit"
        aria-label={`Bring back ${title}`}
        className="min-h-11 text-brand underline"
      >
        Bring back
      </button>
    </form>
  );
}