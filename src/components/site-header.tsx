import Link from "next/link";
import { Logo } from "./logo";

const links = [
  { href: "/#stories", label: "Stories" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#schools", label: "For schools" },
  { href: "/login", label: "Log in" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-6 py-3">
        <Logo />
        <nav aria-label="Main menu" className="-mx-3 flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex min-h-11 items-center px-3 font-medium hover:text-brand"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}