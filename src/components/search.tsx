'use client';

import { type SearchClient, useDocsSearch } from 'fumadocs-core/search/client';
import { staticClient } from 'fumadocs-core/search/client/orama-static';
import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
  type SharedProps,
} from 'fumadocs-ui/components/dialog/search';
import { create } from 'zbsearch';
import { rankPages, searchTerms } from '@/lib/search-rank';

/**
 * Search, running entirely in the reader's browser.
 *
 * There is no search server. `staticGET` writes the whole ZBSearch index to
 * `/api/search.json` at build time; this dialog downloads it once, on first
 * open, and queries it locally. That is what lets the site be a folder of files
 * on any host.
 *
 * The trade-off is honest and worth watching: the reader pays for the index,
 * about 800 KB compressed for 112 pages. If the site ever grows to several
 * hundred pages, the fix is to swap this one client for a hosted one: the rest
 * of the application does not change.
 */
function initDB() {
  return create({ schema: { _: 'string' }, language: 'english' });
}

const index = staticClient({
  initDB,
  // Matches the route file name, `app/api/search.json/route.ts`. The `.json`
  // extension is deliberate: under a static export the handler becomes a
  // real file, and an extensionless one gets served as octet-stream.
  from: '/api/search.json',
  // Enough passages for the right page to be among them. `rankPages` sorts the
  // pages and keeps the first ones.
  search: { limit: 400 },
});

const client: SearchClient = {
  ...index,
  search: async (query) => rankPages(await index.search(searchTerms(query)), query),
};

export default function LianaSearchDialog(props: SharedProps) {
  const { search, setSearch, query } = useDocsSearch({ client });

  return (
    <SearchDialog
      search={search}
      onSearchChange={setSearch}
      isLoading={query.isLoading}
      {...props}
    >
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          {/*
            No `placeholder` prop: `SearchDialogInput` spreads props first and
            then overwrites `placeholder` with its own translated string, so
            passing one looks like it works and does nothing. Customising it
            means supplying a translation dictionary, which is a job for the day
            this site gets a second language.
          */}
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList items={query.data !== 'empty' ? query.data : null} />
      </SearchDialogContent>
    </SearchDialog>
  );
}
