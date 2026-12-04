import { DocsLayout } from 'fumadocs-ui/layouts/notebook';
import { SearchTrigger } from 'fumadocs-ui/layouts/shared/slots/search-trigger';
import type { ReactNode } from 'react';
import { DocsHeader } from '@/components/layout/docs-header';
import { DrawerDismiss } from '@/components/layout/drawer-dismiss';
import { HomeNav } from '@/components/layout/home-nav';
import { LegalBar } from '@/components/layout/legal-bar';
import { CompactSearchTrigger } from '@/components/layout/search-trigger';
import { baseOptions } from '@/lib/layout.shared';
import { groupSeparators, sectionEntries } from '@/lib/page-tree';
import { source } from '@/lib/source';

/**
 * The documentation shell: a full-width header carrying the section tabs, a
 * sidebar for the active section, and a table of contents.
 *
 * WHY THE NOTEBOOK LAYOUT
 * Of the layouts fumadocs-ui ships, only `notebook` can put the section tabs in
 * the top navbar (`tabMode="navbar"`); the default `docs` layout keeps them
 * inside the sidebar. Two levels of navigation (sections across the top,
 * pages down the side) is what a documentation site with seven distinct sections
 * needs, and it is what the reader already knows from lianawallet.com.
 *
 * WHERE THE TABS COME FROM
 * Nothing is listed here. Every folder in `content/` whose `meta.json` carries
 * `"root": true` becomes a tab, in the order given by `content/meta.json`. The
 * information architecture therefore lives entirely in the content tree, which
 * is the point: reordering the site is a JSON edit, not a code change.
 */
export default function DocsRootLayout({ children }: { children: ReactNode }) {
  const { nav, ...base } = baseOptions();
  const tree = source.getPageTree();

  const sections = sectionEntries(tree);

  return (
    <DocsLayout
      {...base}
      // Separators become collapsible groups, so every group in the sidebar has
      // the same affordance. See src/lib/page-tree.ts.
      tree={groupSeparators(tree)}
      // Tabs in the navbar, and the navbar spanning the full width above the
      // sidebar rather than sitting inside the content column. `navbar` also
      // keeps the sidebar's own section switcher off the desktop sidebar
      // (`lg:hidden`), where the header tabs already do that job.
      tabMode="navbar"
      nav={{ ...nav, mode: 'top' }}
      // The header is ours: one 48 px row, with the tabs right of the brand and
      // a button-sized search trigger next to Download. The stock header stacks
      // the tabs in a second row. See src/components/layout/docs-header.tsx.
      // Overriding `searchTrigger` replaces both sizes, so the mobile icon is
      // fumadocs' own, passed back in.
      slots={{
        header: DocsHeader,
        searchTrigger: { sm: SearchTrigger, full: CompactSearchTrigger },
      }}
      sidebar={{
        /**
         * Not collapsible, deliberately.
         *
         * fumadocs collapses the sidebar by translating it off-screen, and it
         * stays `visibility: visible` with every link still in the tab order. A
         * keyboard user then walks eight invisible stops at x = -253 with no
         * focus indicator: WCAG 2.4.7, and the kind of failure nobody reports
         * because nobody sees it. Fixing it properly means marking the aside
         * `inert`, which needs a client wrapper around a library internal.
         *
         * Removing the feature costs a convenience that a documentation site
         * does not need, and it removes the trap outright. Revisit if fumadocs
         * makes the collapsed sidebar inert.
         */
        collapsible: false,
        // Renders only outside a section: the home page and the 404.
        banner: <HomeNav sections={sections} />,
        // Links that belong on every page, in the one place that is always
        // visible in the documentation layout. DESIGN.md's legal bar cannot be a
        // full-width footer here: the layout is a CSS grid and the article column
        // owns the bottom of the page.
        footer: <LegalBar className="border-t-0 pt-0" />,
      }}
    >
      {/* Renders nothing; restores Escape on the mobile drawer. */}
      <DrawerDismiss />
      {children}
    </DocsLayout>
  );
}
