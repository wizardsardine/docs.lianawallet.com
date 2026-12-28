import DocsRootLayout from '@/app/(docs)/layout';
import { NotFoundPage } from '@/components/layout/not-found-page';

/**
 * `out/404.html`.
 *
 * It renders the documentation shell itself, because `app/not-found.tsx` sits
 * above the route groups and inherits only the root layout. It is the shell of
 * every other page, not a copy of it: a copy had kept the old header, without
 * the section tabs on its row. A reader who lands here has the tabs, the
 * sidebar and the search: the fastest ways back are already on screen.
 *
 * Apache serves this file, with a 404 status, for an unknown path, through the
 * `ErrorDocument 404` line of `out/.htaccess`.
 */
export default function NotFound() {
  return (
    <DocsRootLayout>
      <NotFoundPage />
    </DocsRootLayout>
  );
}
