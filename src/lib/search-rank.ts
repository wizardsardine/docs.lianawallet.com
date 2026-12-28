import type { SortedResult } from 'fumadocs-core/search';

/** Words that say nothing about the page a reader is after. */
const FILLER = new Set(
  'a an and are as at be but by can do does for from how i if in into is it my no not of on or so that the their then there this to was what when where which who why will with you your'.split(
    ' ',
  ),
);

/** The forms of "lose" readers type, where the headings of the site say "lose". */
const BASE_FORM: Readonly<Record<string, string>> = { lost: 'lose', losing: 'lose' };

/** What ZBSearch looks for: the question, plus the word the headings use. */
export function searchTerms(query: string): string {
  return [query, ...tokens(query).flatMap((word) => BASE_FORM[word] ?? [])].join(' ');
}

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
 *
 * A question about a loss is urgent, and the word "lose" says more than the
 * others: "You lose a key" comes before "Hot key" for "i lost my key". So does
 * an address that names the loss: `/lost-descriptor/` for "lost descriptor".
 */
export function rankPages(results: SortedResult[], query: string): SortedResult[] {
  const terms = telling(words(query));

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
    const headings = passages.filter(isHeading);
    const said = [
      ...headings.map((p) => String(p.entry.content)),
      lastSegment(title.entry.url),
    ];
    const best = (list: typeof passages) => Math.max(0, ...list.map((p) => p.share));
    page.score =
      3 * title.share +
      // Between two titles that hold the whole question, the shorter one.
      (title.share === 1 ? 1 / title.length : 0) +
      best(headings) +
      best(passages) +
      1.25 * Math.max(...said.map((text) => answersLoss(terms, text)));
    page.entries = [
      title.entry,
      ...passages
        // Of two that hold as much of the question, the heading opens its section.
        .sort((a, b) => b.share - a.share || Number(isHeading(b)) - Number(isHeading(a)))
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

const isHeading = ({ entry }: { entry: SortedResult }) => entry.type === 'heading';

/** `/guides/recovery/lost-descriptor/` ends on `lost-descriptor`. */
function lastSegment(url: string): string {
  return url.split('/').filter(Boolean).at(-1) ?? '';
}

/** The part of a question about a loss that a text about a loss holds. */
function answersLoss(terms: string[], text: string): number {
  const held = words(text);
  return terms.includes('lose') && held.includes('lose') ? share(terms, held) : 0;
}

/** The words that say something, or all of them when none does. */
function telling(list: string[]): string[] {
  const kept = list.filter((word) => !FILLER.has(word));
  return kept.length > 0 ? kept : list;
}

/** The words of a text, "lost" and "losing" as "lose". */
function words(text: string): string[] {
  return tokens(text).map((word) => BASE_FORM[word] ?? word);
}

function tokens(text: string): string[] {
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
