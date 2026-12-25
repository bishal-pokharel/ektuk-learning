import Link from "next/link";

// The tuki lamp and the name. dark is for navy backgrounds, like the footer.
export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link
      href="/"
      className={`inline-flex min-h-11 items-center gap-2 font-heading text-2xl font-bold ${dark ? "text-white" : "text-navy"}`}
    >
      <svg viewBox="0 0 36 44" aria-hidden="true" className="h-8 w-7">
        <path d="M18 2c6 7 8 11 8 15a8 8 0 0 1-16 0c0-4 2-8 8-15z" className="fill-lamp" />
        <path d="M14 25h8v5h-8z" className="fill-slate-400" />
        <path d="M6 30h24l-3 11H9z" className={dark ? "fill-white" : "fill-navy"} />
      </svg>
      EkTuk
    </Link>
  );
}