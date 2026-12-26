import { logout } from "@/auth/actions";
import { requireUser } from "@/auth/user";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { Logo } from "@/components/logo";

// The frame around every dashboard page. It asks who you are only to show the right menu.
// It does NOT protect the pages: a layout doesn't run again when you move between them.
// So every page and every action checks for itself.
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  const links = [
    { href: "/dashboard", label: "Lessons" },
    ...(user.role === "admin" ? [{ href: "/dashboard/schools", label: "Schools" }] : []),
    ...(user.role === "lead_teacher" ? [{ href: "/dashboard/school", label: "School" },{ href: "/dashboard/teachers", label: "Teachers" },] : []),
  ];

  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 px-6 pt-3">
          <Logo />
          <div className="ml-auto flex items-center gap-4">
            <p className="max-w-40 truncate text-slate-600">{user.name}</p>
            {/* A form, not a link. The browser may open links early to save time,
                and that would log the teacher out by accident. */}
            <form action={logout}>
              <button type="submit" className="min-h-11 font-bold text-brand underline">
                Log out
              </button>
            </form>
          </div>
          <DashboardNav links={links} />
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-10">{children}</main>
    </>
  );
}