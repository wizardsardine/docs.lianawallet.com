/**
 * How a server must answer for `out/`: the headers, the redirects and the
 * content types. This file is the one place they are written.
 *
 * `pnpm build` turns it into `out/.htaccess` (`scripts/write-htaccess.mjs`),
 * which the Apache that serves the site reads, and `pnpm preview`
 * (`scripts/serve-static.mjs`) applies the redirects, the cache rules and the
 * content types from it, so the end-to-end tests check the same rules.
 *
 * The canonical origin is not repeated here: the generator reads it from the
 * build, where `src/lib/site.ts` put it.
 */

/**
 * Sent on every answer, errors and redirects included.
 *
 * Why 'unsafe-inline' rather than a nonce: a nonce has to be unique per
 * response, which needs per-request server logic. A static export has none.
 * Next.js emits an inline RSC payload script and next/font emits inline
 * @font-face styles, so `script-src 'self'` alone would break the page. This is
 * the correct CSP for a static site with no secrets, no user input and no
 * third-party origins. connect-src, img-src and font-src are all locked to
 * 'self', so nothing here can phone home.
 */
export const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  'Permissions-Policy': 'geolocation=(), camera=(), microphone=(), payment=(), usb=()',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; manifest-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests",
};

/**
 * Sent on every answer for a host other than the canonical one, such as a
 * staging copy, so that only the canonical copy is indexed.
 */
export const nonCanonicalHeaders = {
  'X-Robots-Tag': 'noindex',
};

/**
 * `Cache-Control` of a successful answer. The first rule that matches wins: a
 * `prefix` starts the path, a `path` is the whole path. `fallback` covers
 * everything else, so a reader always gets the page of the last deploy.
 */
export const cacheControl = {
  rules: [
    // Hashed filenames. Safe to pin for a year: a new build produces new names.
    { prefix: '/_next/static/', value: 'public, max-age=31536000, immutable' },
    // The search index changes on every build and has no hash in its name.
    { path: '/api/search.json', value: 'public, max-age=3600, must-revalidate' },
  ],
  fallback: 'public, max-age=0, must-revalidate',
};

/**
 * Content type by extension, for every kind of file the build writes. `.md`
 * is the Markdown twin of every page under `/md/`: declared so it renders in
 * the browser rather than downloading, and so an assistant fetching it gets a
 * content type it can act on.
 */
export const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.map': 'application/json; charset=utf-8',
  '.mp4': 'video/mp4',
};

/**
 * A moved page keeps its old address, and its Markdown twin, with a 301.
 *
 * `from` is matched exactly, query string aside. A `from` that ends in `*`
 * matches every path under it, and `:splat` in `to` stands for what `*` matched.
 * The first match wins, so keep exact rules above splat rules.
 *
 * Never add a rule that only adds a trailing slash: the server already
 * redirects `/learn/timelocks` to `/learn/timelocks/`.
 */
export const redirects = [
  // Try Liana on signet moved from Developers to Guides, under Recovery.
  { from: '/developers/signet/', to: '/guides/recovery/signet/', status: 301 },
  { from: '/developers/signet', to: '/guides/recovery/signet/', status: 301 },
  { from: '/md/developers/signet.md', to: '/md/guides/recovery/signet.md', status: 301 },

  // Recover without Liana became Recover in Bitcoin Core.
  {
    from: '/guides/recovery/recover-with-bitcoin-core/',
    to: '/guides/recovery/recover-in-bitcoin-core/',
    status: 301,
  },
  {
    from: '/guides/recovery/recover-with-bitcoin-core',
    to: '/guides/recovery/recover-in-bitcoin-core/',
    status: 301,
  },
  {
    from: '/md/guides/recovery/recover-with-bitcoin-core.md',
    to: '/md/guides/recovery/recover-in-bitcoin-core.md',
    status: 301,
  },

  // Liana Business moved from its own space into Services.
  { from: '/business/', to: '/services/liana-business/', status: 301 },
  { from: '/business', to: '/services/liana-business/', status: 301 },
  {
    from: '/business/add-your-key/',
    to: '/services/liana-business/add-your-key/',
    status: 301,
  },
  {
    from: '/business/add-your-key',
    to: '/services/liana-business/add-your-key/',
    status: 301,
  },
  { from: '/business/faq/', to: '/services/liana-business/faq/', status: 301 },
  { from: '/business/faq', to: '/services/liana-business/faq/', status: 301 },
  { from: '/md/business.md', to: '/md/services/liana-business.md', status: 301 },
  {
    from: '/md/business/add-your-key.md',
    to: '/md/services/liana-business/add-your-key.md',
    status: 301,
  },
  { from: '/md/business/faq.md', to: '/md/services/liana-business/faq.md', status: 301 },
  { from: '/images/business/*', to: '/images/services/liana-business/:splat', status: 301 },
  { from: '/videos/business/*', to: '/videos/services/liana-business/:splat', status: 301 },
];

/**
 * The redirect for a decoded URL path, or null.
 * Shared by the preview server and the tests.
 */
export function findRedirect(path) {
  for (const { from, to, status } of redirects) {
    if (from.endsWith('*')) {
      const prefix = from.slice(0, -1);
      if (path.startsWith(prefix)) {
        return { location: to.replace(':splat', () => path.slice(prefix.length)), status };
      }
    } else if (path === from) {
      return { location: to, status };
    }
  }
  return null;
}

/** The `Cache-Control` of a successful answer for a decoded URL path. */
export function cacheControlFor(path) {
  const rule = cacheControl.rules.find((r) =>
    r.prefix === undefined ? path === r.path : path.startsWith(r.prefix),
  );
  return rule?.value ?? cacheControl.fallback;
}
