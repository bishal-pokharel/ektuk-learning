import Link from "next/link";

type Props = { label: string; href: string; isCurrent: boolean };

// A choice above a list, like a theme, a grade or a subject.
export function FilterLink({ label, href, isCurrent }: Props) {
  return (
    <Link
      href={href}
      aria-current={isCurrent ? "true" : undefined}
      className={`flex min-h-11 items-center rounded-lg border px-4 font-medium ${
        isCurrent ? "border-navy bg-navy text-white" : "border-slate-300 hover:border-navy"
      }`}
    >
      {label}
    </Link>
  );
}