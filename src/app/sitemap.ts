import type { MetadataRoute } from 'next';
import { site } from '@/lib/site';
import { source } from '@/lib/source';

/**
 * `out/sitemap.xml`, built from the page tree rather than hand-maintained.
 *
 * URLs carry the trailing slash because `trailingSlash: true` makes the slashed
 * form canonical on every host. A sitemap that disagrees with the canonical form
 * teaches crawlers to follow a redirect on every single page.
 */

/**
 * Required under `output: 'export'`. Next treats a metadata route as dynamic
 * unless told otherwise, and refuses to export it: the build fails with a
 * pointer to this exact line rather than silently shipping no sitemap.
 */
export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = source
    .getPages()
    // A page with an empty slug would resolve to `/`, which the landing page
    // already occupies: listing both produces a duplicate <loc>. The docs route
    // filters the same case; see `(docs)/[...slug]/page.tsx`.
    .filter((page) => page.slugs.length > 0)
    .map((page) => ({
      url: `${site.url}${withTrailingSlash(page.url)}`,
      changeFrequency: 'monthly' as const,
      priority: page.slugs.length <= 1 ? 0.8 : 0.5,
    }));

  return [{ url: `${site.url}/`, changeFrequency: 'monthly', priority: 1 }, ...pages];
}

function withTrailingSlash(url: string): string {
  return url.endsWith('/') ? url : `${url}/`;
}
