import Link from "next/link";
import { Cover, StoryCard } from "@/components/story-card";
import { getStories, getThemes } from "@/db/queries";

// Ask the database on every visit, so new stories appear straight away.
export const dynamic = "force-dynamic";

// The part of the address after "?", e.g. /?theme=Culture or /?q=radio
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function HomePage({ searchParams }: Props) {
  const params = await searchParams;
  const search = readText(params.q);
  const theme = readText(params.theme);
  const isFiltered = search !== "" || theme !== "";

  const [newest, stories, themes] = await Promise.all([
    getStories({ limit: 1 }),
    getStories({ search, theme }),
    getThemes(),
  ]);
  const featured = newest[0]; // undefined when there are no stories at all

  return (
    <main>
      {/* ---------- Top: what EkTuk is, search, and the newest story ---------- */}
      <section className="bg-mist">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 py-12 lg:grid-cols-2 lg:py-16">
          <div>
            {/* text-balance shares the words evenly between the lines. */}
            <h1 className="text-balance font-heading text-4xl font-bold leading-tight sm:text-5xl">
              Learn from the stories of Nepal
            </h1>
            <p className="mt-4 max-w-lg text-lg">
              Watch a short story, practise with exercises and see your score. Free, with no
              account.
            </p>

            {/* A normal form: it adds ?q=... to the address. It works even before JavaScript
                loads, which helps on slow internet. */}
            <form action="/#stories" role="search" className="mt-6 flex max-w-lg gap-2">
              <input
                type="search"
                name="q"
                defaultValue={search}
                maxLength={60}
                aria-label="Search stories"
                placeholder="Search stories"
                className="min-h-12 min-w-0 flex-1 rounded-lg border border-slate-500 bg-white px-4"
              />
              <button type="submit" className="rounded-lg bg-brand px-6 font-bold text-white">
                Search
              </button>
            </form>
          </div>

          {featured && (
            <Link href={`/stories/${featured.id}`} className="group block">
              <Cover path={featured.coverPath} priority />
              <p className="mt-3 text-slate-600">New story</p>
              <p className="text-2xl font-bold group-hover:text-brand">{featured.title}</p>
            </Link>
          )}
        </div>
      </section>

      {/* ---------- Stories, with a theme filter ---------- */}
      <section id="stories" className="mx-auto max-w-6xl scroll-mt-4 px-6 py-14">
        <h2 className="font-heading text-3xl font-bold">EkTuk Stories</h2>

        <nav aria-label="Themes" className="mt-5 flex flex-wrap gap-2">
          <ThemeLink label="All" href="/#stories" isCurrent={theme === ""} />
          {themes.map((name) => (
            <ThemeLink
              key={name}
              label={name}
              // encodeURIComponent makes spaces and symbols safe inside an address.
              href={`/?theme=${encodeURIComponent(name)}#stories`}
              isCurrent={theme === name}
            />
          ))}
        </nav>

        {search && (
          <p className="mt-6 text-lg">
            {stories.length === 1 ? "1 story" : `${stories.length} stories`} for “{search}”.{" "}
            <Link href="/#stories" className="text-brand underline">
              Clear search
            </Link>
          </p>
        )}

        {stories.length > 0 ? (
          <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {stories.map((story) => (
              <li key={story.id}>
                <StoryCard story={story} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-8 text-lg">
            {isFiltered
              ? "No story matches yet. Try another word or theme."
              : "The first story is coming soon."}
          </p>
        )}
      </section>

      {/* ---------- How it works ---------- */}
      <section id="how-it-works" className="scroll-mt-4 border-t border-slate-200">
        <div className="mx-auto max-w-6xl px-6 py-14">
          <h2 className="font-heading text-3xl font-bold">How it works</h2>
          <ol className="mt-8 grid gap-8 sm:grid-cols-3">
            <Step number={1} title="Watch the story">
              Short videos about real people, places and customs of Nepal.
            </Step>
            <Step number={2} title="Do the exercises">
              Quiz, word cards, true or false and fill in the blanks.
            </Step>
            <Step number={3} title="See your score">
              Look at your mistakes, then try again for full marks.
            </Step>
          </ol>
        </div>
      </section>

      {/* ---------- For schools ---------- */}
      <section id="schools" className="scroll-mt-4 bg-mist">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 py-14 lg:grid-cols-2">
          <h2 className="font-heading text-3xl font-bold leading-tight">
            A page for your own school
          </h2>
          <div className="text-lg">
            <p>
              Teachers will be able to add their own video and PDF lessons, make exercises for them,
              and share them with their students using a school code.
            </p>
            <p className="mt-3 font-bold">Coming in 2027, for Grade 1 to 10.</p>
          </div>
        </div>
      </section>
    </main>
  );
}

function ThemeLink({ label, href, isCurrent }: { label: string; href: string; isCurrent: boolean }) {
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

type StepProps = { number: number; title: string; children: React.ReactNode };

function Step({ number, title, children }: StepProps) {
  return (
    <li className="border-t-4 border-lamp pt-4">
      <h3 className="text-xl font-bold">
        {number}. {title}
      </h3>
      <p className="mt-1">{children}</p>
    </li>
  );
}

// Someone can write ?q=a&q=b, which gives a list. We accept only one short text.
function readText(value: string | string[] | undefined) {
  return typeof value === "string" ? value.trim().slice(0, 60) : "";
}