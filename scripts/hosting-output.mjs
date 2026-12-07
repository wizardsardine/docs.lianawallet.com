/**
 * hosting-output: what the server config generators share, `write-htaccess.mjs`
 * and `write-nginx.mjs`. Both read `hosting.config.mjs` against the build in
 * `out/` and fail the same way on the same mistakes.
 */

import { existsSync, readFileSync, statSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { redirects } from '../hosting.config.mjs';

export const OUT = resolve(import.meta.dirname, '..', 'out');

/** Stops the generator that runs, named in the message. */
export function fail(message) {
  console.error(`\n  ${basename(process.argv[1], '.mjs')}: ${message}\n`);
  process.exit(1);
}

/** The content types the server compresses. */
export const COMPRESSED_TYPES = [
  'text/html',
  'text/plain',
  'text/markdown',
  'text/css',
  'text/javascript',
  'application/json',
  'application/xml',
  'image/svg+xml',
];

/** A string as a literal inside a regular expression. */
export const literal = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The canonical host name, as `src/lib/site.ts` gave it to the build. */
export function canonicalHostname() {
  if (!existsSync(join(OUT, 'robots.txt')))
    fail('out/robots.txt not found. Run `next build` first.');
  const sitemap = /^Sitemap:\s*(\S+)\s*$/m.exec(
    readFileSync(join(OUT, 'robots.txt'), 'utf8'),
  )?.[1];
  if (!sitemap) fail('out/robots.txt has no Sitemap line to read the canonical origin from.');
  return new URL(sitemap).hostname;
}

/** The characters a path of a rule may hold, so it reads the same in any server config. */
export const PLAIN_PATH = /^\/[A-Za-z0-9/._-]*$/;

/** Whether the build serves a path with a 200. */
function served(path) {
  const file = join(OUT, path);
  if (path.endsWith('/')) return existsSync(join(file, 'index.html'));
  return existsSync(file) && statSync(file).isFile();
}

/** Fails on a redirect that is not one, or that points to a page the build did not write. */
export function checkRedirects() {
  for (const { from, to, status } of redirects) {
    if (![301, 302, 307, 308].includes(status))
      fail(`${from}: status ${status} is not a redirect.`);
    if (from.endsWith('*') !== to.includes(':splat')) {
      fail(`${from}: a splat rule needs \`*\` in from and \`:splat\` in to.`);
    }
    if (
      !PLAIN_PATH.test(from.replace(/\*$/, '')) ||
      !PLAIN_PATH.test(to.replace(':splat', ''))
    ) {
      fail(`${from} -> ${to}: only letters, digits and / . _ - in a redirect path.`);
    }
    if (!to.includes(':splat') && !served(to))
      fail(`${from} -> ${to}: the build has no such page.`);
  }
}
