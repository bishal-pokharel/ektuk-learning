import { Logo } from "./logo";
import { MainMenu } from "./main-menu";
import { MySchoolLink } from "./my-school";

const links = [
  { href: "/#stories", label: "Stories" },
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#schools", label: "For schools" },
  { href: "/login", label: "Log in" },
];

// The header of the global EkTuk site. School pages have their own, in [school]/layout.tsx.
export function SiteHeader() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <MySchoolLink />
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-6 py-3">
        <Logo />
        <MainMenu links={links} />
      </div>
    </header>
  );
}