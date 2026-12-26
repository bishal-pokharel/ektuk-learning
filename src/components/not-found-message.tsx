import Link from "next/link";

export function NotFoundMessage({ home = "/" }: { home?: string }) {
  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <h1 className="font-heading text-4xl font-bold">We can&apos;t find this page</h1>
      <p className="mt-3 text-lg">The link may be wrong, or the lesson may not be public.</p>
      <Link href={home} className="mt-6 inline-block text-brand underline">
        Go to the home page
      </Link>
    </div>
  );
}