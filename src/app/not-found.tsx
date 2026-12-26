import { NotFoundMessage } from "@/components/not-found-message";
import { SiteHeader } from "@/components/site-header";

// For an address that matches no page at all. It has no frame around it, so it brings a header.
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main>
        <NotFoundMessage />
      </main>
    </>
  );
}