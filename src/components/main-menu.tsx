import Link from "next/link";

type Props = { links: { href: string; label: string }[] };

// The menu in the header. The global site and the school pages use it with their own links.
export function MainMenu({ links }: Props) {
  return (
    <nav aria-label="Main menu" className="-mx-2 flex sm:-mx-3">
      {links.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="flex min-h-11 items-center whitespace-nowrap px-2 font-medium hover:text-brand sm:px-3"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}