import { DocsLayout } from 'fumadocs-ui/layouts/notebook';
import { DrawerDismiss } from '@/components/layout/drawer-dismiss';
import { HomeNav } from '@/components/layout/home-nav';
import { LegalBar } from '@/components/layout/legal-bar';
import { NotFoundPage } from '@/components/layout/not-found-page';
import { baseOptions } from '@/lib/layout.shared';
import { groupSeparators, sectionEntries } from '@/lib/page-tree';
import { source } from '@/lib/source';

/**
 * `out/404.html`.
 *
 * It renders the documentation shell itself, because `app/not-found.tsx` sits
 * above the route groups and inherits only the root layout. Using the same shell
 * as every other page means a reader who lands here still has the section tabs,
 * the sidebar and the search: the fastest ways back are already on screen.
 *
 * Apache serves this file, with a 404 status, for an unknown path, through the
 * `ErrorDocument 404` line of `out/.htaccess`.
 */
export default function NotFound() {
  const { nav, ...base } = baseOptions();
  const tree = source.getPageTree();

  return (
    <DocsLayout
      {...base}
      tree={groupSeparators(tree)}
      tabMode="navbar"
      nav={{ ...nav, mode: 'top' }}
      sidebar={{
        collapsible: false,
        banner: <HomeNav sections={sectionEntries(tree)} />,
        footer: <LegalBar className="border-t-0 pt-0" />,
      }}
    >
      <DrawerDismiss />

      <NotFoundPage />
    </DocsLayout>
  );
}
