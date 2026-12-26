import type { Metadata } from "next";
import Link from "next/link";
import { canManageSchool } from "@/auth/permissions";
import { requireUser } from "@/auth/user";
import { ChapterList } from "@/components/dashboard/chapter-list";
import { SchoolReady } from "@/components/dashboard/school-ready";
import { SchoolShare } from "@/components/dashboard/school-share";
import { FilterLink } from "@/components/filter-link";
import { type ChapterFilter, getMyChapters, getMySchool } from "@/db/dashboard-queries";
import { getSchoolInformation } from "@/db/school-queries";

export const metadata: Metadata = { title: "Dashboard | EkTuk", robots: { index: false } };

const ROLE_NAMES = { admin: "EkTuk admin", lead_teacher: "Lead teacher", teacher: "Teacher" };
const FILTERS: Record<ChapterFilter, string> = {
  all: "All",
  draft: "Drafts",
  published: "Published",
  trash: "Trash",
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function DashboardPage({ searchParams }: Props) {
  const user = await requireUser(); // always the first line: no login, no page
  const { filter, search, page } = readAddress(await searchParams);

  const [{ chapters, total, pageCount }, school] = await Promise.all([
    getMyChapters({ filter, search, page }),
    getMySchool(),
  ]);
  const isLead = user.role === "lead_teacher" && school !== null;
  const information = isLead ? await getSchoolInformation(school.id) : null;
  const word = school ? "lesson" : "story";

  return (
    <>
      <h1 className="font-heading text-4xl font-bold">Hello, {user.name}</h1>
      <p className="mt-1 text-lg text-slate-600">
        {ROLE_NAMES[user.role]}
        {user.schoolName && `, ${user.schoolName}`}
      </p>

      {school && <SchoolShare {...school} canChangeCode={canManageSchool(user, school.id)} />}
      {information && <SchoolReady school={information} showLink />}

      <section id="lessons" className="mt-10 scroll-mt-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-heading text-2xl font-bold">
            {school ? "Your school's lessons" : "EkTuk Stories"}
          </h2>
          <Link
            href="/dashboard/lessons/new"
            className="flex min-h-12 items-center rounded-lg bg-brand px-6 font-bold text-white"
          >
            New {word}
          </Link>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="Show" className="flex flex-wrap gap-2">
            {Object.entries(FILTERS).map(([key, label]) => (
              <FilterLink
                key={key}
                label={label}
                href={address({ filter: key, search })}
                isCurrent={filter === key}
              />
            ))}
          </nav>
          {/* A normal GET form: the words go into the address, so Back and bookmarks work. */}
          <form action="/dashboard#lessons" className="flex w-full gap-2 sm:w-auto">
            {filter !== "all" && <input type="hidden" name="show" value={filter} />}
            <input
              type="search"
              name="search"
              aria-label={`Search by title${school ? " or subject" : ""}`}
              placeholder={`Search by title${school ? " or subject" : ""}`}
              defaultValue={search}
              key={search}
              maxLength={100}
              className="min-h-11 min-w-0 flex-1 rounded-lg border border-slate-500 px-4 sm:w-64"
            />
            <button
              type="submit"
              className="min-h-11 rounded-lg border border-brand px-4 font-bold text-brand"
            >
              Search
            </button>
          </form>
        </div>

        {chapters.length === 0 ? (
          <p className="mt-6 text-lg">{emptyText(filter, search, word)}</p>
        ) : (
          <ChapterList chapters={chapters} isTrash={filter === "trash"} />
        )}

        {pageCount > 1 && (
          <nav aria-label="Pages" className="mt-5 flex items-center gap-6">
            {page > 1 && <PageLink label="Previous" href={address({ filter, search, page: page - 1 })} />}
            <p className="text-slate-600">
              Page {page} of {pageCount}, {total} in all
            </p>
            {page < pageCount && (
              <PageLink label="Next" href={address({ filter, search, page: page + 1 })} />
            )}
          </nav>
        )}
      </section>
    </>
  );
}

function PageLink({ label, href }: { label: string; href: string }) {
  return (
    <Link href={href} className="flex min-h-11 items-center font-bold text-brand underline">
      {label}
    </Link>
  );
}

// Anyone can type anything in the address, so every value is checked before we use it.
function readAddress(query: Record<string, string | string[] | undefined>) {
  const show = String(query.show ?? "");
  const page = Number(query.page);
  return {
    filter: (Object.hasOwn(FILTERS, show) ? show : "all") as ChapterFilter,
    search: String(query.search ?? "").replaceAll("\0", "").trim().slice(0, 100),
    page: Number.isInteger(page) && page > 0 && page <= 1000 ? page : 1,
  };
}

// address({ filter: "draft", search: "volcano" }) gives /dashboard?show=draft&search=volcano#lessons
function address({ filter, search, page = 1 }: { filter: string; search: string; page?: number }) {
  const query = new URLSearchParams();
  if (filter !== "all") query.set("show", filter);
  if (search) query.set("search", search);
  if (page > 1) query.set("page", String(page));
  return `/dashboard${query.size > 0 ? `?${query}` : ""}#lessons`;
}

function emptyText(filter: ChapterFilter, search: string, word: string) {
  if (search) return `Nothing found for "${search}".`;
  if (filter === "trash") return "The trash is empty.";
  if (filter === "all") return `Nothing here yet. Press "New ${word}" to make the first one.`;
  return "Nothing here yet.";
}