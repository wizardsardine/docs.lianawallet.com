import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from 'fumadocs-ui/layouts/notebook/page';
import Link from 'next/link';

/**
 * The body of the 404, without a shell around it.
 *
 * Two files render it. `app/not-found.tsx` sits above the route groups, so it
 * wraps this in the documentation shell itself: that is `out/404.html`.
 * `app/(docs)/not-found.tsx` is what an unknown address under the catch-all
 * reaches, and it is already inside the shell.
 *
 * Rendered through Fumadocs' own page container: it carries the
 * `[grid-area:main]` that puts content in the article column.
 */
export function NotFoundPage() {
  return (
    <DocsPage
      role="main"
      tabIndex={-1}
      tableOfContent={{ enabled: false }}
      tableOfContentPopover={{ enabled: false }}
      breadcrumb={{ enabled: false }}
      footer={{ enabled: false }}
    >
      <DocsTitle>This page does not exist</DocsTitle>
      <DocsDescription className="mb-0" data-lead="">
        The address may be out of date, or the page may have moved.
      </DocsDescription>

      <DocsBody>
        <p>
          Search is the fastest way back: press <kbd className="liana-kbd">Ctrl</kbd>{' '}
          <kbd className="liana-kbd">K</kbd>, or start from one of these.
        </p>

        <div className="not-prose mt-8 flex flex-wrap items-center gap-3">
          <Link href="/" className="liana-btn liana-btn-primary">
            Documentation home
          </Link>
          <Link href="/get-started/" className="liana-btn liana-btn-secondary">
            Get started
          </Link>
          <Link href="/guides/recovery/" className="liana-btn liana-btn-secondary">
            Recover a wallet
          </Link>
        </div>
      </DocsBody>
    </DocsPage>
  );
}
