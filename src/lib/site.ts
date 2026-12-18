/**
 * Every external fact about this site in one place.
 *
 * Nothing here is guessed at a call site: URLs, repository coordinates and the
 * canonical origin are declared once so a rename or a domain change is a single
 * edit rather than a grep.
 */

/**
 * Canonical origin, without a trailing slash. The documentation is served at
 * the root of its own subdomain, with no path prefix.
 *
 * Static export inlines this at build time. The canonical link, the Open Graph
 * URL, the sitemap, `robots.txt`, `llms.txt` and the Markdown twins all follow.
 * So does `out/.htaccess`, which marks every other hostname `noindex`. A copy
 * served from another hostname names this origin too: it is not the canonical
 * copy. Set `NEXT_PUBLIC_SITE_URL` in the build environment only for a build
 * that must name another origin.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://docs.lianawallet.com'
).replace(/\/$/, '');

export const site = {
  /** Shown next to the logo in the header. */
  name: 'Docs',
  /** Used as the metadata title template suffix. */
  title: 'Liana Documentation',
  description:
    'Documentation for Liana, the self-custodial Bitcoin wallet with timelocked recovery, by Wizardsardine.',
  url: siteUrl,
} as const;

/**
 * The licence of the documentation itself: text and images, not the site,
 * and not the manufacturers' photos of the signing devices.
 * Shown in the legal bar and in `/llms.txt`; the file-level split is in
 * `REUSE.toml` at the repository root.
 */
export const contentLicence = {
  name: 'CC BY-SA 4.0',
  url: 'https://creativecommons.org/licenses/by-sa/4.0/',
} as const;

/** The licence of the Liana software, in the wallet's own repository. */
export const softwareLicence = {
  name: 'BSD 3-Clause',
  url: 'https://github.com/wizardsardine/liana/blob/master/LICENCE',
} as const;

export const product = {
  name: 'Liana',
  /** The marketing site. The documentation continues it; it never duplicates it. */
  website: 'https://lianawallet.com',
  vendor: { name: 'Wizardsardine', website: 'https://wizardsardine.com' },
  /** The wallet's own repository: what a reader clicking "GitHub" expects. */
  repository: 'https://github.com/wizardsardine/liana',
  /** The official community channels, linked from the header. */
  telegram: 'https://t.me/lianabitcoin',
  discord: 'https://discord.gg/mfu7TFbVFY',
} as const;

/**
 * The Liana release these pages document: the version of every file name,
 * command and example output that means "the current release".
 *
 * A page never writes this number by hand. It writes `{{LIANA_VERSION}}`, and
 * `remarkLianaVersion` (src/lib/remark-liana-version.ts) puts this value in its
 * place at build time, in prose, inline code, code blocks, links and component
 * attributes alike. A release tag is `v{{LIANA_VERSION}}`.
 *
 * When Wizardsardine ships a release, this line is where it starts. The other
 * steps are in AGENTS.md, under "Liana version". A number that belongs to one
 * release in particular ("From Liana 16.0", `<MinVersion>`, a changelog entry)
 * stays written out, because it must not move with it.
 */
export const lianaRelease = {
  version: '16.0',
} as const;

/**
 * This documentation repository, used to build "edit this page" links.
 * Distinct from `product.repository`: content lives here, the software lives
 * upstream. Every "Open in GitHub" link resolves through it.
 */
export const docsRepo = {
  owner: 'wizardsardine',
  name: 'docs.lianawallet.com',
  branch: 'master',
  /** Path prefix of the MDX tree inside the repository. */
  contentDir: 'content',
} as const;

/** Permalink to a content file on GitHub, for the "Open in GitHub" page action. */
export function githubEditUrl(pagePath: string): string {
  const { owner, name, branch, contentDir } = docsRepo;
  return `https://github.com/${owner}/${name}/blob/${branch}/${contentDir}/${pagePath}`;
}

/**
 * The Markdown twin of a page: `/md/learn/timelocks.md`.
 *
 * Feeds both the "Copy page" button and the "View as Markdown" item in the page
 * actions. Built here rather than at the call site so the URL shape lives in one
 * place; see `src/app/md/[...slug]/route.ts` for why the extension sits on the
 * last segment instead of coming from a rewrite.
 */
export function markdownUrl(slugs: readonly string[]): string {
  if (slugs.length === 0) return '/md/index.md';
  const path = [...slugs];
  path[path.length - 1] = `${path[path.length - 1]}.md`;
  return `/md/${path.join('/')}`;
}
