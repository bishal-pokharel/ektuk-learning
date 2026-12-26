import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

// The frame around every public page. The dashboard has its own frame.
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      {/* flex-1 fills the empty space, so the footer stays at the bottom on short pages. */}
      <div className="flex-1">{children}</div>
      <SiteFooter />
    </>
  );
}