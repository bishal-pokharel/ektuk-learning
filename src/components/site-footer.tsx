import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="bg-navy text-slate-200">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8">
        <Logo dark />
        <p>Little lights, big ideas</p>
      </div>
    </footer>
  );
}