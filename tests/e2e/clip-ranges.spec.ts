import { expect, test } from '@playwright/test';
import { onRequest, parseRange } from '../../functions/videos/[[path]].js';

/**
 * The Function that Cloudflare Pages runs for `/videos/*`.
 *
 * `scripts/serve-static.mjs` serves byte ranges itself, so the tests that drive
 * a clip in the browser never reach this code. It is called here directly, with
 * the static assets replaced by a ten-byte file.
 */

const FILE = new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
const CLIP = 'https://docs.example/videos/guides/send/enter-payment.mp4';

function assets(status = 200) {
  const seen: Request[] = [];
  const env = {
    ASSETS: {
      fetch: async (request: Request) => {
        seen.push(request);
        return new Response(status === 200 ? FILE : null, {
          status,
          headers: { 'Content-Type': 'video/mp4', ETag: '"abc"', 'X-Robots-Tag': 'noindex' },
        });
      },
    },
  };
  return { env, seen };
}

function ask(headers: Record<string, string> = {}, method = 'GET') {
  return new Request(CLIP, { method, headers });
}

test.describe('byte ranges for the clips', () => {
  test('reads a Range header against the size of the file', () => {
    expect(parseRange('bytes=2-5', 10)).toEqual({ start: 2, end: 5 });
    expect(parseRange('bytes=0-', 10)).toEqual({ start: 0, end: 9 });
    expect(parseRange('bytes=-3', 10)).toEqual({ start: 7, end: 9 });
    expect(parseRange('bytes=-30', 10)).toEqual({ start: 0, end: 9 });
    expect(parseRange('bytes=4-99', 10)).toEqual({ start: 4, end: 9 });
    expect(parseRange('bytes=10-', 10)).toBe('unsatisfiable');
    expect(parseRange('bytes=-0', 10)).toBe('unsatisfiable');
    expect(parseRange('bytes=5-2', 10)).toBeNull();
    expect(parseRange('bytes=0-1,4-5', 10)).toBeNull();
    expect(parseRange('items=0-1', 10)).toBeNull();
    expect(parseRange('bytes=-', 10)).toBeNull();
  });

  test('answers 206 with the bytes asked for and the headers of the file', async () => {
    const { env, seen } = assets();
    const response = await onRequest({ request: ask({ Range: 'bytes=2-5' }), env });

    expect(response.status).toBe(206);
    expect(response.headers.get('Content-Range')).toBe('bytes 2-5/10');
    expect(response.headers.get('Content-Length')).toBe('4');
    expect(response.headers.get('Accept-Ranges')).toBe('bytes');
    expect(response.headers.get('Content-Type')).toBe('video/mp4');
    expect(response.headers.get('X-Robots-Tag')).toBe('noindex');
    expect([...new Uint8Array(await response.arrayBuffer())]).toEqual([2, 3, 4, 5]);
    expect(seen[0]?.headers.has('Range')).toBe(false);
  });

  test('answers 200 with the whole file when no range is asked for', async () => {
    const { env } = assets();
    const response = await onRequest({ request: ask(), env });

    expect(response.status).toBe(200);
    expect(response.headers.get('Accept-Ranges')).toBe('bytes');
    expect(response.headers.has('Content-Range')).toBe(false);
    expect((await response.arrayBuffer()).byteLength).toBe(10);
  });

  test('answers 416 to a range that starts after the end of the file', async () => {
    const { env } = assets();
    const response = await onRequest({ request: ask({ Range: 'bytes=10-' }), env });

    expect(response.status).toBe(416);
    expect(response.headers.get('Content-Range')).toBe('bytes */10');
  });

  test('sends the whole file when it changed since the range was first asked for', async () => {
    const { env } = assets();
    const changed = await onRequest({
      request: ask({ Range: 'bytes=2-5', 'If-Range': '"old"' }),
      env,
    });
    expect(changed.status).toBe(200);
    expect((await changed.arrayBuffer()).byteLength).toBe(10);

    const same = await onRequest({
      request: ask({ Range: 'bytes=2-5', 'If-Range': '"abc"' }),
      env,
    });
    expect(same.status).toBe(206);
  });

  test('sends the whole file for several ranges at once', async () => {
    const { env } = assets();
    const response = await onRequest({ request: ask({ Range: 'bytes=0-1,4-5' }), env });

    expect(response.status).toBe(200);
    expect((await response.arrayBuffer()).byteLength).toBe(10);
  });

  test('leaves a missing clip and a HEAD request to the static assets', async () => {
    const missing = assets(404);
    const notFound = await onRequest({
      request: ask({ Range: 'bytes=0-1' }),
      env: missing.env,
    });
    expect(notFound.status).toBe(404);
    expect(notFound.headers.has('Accept-Ranges')).toBe(false);

    const { env } = assets();
    const head = await onRequest({ request: ask({ Range: 'bytes=0-1' }, 'HEAD'), env });
    expect(head.status).toBe(200);
    expect(head.headers.get('Accept-Ranges')).toBe('bytes');
  });
});
