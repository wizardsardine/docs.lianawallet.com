import { execFileSync } from 'node:child_process';
import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** The commit the build comes from. Nix has no `.git` to ask: it sets `DOCS_COMMIT`. */
function commit() {
  const git = (...args) =>
    execFileSync('git', args, {
      cwd: import.meta.dirname,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  try {
    return (
      process.env.DOCS_COMMIT ||
      git('rev-parse', 'HEAD') + (git('status', '--porcelain') && '-dirty')
    );
  } catch {
    return 'unknown';
  }
}

/**
 * The whole deployment story of this site rests on three lines below.
 *
 * `output: 'export'` produces a directory of plain files in `out/`. No Node
 * process, no adapter, no vendor runtime: any Apache that honours
 * `.htaccess` serves it as it is.
 *
 * A documentation site is the one kind of app that loses nothing here: MDX is
 * compiled at build time, search runs in the browser, and there is no auth, no
 * database and no per-request logic. What we do give up permanently: ISR,
 * request-reading route handlers, middleware, `next.config` redirects/headers,
 * server actions, and the default `next/image` loader. Redirects and headers
 * live in `hosting.config.mjs`, which the build turns into `out/.htaccess`.
 *
 * @type {import('next').NextConfig}
 */
const nextConfig = {
  /**
   * Not under `next dev`. With `output: 'export'` the dev server refuses any
   * address that `generateStaticParams()` did not list, with a runtime error
   * instead of the 404 page, so the 404 could not be seen while developing.
   * `next build` always exports.
   */
  output: process.env.NODE_ENV === 'development' ? undefined : 'export',

  /**
   * Pin the workspace root to this directory.
   *
   * Turbopack walks upwards looking for a lockfile to infer the root. On a
   * developer machine with a stray `pnpm-lock.yaml` in the home directory it
   * picks that instead, and then resolves everything from the wrong place. An
   * explicit root makes the build identical on a laptop and on a CI runner.
   */
  turbopack: { root: import.meta.dirname },

  /**
   * Load-bearing, and expensive to change later.
   *
   * `true` exports `out/learn/timelocks/index.html` and links to
   * `/learn/timelocks/`. Apache serves a folder's `index.html` on its own,
   * and `out/.htaccess` only adds the redirect of `/learn/timelocks`.
   *
   * `false` would export `learn/timelocks.html`, which a server only finds with
   * a rewrite per page. Flipping this after launch changes every canonical
   * URL, so it is decided now, before the first public deploy.
   */
  trailingSlash: true,

  /**
   * The default image loader optimises on demand, which needs a server.
   * Images are therefore optimised at authoring time: same rule on every host,
   * rather than a feature of one host that we would lose on the move.
   */
  images: { unoptimized: true },

  reactStrictMode: true,

  /** Seven characters of the hash, for the legal bar. Inlined at build time. */
  env: { SHORT_COMMIT: commit().replace(/^([0-9a-f]{7})[0-9a-f]+/, '$1') },
};

export default withMDX(nextConfig);
