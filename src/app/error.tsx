"use client"; // Next.js needs this for error pages

// Shown when a page breaks, for example when the internet or the database stops.
// The real error is never shown to visitors: it can tell an attacker how the site works.
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <h1 className="font-heading text-4xl font-bold">Something went wrong</h1>
      <p className="mt-3 text-lg">Check your internet, then try again.</p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 min-h-12 rounded-lg bg-brand px-6 font-bold text-white"
      >
        Try again
      </button>
    </main>
  );
}