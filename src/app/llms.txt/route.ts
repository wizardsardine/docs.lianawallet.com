import { llms } from 'fumadocs-core/source/llms';
import { contentLicence, site } from '@/lib/site';
import { source } from '@/lib/source';

/**
 * `/llms.txt`: the whole documentation tree as a Markdown index.
 *
 * Readers increasingly arrive through an assistant rather than through search.
 * This file is the cheap, honest way to be quotable: one plain-text map of every
 * page, so a model reads the real structure instead of guessing from scraped
 * HTML. It costs one route and stays correct by construction, because it is
 * generated from the same page tree that renders the sidebar.
 */
export const revalidate = false;

/**
 * `llms(source).index()` emits `page.url` verbatim: origin-relative and without
 * the trailing slash. Both matter here: with `trailingSlash: true` every one of
 * those links 308s, and a file fetched over HTTP by an agent has no origin to
 * resolve against. `LLMsConfig` exposes no URL hook, so the fix is a rewrite of
 * the emitted Markdown links. Same reasoning as `sitemap.ts`.
 */
function toCanonicalLinks(markdown: string, origin: string): string {
  return markdown.replace(/\]\((\/[^)\s#]*)\)/g, (_match, path: string) => {
    const withSlash = path.endsWith('/') ? path : `${path}/`;
    return `](${origin}${withSlash})`;
  });
}

export async function GET(): Promise<Response> {
  const index = toCanonicalLinks(llms(source).index(), site.url);

  const body = [
    `# ${site.title}`,
    '',
    `> ${site.description}`,
    '',
    'Liana is a self-custodial Bitcoin wallet whose distinguishing feature is',
    'timelocked recovery. The primary spending path can always spend. The',
    'recovery paths can spend only after a period of inactivity, and Bitcoin',
    'Script enforces that delay on-chain.',
    '',
    `Text and images are licensed under ${contentLicence.name}: ${contentLicence.url}`,
    'The photos of signing devices are excluded: they belong to their manufacturers.',
    '',
    index,
  ].join('\n');

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}
