import type * as PageTree from 'fumadocs-core/page-tree';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  PageBreadcrumb,
} from 'fumadocs-ui/layouts/notebook/page';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageActions } from '@/components/layout/page-actions';
import { getMDXComponents } from '@/components/mdx';
import { Tag } from '@/components/mdx/badges';
import { ReleaseMeta } from '@/components/mdx/release-meta';
import { accentFor } from '@/lib/accent';
import { pageNeighbours } from '@/lib/page-tree';
import { githubEditUrl, markdownUrl, site } from '@/lib/site';
import { source } from '@/lib/source';

type Params = { slug: string[] };

/**
 * A neighbour under the title of its page. The sidebar calls the first page of a
 * section or of a device "Overview", under a heading that says of what. At the
 * foot of an article nothing says it: "Overview" could be any of sixteen pages.
 */
function withPageTitle(node: PageTree.Item | undefined) {
  if (!node) return undefined;
  return { ...node, name: source.getNodePage(node)?.data.title ?? node.name };
}

/**
 * Every documentation page.
 *
 * A required catch-all (`[...slug]`, not `[[...slug]]`) so it never collides
 * with the documentation home, which owns `/` from `(docs)/page.tsx`.
 */
export default async function Page(props: { params: Promise<Params> }) {
  const { slug } = await props.params;
  const page = source.getPage(slug);
  if (!page) notFound();

  const MDX = page.data.body;
  const markdown = markdownUrl(page.slugs);
  const { previous, next } = pageNeighbours(source.getPageTree(), page.url);

  return (
    <DocsPage
      toc={page.data.toc}
      full={page.data.full}
      /**
       * The article is the target of the skip link. fumadocs renders
       * `<article id="nd-page">` inside its own `<main>`, with no tab stop, so
       * the skip link would scroll without moving the reading position.
       */
      tabIndex={-1}
      // A Liana Business page takes the blue of its brand as its accent, and
      // its outline follows (liana.tokens.css, LAYER 2b). Other pages: none.
      data-accent={accentFor(page.url)}
      // h2 and h3 only: a four-level outline stops helping anyone (DESIGN.md).
      tableOfContent={{ style: 'clerk' }}
      /* Rendered by hand below, so the page actions can share its row. */
      breadcrumb={{ enabled: false }}
      // Petal radius, mirrored on "previous", applied in liana.chrome.css §5.
      // The neighbours are pages only: the links of a `meta.json` stay out.
      footer={{
        enabled: true,
        className: 'liana-pagination',
        items: { previous: withPageTitle(previous), next: withPageTitle(next) },
      }}
    >
      {/*
        Breadcrumb left, page actions right, on one row above the title.

        This is where modern documentation puts them: level with the location,
        not wedged between the description and the first paragraph, where they
        interrupt the reading line before it has started.
      */}
      <div className="not-prose mb-6 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <PageBreadcrumb includeRoot className="liana-breadcrumb min-w-0" />

        {/*
          `flex-wrap` rather than a breakpoint: the split button drops onto its
          own row exactly when the breadcrumb stops leaving room for it, which
          depends on the breadcrumb's length as much as on the viewport. Below
          640 px the button is two icons (liana.chrome.css, section 12b), so
          it shares the row with all but the longest crumb and the title
          starts a row higher.
        */}
        <div className="flex shrink-0 items-center">
          <PageActions markdownUrl={markdown} githubUrl={githubEditUrl(page.path)} />
        </div>
      </div>

      {page.data.status ? (
        /*
          The status of the page (`status` in frontmatter) is a tag right above
          the title, where it labels the page. After the description it read as
          a label of the first paragraph.

          In the source it follows the title: a reader who jumps to the h1 with
          a screen reader hears the status next, before the description. The
          stylesheet lifts it above the title (liana.chrome.css, "Page status").
        */
        <div className="liana-page-title">
          <DocsTitle>{page.data.title}</DocsTitle>
          <p className="liana-page-status">
            <Tag>
              {/* Real text, like the sidebar badge (source.tsx): "advanced" alone says nothing. */}
              <span className="sr-only">Status: </span>
              {page.data.status}
            </Tag>
          </p>
        </div>
      ) : (
        <DocsTitle>{page.data.title}</DocsTitle>
      )}
      {page.data.description ? (
        <DocsDescription className="mb-0" data-lead="">
          {page.data.description}
        </DocsDescription>
      ) : null}

      {/* Release notes get their version, date and GitHub tag from frontmatter. */}
      <ReleaseMeta
        version={page.data.version}
        date={page.data.date}
        release={page.data.release}
      />

      <DocsBody>
        {/*
          `createRelativeLink` lets a page link to a sibling with a real relative
          path (`./timelocks`), which keeps links working in an editor and on
          GitHub as well as on the site.
        */}
        <MDX components={getMDXComponents({ a: createRelativeLink(source, page) })} />
      </DocsBody>
    </DocsPage>
  );
}

export function generateStaticParams(): Params[] {
  // Mandatory under `output: 'export'`: the build needs the full list of pages
  // up front, because there is no server to render an unknown slug later.
  //
  // The empty slug is filtered out deliberately. `content/index.mdx` would
  // resolve to `/`, which the landing page in the (home) group already owns,
  // and Next resolves that collision silently, in the landing page's favour, so
  // the MDX would simply never be built while still appearing in the sitemap and
  // in /llms.txt. Dropping it here makes the page inert rather than deceptive.
  // See `sitemap.ts`, which applies the same filter for the same reason.
  return (source.generateParams() as Params[]).filter((p) => p.slug.length > 0);
}

export async function generateMetadata(props: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await props.params;
  const page = source.getPage(slug);
  if (!page) notFound();

  const url = page.url.endsWith('/') ? page.url : `${page.url}/`;

  return {
    title: page.data.title,
    description: page.data.description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      // Repeated rather than inherited: a page-level `openGraph` replaces the
      // root's wholesale, so omitting siteName drops it from every docs page.
      siteName: site.title,
      title: page.data.title,
      description: page.data.description,
      url,
    },
  };
}
