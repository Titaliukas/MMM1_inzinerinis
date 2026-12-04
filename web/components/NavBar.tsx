"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Kainos prognozė" },
  { href: "/teorija", label: "Teorija ir rezultatai" },
];

export function NavBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Pagrindinis meniu"
      lang="lt"
      className={`mx-auto flex w-full flex-wrap gap-2 px-4 pt-4 ${pathname === "/teorija" ? "max-w-6xl text-lg" : "max-w-4xl text-sm"}`}
    >
      {LINKS.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className="button aria-[current=page]:button-primary"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
