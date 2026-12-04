#!/usr/bin/env node
/**
 * serve-static: serve `out/` exactly the way production will.
 *
 * WHY NOT `next start`
 * `next start` refuses to run against `output: 'export'`, and there is nothing
 * for it to do: the build already produced plain files. What is worth having
 * instead is a server that reproduces the *hosting contract* of the Apache that
 * serves the site through `out/.htaccess`, so a URL that works here works there:
 *
 *   · `trailingSlash: true`: `/learn/timelocks/` resolves to
 *     `out/learn/timelocks/index.html`
 *   · a 308 that adds the missing slash, rather than a 404
 *   · the redirects, the `Cache-Control` rules and the content types of
 *     `hosting.config.mjs`, the file `out/.htaccess` is generated from
 *   · unknown paths render `out/404.html` with a 404 status
 *   · `.htaccess` is never served as content
 *   · a `Range` request gets its bytes (206), so a clip can be sought: without
 *     it Chromium cannot move a video's playhead, and the clip progress bar
 *     would be tested against a host that does not exist
 *
 * The security headers are left to the real server: `upgrade-insecure-requests`
 * would send the browser to https on this plain-http server.
 *
 * Zero dependencies, on purpose. A preview server that pulls a package from the
 * network is one more thing that can break offline, and this is the tool you
 * reach for precisely when you are checking that the build stands on its own.
 *
 *     pnpm preview            # http://localhost:3000
 *     PORT=4000 pnpm preview
 */

import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { basename, extname, join, normalize, relative, resolve, sep } from 'node:path';
import { cacheControlFor, contentTypes, findRedirect } from '../hosting.config.mjs';

const ROOT = resolve(import.meta.dirname, '..', 'out');
const PORT = Number(process.env.PORT ?? 3000);

/** The server's own file. Never content: Apache denies `.ht*` too. */
const CONTROL_FILES = new Set(['/.htaccess']);

if (!existsSync(ROOT)) {
  console.error('\n  serve-static: out/ not found. Run `pnpm build` first.\n');
  process.exit(1);
}

/**
 * Percent-decode a URL path, or null if it is malformed.
 *
 * `decodeURIComponent` throws on `%zz` or a bare `%`. Left unhandled inside the
 * request listener that throw is uncaught and takes the process down, which in
 * practice means one stray request kills a Playwright run mid-suite.
 */
function decodePath(pathname) {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return null;
  }
}

/** Resolve an already-decoded URL path to a file inside `out/`, or null. */
function resolveFile(decoded) {
  // Reject anything that escapes the root once normalised.
  const safe = normalize(decoded).replace(/^(\.\.[/\\])+/, '');
  const target = join(ROOT, safe);
  if (!target.startsWith(ROOT + sep) && target !== ROOT) return null;

  if (existsSync(target)) {
    const stat = statSync(target);
    if (stat.isFile()) return target;
    if (stat.isDirectory()) {
      const index = join(target, 'index.html');
      if (existsSync(index)) return index;
    }
  }
  return null;
}

/**
 * The one byte range a `Range` header asks for, or null for the whole file.
 * `{ unsatisfiable: true }` when it starts past the end. A browser asks for a
 * single range when it seeks a video; a list of ranges is answered whole, as
 * the specification allows.
 */
function parseRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header ?? '');
  if (!match || (match[1] === '' && match[2] === '')) return null;
  let start;
  let end;
  if (match[1] === '') {
    // `bytes=-500`: the last 500 bytes.
    start = Math.max(size - Number(match[2]), 0);
    end = size - 1;
  } else {
    start = Number(match[1]);
    end = match[2] === '' ? size - 1 : Math.min(Number(match[2]), size - 1);
  }
  // `bytes=5-2` is not a valid range: the whole file, as Apache answers.
  if (start > end && start < size) return null;
  if (start >= size || start > end) return { unsatisfiable: true };
  return { start, end };
}

function send(req, res, status, file, extraHeaders = {}) {
  const type = contentTypes[extname(file)] ?? 'application/octet-stream';
  const path = `/${relative(ROOT, file).split(sep).join('/')}`;
  const headers = {
    'Content-Type': type,
    'Cache-Control': cacheControlFor(status === 200 ? path : '/404.html'),
    'X-Content-Type-Options': 'nosniff',
    'Accept-Ranges': 'bytes',
    ...extraHeaders,
  };

  const { size } = statSync(file);
  const range = status === 200 ? parseRange(req.headers.range, size) : null;
  if (range?.unsatisfiable) {
    res.writeHead(416, { ...headers, 'Content-Range': `bytes */${size}` }).end();
    return;
  }
  if (range) {
    res.writeHead(206, {
      ...headers,
      'Content-Range': `bytes ${range.start}-${range.end}/${size}`,
      'Content-Length': range.end - range.start + 1,
    });
    if (req.method === 'HEAD') res.end();
    else createReadStream(file, { start: range.start, end: range.end }).pipe(res);
    return;
  }

  res.writeHead(status, { ...headers, 'Content-Length': size });
  if (req.method === 'HEAD') res.end();
  else createReadStream(file).pipe(res);
}

const server = createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end('Method Not Allowed\n');
    return;
  }

  // `new URL` throws on a request target such as `//`, which has no host to
  // read. Uncaught, it would take the process down like a bad `%zz`.
  let url;
  try {
    url = new URL(req.url ?? '/', `http://localhost:${PORT}`);
  } catch {
    res.writeHead(400).end('Bad Request\n');
    return;
  }
  const { pathname, search } = url;

  const decoded = decodePath(pathname);
  if (decoded === null) {
    res.writeHead(400).end('Bad Request\n');
    return;
  }

  // Compared AFTER decoding: `/%2Ehtaccess` decodes to `/.htaccess`, and
  // matching on the raw path would hand the whole file, CSP included, to anyone
  // who percent-encoded one character.
  if (CONTROL_FILES.has(decoded)) {
    res.writeHead(404).end('Not Found\n');
    return;
  }

  // A moved page, before anything is looked up, as Apache does.
  const moved = findRedirect(decoded);
  if (moved) {
    // Encoded again, as Apache does: a raw `€` or CRLF in a header would throw.
    res.writeHead(moved.status, { Location: `${encodeURI(moved.location)}${search}` }).end();
    return;
  }

  // `trailingSlash: true`: the slashed form is canonical, so a path that names
  // a directory, `/changelog/6.0` included, must REDIRECT rather than serve the
  // index. This has to happen before resolution, otherwise `/learn/timelocks`
  // renders happily here and 308s in production, the exact class of difference
  // this server exists to eliminate. It matches the 308 of `out/.htaccess`.
  //
  // The query string rides along, as it does on both of those hosts.
  if (!decoded.endsWith('/') && resolveFile(`${decoded}/`)) {
    res.writeHead(308, { Location: `${pathname}/${search}` }).end();
    return;
  }

  // Checked on the resolved file too: `/x/..%2F.htaccess` names it without
  // matching the path above.
  const file = resolveFile(decoded);
  if (file && basename(file) !== '.htaccess') {
    send(req, res, 200, file);
    return;
  }

  const notFound = join(ROOT, '404.html');
  if (existsSync(notFound)) {
    send(req, res, 404, notFound);
    return;
  }
  res.writeHead(404).end('Not Found\n');
});

server.listen(PORT, () => {
  console.log(`\n  Serving out/ the way production will: http://localhost:${PORT}\n`);
});
