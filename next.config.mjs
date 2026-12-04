import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/**
 * The whole deployment story of this site rests on three lines below.
 *
 * `output: 'export'` produces a directory of plain files in `out/`. No Node
 * process, no adapter, no vendor runtime. The same artefact is what Cloudflare
 * serves today and what an nginx or Caddy on Wizardsardine's own server will
 * serve tomorrow.
 *
 * A documentation site is the one kind of app that loses nothing here: MDX is
 * compiled at build time, search runs in the browser, and there is no auth, no
 * database and no per-request logic. What we do give up permanently: ISR,
 * request-reading route handlers, middleware, `next.config` redirects/headers,
 * server actions, and the default `next/image` loader. Redirects and headers
 * move to `public/_headers` and `public/_redirects` (Cloudflare) and to the
 * server config (self-hosted), where they are portable.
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
   * `/learn/timelocks/`. Every host resolves that identically: Cloudflare's
   * `force-trailing-slash`, nginx's `index` handling with `try_files $uri $uri/`,
   * and Caddy's `file_server` all agree without a single rewrite rule.
   *
   * `false` would export `learn/timelocks.html`, which nginx only finds with a
   * per-prefix `rewrite`. Flipping this after launch changes every canonical
   * URL, so it is decided now, before the first public deploy.
   */
  trailingSlash: true,

  /**
   * The default image loader optimises on demand, which needs a server.
   * Images are therefore optimised at authoring time: same rule on every host,
   * rather than a Cloudflare feature we would lose on the move.
   */
  images: { unoptimized: true },

  reactStrictMode: true,
};

export default withMDX(nextConfig);
