import { site } from '@/lib/site';

/**
 * `out/robots.txt`.
 *
 * Written as a route handler rather than with Next's `robots.ts` metadata
 * convention because that convention can only emit `User-agent`, `Allow`,
 * `Disallow`, `Crawl-delay`, `Sitemap` and `Host`. We need one more line.
 *
 * CONTENT SIGNALS (contentsignals.org)
 * A 2025 convention that splits crawler permission into three distinct uses
 * instead of one all-or-nothing switch: indexing for search, using the page as
 * input to a generated answer, and using it as training data. Public
 * documentation wants the first two: being found, and being quoted correctly,
 * is the entire point of writing it. Training is the one we decline: it is the
 * use with no feedback loop, where a wrong recovery procedure gets frozen into
 * a model and repeated to someone who is trying to move real money.
 *
 * It is a declaration of preference, not an enforcement mechanism, and no
 * vendor has committed to honouring it. It costs one line and it states the
 * position, which is worth more than silence.
 *
 * A static build cannot tell which host serves it, so a copy on another
 * hostname carries this same file. What keeps that copy out of search engines
 * is the `X-Robots-Tag: noindex` that `out/.htaccess` sends for every hostname
 * but the canonical one (`hosting.config.mjs`).
 */
export const revalidate = false;

export function GET(): Response {
  // `Content-Signal` belongs INSIDE a user-agent group. RFC 9309 §2.2 defines
  // only `sitemap` as a valid record outside one, and contentsignals.org's own
  // example places the directive directly under `User-Agent:`. Emitted above the
  // group, the one line this route exists for is likely to be ignored.
  //
  // `/404/` and `/_not-found/` are byte-identical copies of the 404 page that
  // Next emits as ordinary routes, and they answer 200. Nothing links to them;
  // excluding them keeps two soft-404s out of the index.
  const body = `# ${site.title}
# ${site.url}

User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=no
Allow: /
Disallow: /404/
Disallow: /_not-found/

Sitemap: ${site.url}/sitemap.xml
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
