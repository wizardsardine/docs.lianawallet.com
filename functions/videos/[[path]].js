/**
 * Serves byte ranges for the clips.
 *
 * Cloudflare Pages answers a `Range` request for a static file with the whole
 * file and no `Accept-Ranges` header. A browser then cannot seek in a clip, so
 * the progress bar under it no longer moves the playhead. Cloudflare runs this
 * Function for `/videos/*` only. It reads the file from the static assets and
 * answers `206 Partial Content` with the bytes the browser asks for.
 *
 * The headers of `public/_headers` come with the file, and every answer keeps
 * them.
 *
 * `next build` never copies this folder into `out/`. Another host serves byte
 * ranges itself and ignores it.
 */

const SINGLE_RANGE = /^bytes=(\d*)-(\d*)$/;

/**
 * Reads a `Range` header against a file of `size` bytes.
 *
 * Returns the first and last byte to send, `'unsatisfiable'` when the range
 * starts after the end of the file, or `null` when the header is one this
 * Function does not serve (several ranges, another unit, a malformed value):
 * the whole file is the answer then, as RFC 9110 allows.
 */
export function parseRange(header, size) {
  const match = SINGLE_RANGE.exec(header.trim());
  if (!match) return null;
  const [, first, last] = match;
  if (first === '' && last === '') return null;

  // `bytes=-500`: the last 500 bytes.
  if (first === '') {
    const length = Number(last);
    if (length === 0 || size === 0) return 'unsatisfiable';
    return { start: Math.max(size - length, 0), end: size - 1 };
  }

  const start = Number(first);
  if (start >= size) return 'unsatisfiable';
  const end = last === '' ? size - 1 : Math.min(Number(last), size - 1);
  if (start > end) return null;
  return { start, end };
}

export async function onRequest({ request, env }) {
  // The static assets get the request without its range, so their answer is
  // the whole file whatever they make of that header.
  const forwarded = new Headers(request.headers);
  forwarded.delete('Range');
  forwarded.delete('If-Range');
  const asset = await env.ASSETS.fetch(new Request(request, { headers: forwarded }));

  // A missing file, a redirect and `304 Not Modified` pass through as they are.
  if (asset.status !== 200 || asset.headers.has('Content-Encoding')) return asset;

  const headers = new Headers(asset.headers);
  headers.set('Accept-Ranges', 'bytes');

  const range = request.headers.get('Range');
  if (request.method !== 'GET' || range === null) {
    return new Response(asset.body, { status: 200, headers });
  }

  // `If-Range` asks for the range only if the file has not changed.
  const ifRange = request.headers.get('If-Range');
  if (ifRange !== null && ifRange !== asset.headers.get('ETag')) {
    return new Response(asset.body, { status: 200, headers });
  }

  const file = await asset.arrayBuffer();
  const wanted = parseRange(range, file.byteLength);
  if (wanted === null) return new Response(file, { status: 200, headers });

  if (wanted === 'unsatisfiable') {
    headers.set('Content-Range', `bytes */${file.byteLength}`);
    headers.delete('Content-Length');
    return new Response(null, { status: 416, headers });
  }

  const part = file.slice(wanted.start, wanted.end + 1);
  headers.set('Content-Range', `bytes ${wanted.start}-${wanted.end}/${file.byteLength}`);
  headers.set('Content-Length', String(part.byteLength));
  return new Response(part, { status: 206, headers });
}
