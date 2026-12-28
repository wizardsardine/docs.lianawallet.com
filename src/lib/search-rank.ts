import type { SortedResult } from 'fumadocs-core/search';

/** Words that say nothing about the page a reader is after. */
const FILLER = new Set(
  'a an and are as at be but by can do does for from how i if in into is it my no not of on or so that the their then there this to was what when where which who why will with you your'.split(
    ' ',
  ),
);

/** The most entries the dialog lists, pages and passages together. */
const LISTED = 60;

/**
 * The most passages under one page. With the eight that ZBSearch gives, the
 * first page filled the whole screen of a phone and hid that others follow.
 */
const PASSAGES = 3;

type Page = { entries: SortedResult[]; score: number };

/**
 * Sorts the pages of a search the way a reader expects them.
 *
 * ZBSearch scores one passage at a time and knows nothing of pages, so "recover
 * my bitcoin" opened on the Liana Business FAQ, for its passages with "my" in
 * them, and "install" listed Install Liana fifth. Here a page ranks by the part
 * of the question that its title holds, then by the best of its headings and of
 * its passages. ZBSearch's own order settles the ties.
 */
export function rankPages(results: SortedResult[], query: string): SortedResult[] {
  const asked = words(query);
  const telling = asked.filter((word) => !FILLER.has(word));
  const terms = telling.length > 0 ? telling : asked;

  // The list is flat: each page, then the passages found in it.
  const pages: Page[] = [];
  for (const entry of results) {
    if (entry.type === 'page') pages.push({ entries: [entry], score: 0 });
    else pages.at(-1)?.entries.push(entry);
  }

  for (const page of pages) {
    const [title, ...passages] = page.entries.map((entry) => {
      const held = words(String(entry.content));
      return { entry, share: share(terms, held), length: held.length };
    });
    if (!title) continue;
    const best = (list: typeof passages) => Math.max(0, ...list.map((p) => p.share));
    page.score =
      3 * title.share +
      // Between two titles that hold the whole question, the shorter one.
      (title.share === 1 ? 1 / title.length : 0) +
      best(passages.filter((p) => p.entry.type === 'heading')) +
      best(passages);
    page.entries = [
      title.entry,
      ...passages
        .sort((a, b) => b.share - a.share)
        .slice(0, PASSAGES)
        .map((p) => p.entry),
    ];
  }

  const listed: SortedResult[] = [];
  for (const page of pages.sort((a, b) => b.score - a.score)) {
    if (listed.length > 0 && listed.length + page.entries.length > LISTED) break;
    listed.push(...page.entries);
  }
  return listed;
}

function words(text: string): string[] {
  return text.toLowerCase().match(/[\p{L}\p{N}]+(?:\.\p{N}+)*/gu) ?? [];
}

/** The part of the terms, from 0 to 1, that the words hold. */
function share(terms: string[], held: string[]): number {
  if (terms.length === 0) return 0;
  return (
    terms.filter((term) => held.some((word) => sameWord(term, word))).length / terms.length
  );
}

/** "recover" finds "recovery", "inherited" finds "inheritance", "refr" finds "refresh". */
function sameWord(term: string, word: string): boolean {
  const root = stem(word);
  return word.startsWith(stem(term)) || (root.length > 3 && term.startsWith(root));
}

function stem(word: string): string {
  return word.replace(/(?<=.{3})(?:ations?|ing|ies|ed|es|s|y|e)$/, '');
}
