// "Published" or "Draft". The word is always there, so nobody must guess from the colour.
export function ChapterStatus({ status }: { status: "draft" | "published" }) {
  const isLive = status === "published";
  return (
    <span
      className={`inline-block shrink-0 rounded-full px-3 py-0.5 font-medium ${
        isLive ? "bg-green-100 text-green-900" : "bg-slate-200 text-slate-800"
      }`}
    >
      {isLive ? "Published" : "Draft"}
    </span>
  );
}