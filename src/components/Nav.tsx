"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/generate/image", label: "Image", accent: "bg-signal" },
  { href: "/generate/video", label: "Video", accent: "bg-phosphor" },
  { href: "/history", label: "History", accent: "bg-inkMuted" },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <nav className="hidden w-56 shrink-0 border-r border-border bg-surface px-5 py-8 md:block">
      <Link href="/" className="mb-10 block font-display text-lg font-bold tracking-tight">
        Media Studio
      </Link>
      <ul className="space-y-1">
        {links.map((link) => {
          const active = pathname.startsWith(link.href);
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors ${
                  active ? "bg-surfaceRaised text-ink" : "text-inkMuted hover:text-ink"
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${link.accent}`} />
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
