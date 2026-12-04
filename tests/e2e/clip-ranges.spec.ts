import { statSync } from 'node:fs';
import { expect, test } from '@playwright/test';

/**
 * Byte ranges for the clips.
 *
 * A browser seeks in a clip with `Range` requests: without a 206 answer, the
 * progress bar under a clip no longer moves the playhead. Apache answers them
 * for any static file. These tests hold the server behind `pnpm preview` to the
 * same answers, so the tests that drive a clip in the browser run against a
 * host that behaves like the real one.
 */

const CLIP = '/videos/get-started/open-download-window.mp4';
const SIZE = statSync(`out${CLIP}`).size;

test.describe('byte ranges for the clips', () => {
  test.beforeEach(() => {
    test.skip(test.info().project.name !== 'desktop', 'host behaviour, not viewport behaviour');
  });

  test('answers 206 with the bytes asked for', async ({ request }) => {
    const response = await request.get(CLIP, { headers: { Range: 'bytes=0-99' } });

    expect(response.status()).toBe(206);
    expect(response.headers()['content-range']).toBe(`bytes 0-99/${SIZE}`);
    expect(response.headers()['content-length']).toBe('100');
    expect(response.headers()['accept-ranges']).toBe('bytes');
    expect(response.headers()['content-type']).toBe('video/mp4');
    expect((await response.body()).byteLength).toBe(100);
  });

  test('answers the last bytes of the file to a suffix range', async ({ request }) => {
    const response = await request.get(CLIP, { headers: { Range: 'bytes=-10' } });

    expect(response.status()).toBe(206);
    expect(response.headers()['content-range']).toBe(`bytes ${SIZE - 10}-${SIZE - 1}/${SIZE}`);
  });

  test('answers 200 with the whole file when no range is asked for', async ({ request }) => {
    const response = await request.get(CLIP);

    expect(response.status()).toBe(200);
    expect(response.headers()['accept-ranges']).toBe('bytes');
    expect(response.headers()['content-range']).toBeUndefined();
    expect((await response.body()).byteLength).toBe(SIZE);
  });

  test('answers 416 to a range that starts after the end of the file', async ({ request }) => {
    const response = await request.get(CLIP, { headers: { Range: `bytes=${SIZE}-` } });

    expect(response.status()).toBe(416);
    expect(response.headers()['content-range']).toBe(`bytes */${SIZE}`);
  });
});
