import Image from "next/image";
import Link from "next/link";

type Props = {
  dark?: boolean; // for navy backgrounds, like the footer
  href?: string;
  name?: string; // a school page shows the school's name here
  image?: string | null; // the school's own logo. Without one, we show the tuki lamp
};

// A logo and a name, at the top of every page.
export function Logo({ dark = false, href = "/", name = "EkTuk", image = null }: Props) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-11 items-center gap-2 font-heading text-2xl font-bold leading-tight wrap-anywhere ${dark ? "text-white" : "text-navy"}`}
    >
      {image ? (
        <SchoolLogo image={image} className="h-11 max-w-24" />
      ) : (
        <svg viewBox="0 0 36 44" aria-hidden="true" className="h-8 w-7 shrink-0">
          <path d="M18 2c6 7 8 11 8 15a8 8 0 0 1-16 0c0-4 2-8 8-15z" className="fill-lamp" />
          <path d="M14 25h8v5h-8z" className="fill-slate-400" />
          <path d="M6 30h24l-3 11H9z" className={dark ? "fill-white" : "fill-navy"} />
        </svg>
      )}
      {name}
    </Link>
  );
}

type SchoolLogoProps = { image: string; className: string; alt?: string };

// alt is empty when the school's name is written beside it, so a screen reader says it only once.
export function SchoolLogo({ image, className, alt = "" }: SchoolLogoProps) {
  return (
    <Image
      src={image}
      alt={alt}
      width={256}
      height={256}
      unoptimized // it is already small, so Next.js doesn't need to shrink it again
      className={`w-auto shrink-0 object-contain ${className}`}
    />
  );
}