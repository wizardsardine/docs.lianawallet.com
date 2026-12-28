import { createFromSource } from 'fumadocs-core/search/server';
import { searchText } from '@/lib/search-text';
import { source } from '@/lib/source';

/**
 * The search index, exported once at build time.
 *
 * `staticGET` (not `GET`) serialises the whole ZBSearch database into the response
 * body instead of answering a query. Under `output: 'export'` this route becomes
 * the single file `out/api/search.json`, which the browser downloads on first
 * search. See src/components/search.tsx.
 *
 * The `.json` in the route segment is what gives the emitted file an extension.
 * Without it the asset has no content type in `hosting.config.mjs`, so it is
 * served as `application/octet-stream`, and it sits awkwardly inside
 * trailing-slash handling.
 */
export const revalidate = false;

export const { staticGET: GET } = createFromSource(source, {
  // The tables that sort results by a field: nothing here sorts by one, and
  // they were a quarter of the file.
  sort: { enabled: false },
  language: 'english',
  buildIndex: (page) => ({
    id: page.url,
    url: page.url,
    title: page.data.title,
    description: page.data.description,
    structuredData: searchText(page.data.structuredData),
  }),
});
