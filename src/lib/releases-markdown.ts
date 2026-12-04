import { formatDate } from '@/components/mdx/release-meta';
import { allReleases, type Release } from '@/lib/releases';

/**
 * The Markdown twin of the release cards of `src/components/mdx/releases.tsx`.
 *
 * The processed Markdown of a page keeps its JSX as written, so without this
 * the `/md/` export of the changelog index would show `<LatestRelease />` where
 * the page shows a card. Each tag is replaced here by the same words, read from
 * the same list: version, date, then the description of the latest release or
 * the summary of an earlier one. The picture is left out, as its `alt` is empty.
 */

function line(release: Release, words: string | undefined): string {
  const head = `[Liana ${release.version}](${release.url}), ${formatDate(release.date)}`;
  return words ? `${head}: ${words}` : head;
}

const TAG = /<(LatestRelease|EarlierReleases)\s*\/>/g;

/** Replaces every release component of a page's processed Markdown. */
export async function renderReleaseComponents(markdown: string): Promise<string> {
  if (!markdown.match(TAG)) return markdown;

  const [latest, ...earlier] = await allReleases();
  return markdown.replace(TAG, (_tag, name: string) => {
    if (name === 'LatestRelease') return latest ? line(latest, latest.description) : '';
    return earlier.map((release) => `- ${line(release, release.summary)}`).join('\n');
  });
}
