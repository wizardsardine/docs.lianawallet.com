import { expect, test } from '@playwright/test';

/**
 * The sidebar scrolls with the browser's own scrollbar (liana.chrome.css,
 * section 2, "Scrolling").
 *
 * In its own file because of the launch option below: Playwright takes it at
 * the top level of a file only, and it starts a browser of its own.
 */

// Playwright starts headless Chromium with `--hide-scrollbars`, so there
// would be no thumb to take hold of. These tests run with the scrollbars a
// reader has.
test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] } });

test.describe('sidebar scrolling', () => {
  test('the list follows the wheel and a drag of the scrollbar thumb', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'the desktop sidebar, at 1440 by 900');
    // Guides is the section whose list is taller than the window.
    await page.goto('/guides/inheritance/');

    const list = page.locator('#nd-sidebar [data-radix-scroll-area-viewport]');
    await expect(list).toBeVisible();
    const measure = () =>
      list.evaluate((el: HTMLElement) => {
        const box = el.getBoundingClientRect();
        return {
          scrollTop: el.scrollTop,
          range: el.scrollHeight - el.clientHeight,
          // A scrollbar that takes room: the browser's own, not an overlay.
          gutter: el.offsetWidth - el.clientWidth,
          // No arrows, so the track is the list's height and the thumb its
          // share of it.
          thumb: (el.clientHeight * el.clientHeight) / el.scrollHeight,
          track: el.clientHeight,
          top: box.top,
          right: box.right,
        };
      });
    const scrollTop = async () => (await measure()).scrollTop;

    const start = await measure();
    expect(start.range, 'the Guides list overflows the window').toBeGreaterThan(100);
    expect(start.gutter, 'the sidebar scrolls with the browser scrollbar').toBeGreaterThan(0);
    // fumadocs draws a scrollbar of its own (Radix ScrollArea). The production
    // build drops the loop that moves its thumb, so it stood still while the
    // list moved. It is not shown.
    await expect(list.locator('~ [data-orientation="vertical"]')).toBeHidden();

    // The wheel, as one continuous gesture: each notch moves the list by its
    // own amount, no more and no less.
    await page.mouse.move(start.right - 120, start.top + 300);
    for (let notch = 1; notch <= 20; notch++) {
      await page.mouse.wheel(0, 10);
      await expect.poll(scrollTop, { message: `wheel notch ${notch}` }).toBe(notch * 10);
    }

    // A drag of the thumb: the list keeps the pointer's pace, down then back
    // up, and ends where it started.
    await list.evaluate((el) => {
      el.scrollTop = 0;
    });
    const x = start.right - start.gutter / 2;
    const y = start.top + start.thumb / 2;
    const perPixel = start.range / (start.track - start.thumb);
    await page.mouse.move(x, y, { steps: 5 });
    await page.mouse.down();
    const positions: number[] = [];
    for (const step of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0]) {
      await page.mouse.move(x, y + step * 10, { steps: 2 });
      const expected = step * 10 * perPixel;
      await expect
        .poll(async () => Math.abs((await scrollTop()) - expected), {
          message: `thumb dragged ${step * 10} px: the list is within 3 px of ${Math.round(expected)}`,
        })
        .toBeLessThanOrEqual(3);
      positions.push(await scrollTop());
    }
    await page.mouse.up();

    // No jump: it only goes down on the way down, and only up on the way up.
    const down = positions.slice(0, 10);
    const up = positions.slice(9);
    expect(down).toEqual([...down].sort((a, b) => a - b));
    expect(up).toEqual([...up].sort((a, b) => b - a));
    expect(positions.at(-1)).toBe(0);
  });
});
