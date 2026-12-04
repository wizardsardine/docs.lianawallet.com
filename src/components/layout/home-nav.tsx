'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

export type HomeNavSection = { href: string; title: ReactNode; icon?: ReactNode };

/**
 * The sidebar of the pages that belong to no section: the home page and the 404.
 *
 * Inside a section, fumadocs shows that section's pages. Outside one it falls
 * back to the whole tree, which renders the seven sections as collapsed group
 * headings: a sidebar that looks and behaves like nothing else on the site.
 * Here the seven sections are ordinary entries instead, with the markup of a
 * fumadocs sidebar item, so they take the same styles. The fallback tree is
 * hidden in liana.chrome.css while this list is on screen.
 */
export function HomeNav({ sections }: { sections: HomeNavSection[] }) {
  const pathname = usePathname();
  if (sections.some((section) => pathname.startsWith(section.href))) return null;

  return (
    <nav aria-label="Sections" className="liana-home-nav flex flex-col gap-0.5">
      {sections.map((section) => (
        <Link
          key={section.href}
          href={section.href}
          data-active="false"
          className="relative flex flex-row items-center gap-2 rounded-lg p-2 text-start text-fd-muted-foreground wrap-anywhere [&_svg]:size-4 [&_svg]:shrink-0"
        >
          {section.icon}
          {section.title}
        </Link>
      ))}
    </nav>
  );
}
