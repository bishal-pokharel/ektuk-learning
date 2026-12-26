import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RememberSchool } from "@/components/my-school";
import { FilterLink } from "@/components/filter-link";
import { StoryCard } from "@/components/story-card";
import { getLessons } from "@/db/lesson-queries";
import { getStories } from "@/db/queries";
import { getSchoolPage } from "@/schools/access";
import { forgetSchoolCode } from "@/schools/code-actions";
import { CodeForm } from "./code-form";
import { SchoolLogo } from "@/components/logo";

type Props = {
  params: Promise<{ school: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const school = await getSchoolPage((await params).school);
  return { title: school ? `${school.name} | EkTuk` : "Not found | EkTuk", robots: { index: false } };
}

// A school's own page, e.g. /abc-school. Next.js looks for our own pages first (/login, /stories),
// and only then tries the address as a school.
export default async function SchoolPage({ params, searchParams }: Props) {
  const { school: slug } = await params;
  // Phones often start with a capital letter: /Abc-school goes to /abc-school.
  // if (slug !== slug.toLowerCase()) redirect(`/${encodeURIComponent(slug.toLowerCase())}`);

  const school = await getSchoolPage((await params).school);
  if (!school) notFound();

  const [lessons, stories, { grade, subject }] = await Promise.all([
    getLessons(school.slug), // an empty list if the code is not written yet
    getStories({ limit: 3 }),
    searchParams,
  ]);

  // The filters come from the lessons, so there is never a button with nothing behind it.
  const grades = [...new Set(lessons.map((lesson) => String(lesson.grade)))];
  const inGrade = lessons.filter((lesson) => !grade || String(lesson.grade) === grade);
  const subjects = [...new Set(inGrade.map((lesson) => lesson.subject ?? ""))];
  const shown = inGrade.filter((lesson) => !subject || lesson.subject === subject);

  return (
    <main>
      {!school.isTeacher && (
        <RememberSchool slug={school.slug} name={school.name} isOpen={school.isOpen} />
      )}
      <section className="bg-mist">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-8 px-6 py-12 lg:grid-cols-2">
          <div>
            {school.logo && <SchoolLogo image={school.logo} className="mb-4 h-24 max-w-48" />}
            <h1 className="text-balance font-heading text-4xl font-bold leading-tight wrap-anywhere sm:text-5xl">
              {school.name}
            </h1>
            <p className="mt-2 text-lg text-slate-600">
              {[school.municipality, school.district].filter(Boolean).join(", ")}
            </p>
            <p className="mt-3 text-lg">
              {school.isOpen
                ? "Lessons from your teachers, and stories from EkTuk."
                : "Write your school code to open the lessons from your teachers."}
            </p>
          </div>
          {!school.isOpen && <CodeForm slug={school.slug} />}
        </div>
      </section>

      {/* ---------- The school's own lessons ---------- */}
      {school.isOpen && (
        <section id="lessons" className="mx-auto max-w-6xl scroll-mt-4 px-6 py-14">
          <h2 className="font-heading text-3xl font-bold">School lessons</h2>

          {lessons.length === 0 ? (
            <p className="mt-4 text-lg">Your teachers have not added lessons yet.</p>
          ) : (
            <>
              <nav aria-label="Grades" className="mt-5 flex flex-wrap gap-2">
                <FilterLink label="All grades" href={address(school.slug)} isCurrent={!grade} />
                {grades.map((number) => (
                  <FilterLink
                    key={number}
                    label={`Grade ${number}`}
                    href={address(school.slug, number)}
                    isCurrent={grade === number}
                  />
                ))}
              </nav>

              {/* Subjects are shown after choosing a grade. Before that the list is too long. */}
              {typeof grade === "string" && subjects.length > 1 && (
                <nav aria-label="Subjects" className="mt-3 flex flex-wrap gap-2">
                  <FilterLink
                    label="All subjects"
                    href={address(school.slug, grade)}
                    isCurrent={!subject}
                  />
                  {subjects.map((name) => (
                    <FilterLink
                      key={name}
                      label={name}
                      href={address(school.slug, grade, name)}
                      isCurrent={subject === name}
                    />
                  ))}
                </nav>
              )}

              {shown.length === 0 && <p className="mt-8 text-lg">No lessons here yet.</p>}
              <ul className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {shown.map((lesson) => (
                  <li key={lesson.id}>
                    <StoryCard
                      story={lesson}
                      href={`/${school.slug}/lessons/${lesson.id}`}
                      label={`Grade ${lesson.grade}, ${lesson.subject}`}
                    />
                  </li>
                ))}
              </ul>
            </>
          )}

          {/* A logged-in teacher sees the lessons without a code, so there is nothing to forget. */}
          {!school.isTeacher && (
            <form action={forgetSchoolCode.bind(null, school.slug)} className="mt-10">
              <button type="submit" className="min-h-11 text-brand underline">
                Forget the school code on this device
              </button>
            </form>
          )}
        </section>
      )}

      {/* ---------- EkTuk Stories: open for everyone, with or without a code ---------- */}
      {stories.length > 0 && (
        <section className="border-t border-slate-200">
          <div className="mx-auto max-w-6xl px-6 py-14">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
              <h2 className="font-heading text-3xl font-bold">EkTuk Stories</h2>
              <Link href={`/${school.slug}/stories`} className="flex min-h-11 items-center text-brand underline">
                See all stories
              </Link>
            </div>
            <ul className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {stories.map((story) => (
                <li key={story.id}>
                  <StoryCard story={story} href={`/${school.slug}/stories/${story.id}`} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
            {/* ---------- About the school, if the lead teacher filled it in ---------- */}
      {(school.about || school.phone || school.email) && (
        <section className="border-t border-slate-200">
          <div className="mx-auto max-w-6xl px-6 py-14">
            <h2 className="font-heading text-3xl font-bold">About our school</h2>
            {/* whitespace-pre-line keeps the empty lines that the teacher typed. */}
            {school.about && (
              <p className="mt-3 max-w-2xl whitespace-pre-line text-lg wrap-anywhere">
                {school.about}
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-x-8 text-lg">
              {school.phone && (
                <a
                  href={`tel:${school.phone.replace(/[^\d+]/g, "")}`}
                  className="flex min-h-11 items-center text-brand underline"
                >
                  {school.phone}
                </a>
              )}
              {school.email && (
                <a
                  href={`mailto:${school.email}`}
                  className="flex min-h-11 items-center text-brand underline wrap-anywhere"
                >
                  {school.email}
                </a>
              )}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}

// address("abc-school", "10", "Science") gives /abc-school?grade=10&subject=Science#lessons
function address(slug: string, grade?: string, subject?: string) {
  const query = new URLSearchParams(); // makes spaces and symbols safe inside an address
  if (grade) query.set("grade", grade);
  if (subject) query.set("subject", subject);
  return `/${slug}${query.size > 0 ? `?${query}` : ""}#lessons`;
}