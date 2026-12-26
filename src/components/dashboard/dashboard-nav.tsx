"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Props = { links: { href: string; label: string }[] };

// The dashboard menu. The line under a link shows where you are.
export function DashboardNav({ links }: Props) {
  const path = usePathname();

  return (
    <nav aria-label="Dashboard" className="-mx-3 flex w-full">
      {links.map(({ href, label }) => {
        // /dashboard/schools/123 still belongs to "Schools". But every page starts with
        // /dashboard, so that one must match exactly.
        const isInside = href !== "/dashboard" && path.startsWith(`${href}/`);
        const isCurrent = path === href || isInside;
        return (
          <Link
            key={href}
            href={href}
            aria-current={isCurrent ? "page" : undefined}
            className={`flex min-h-12 items-center border-b-4 px-3 font-medium ${
              isCurrent ? "border-lamp" : "border-transparent hover:text-brand"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}