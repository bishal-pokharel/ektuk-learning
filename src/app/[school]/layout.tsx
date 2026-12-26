import { notFound, redirect } from "next/navigation";
import { Logo } from "@/components/logo";
import { MainMenu } from "@/components/main-menu";
import { SiteFooter } from "@/components/site-footer";
import { getSchoolPage } from "@/schools/access";

type Props = { children: React.ReactNode; params: Promise<{ school: string }> };

// The frame around everything that starts with /abc-school. The name and every link in the
// header stay inside the school, so students can't leave it by mistake.
export default async function SchoolLayout({ children, params }: Props) {
  const { school: slug } = await params;
  // Phones often start with a capital letter: /Abc-school goes to /abc-school.
  if (slug !== slug.toLowerCase()) redirect(`/${encodeURIComponent(slug.toLowerCase())}`);

  const school = await getSchoolPage(slug);
  if (!school) notFound();

  const home = `/${school.slug}`;
  const links = [
    { href: `${home}#lessons`, label: "Lessons" },
    { href: `${home}/stories`, label: "EkTuk Stories" },
    ...(school.isTeacher ? [{ href: "/dashboard", label: "Dashboard" }] : []),
  ];

  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 px-6 py-3">
        <Logo href={home} name={school.name} image={school.logo} />
          <MainMenu links={links} />
        </div>
      </header>
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </>
  );
}