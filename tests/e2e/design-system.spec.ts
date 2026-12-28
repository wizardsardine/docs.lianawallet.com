import { expect, test } from '@playwright/test';

/**
 * The design system, asserted.
 *
 * Five checks prove the
 * bridge is wired: background, font, body scale, focus ring, petal. They were
 * written to be run by hand once. Running them on every commit instead is
 * cheap, and each of the five has a specific, silent failure mode: a wrong
 * import order or a stray literal font name breaks them without any error.
 */

test.describe('tokens are actually applied', () => {
  test('the page is the app off-black, not the Fumadocs default', async ({ page }) => {
    await page.goto('/learn/timelocks/');

    const background = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    );
    // #141414, the Liana app's own window background (liana-ui LIGHT_BLACK),
    // in place of pure black. If this reads
    // hsl(0 0% 7%), rgb(18, 18, 18), the bridge did not load and the import
    // order in global.css is wrong.
    expect(background).toBe('rgb(20, 20, 20)');
  });

  test('the theme is dark and there is only one', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/dark/);
    await expect(page.locator('html')).not.toHaveClass(/light/);
  });

  test('body text is Helvetica Neue at 16px / 1.7', async ({ page }) => {
    await page.goto('/learn/timelocks/');

    const p = page.locator('#nd-page .prose p').first();
    const style = await p.evaluate((el) => {
      const c = getComputedStyle(el);
      return {
        family: c.fontFamily,
        size: c.fontSize,
        lineHeight: c.lineHeight,
        color: c.color,
      };
    });

    // next/font/local never registers the family as 'Helvetica Neue'; it emits a
    // generated name plus a metric-matched "… Fallback" entry. Seeing that pair
    // is the proof that `--liana-font-sans` was rebound to `--font-helvetica`.
    // Without the rebind the stack would start at -apple-system and the page
    // would render in Arial, with no error anywhere.
    expect(style.family).toMatch(/Fallback/);
    expect(style.family.split(',')[0]?.trim()).toMatch(/helvetica/i);
    expect(style.family).not.toMatch(/^Inter/);

    // 16px / 1.7: the documentation scale. The titles sit one step under
    // the site scale and the body stays at 16 px. See `--l-doc-text-*`.
    expect(style.size).toBe('16px');
    expect(Number.parseFloat(style.lineHeight)).toBeCloseTo(27.2, 1);

    // rgb(255 255 255 / .85), the body colour of the site's own article styles.
    expect(style.color).toBe('rgba(255, 255, 255, 0.85)');
  });

  test('headings use the article scale, not the marketing scale', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'the scale steps down on mobile');
    await page.goto('/learn/timelocks/');

    // h1 is the page title, rendered outside .prose. 34 px, the documentation
    // scale: the site's 56 px article title is a landing-page size, and on a
    // documentation page it dwarfs the description it sits above.
    const h1 = page.locator('#nd-page h1').first();
    expect(await h1.evaluate((el) => getComputedStyle(el).fontSize)).toBe('34px');

    const h2 = page.locator('#nd-page .prose h2').first();
    const style = await h2.evaluate((el) => {
      const c = getComputedStyle(el);
      return { size: c.fontSize, weight: c.fontWeight, color: c.color };
    });

    // 22 px. Six 32 px h2s in a 900 px column read as a stack of banners.
    expect(style.size).toBe('22px');
    expect(style.weight).toBe('600');
    expect(style.color).toBe('rgb(255, 255, 255)');
  });

  test('a heading that is also a link still looks like a heading', async ({ page }) => {
    // fumadocs-ui wraps every heading in an anchor. Left to the body-link rule
    // it renders in accent green with an underline, which turns a page into a
    // wall of links and blows the "accent is rare" budget on its own.
    await page.goto('/learn/timelocks/');

    const h2 = page.locator('#nd-page .prose h2').first();
    const inner = h2.locator('a').first();
    const style = await inner.evaluate((el) => {
      const c = getComputedStyle(el);
      return { color: c.color, decoration: c.textDecorationLine };
    });

    expect(style.color).toBe('rgb(255, 255, 255)');
    expect(style.decoration).toBe('none');
  });

  test('MDX cards are surfaces, not underlined links', async ({ page }) => {
    // The typography plugin underlines every anchor inside the prose, so a grid
    // of <Cards> came out fully underlined, title and description both.
    await page.goto('/learn/timelocks/');

    const card = page.locator('#nd-page .prose a[data-card]').first();
    await expect(card).toBeVisible();
    expect(await card.evaluate((el) => getComputedStyle(el).textDecorationLine)).toBe('none');
  });

  test('code blocks: plain radius; callouts: petal; no shadow', async ({ page }) => {
    await page.goto('/learn/timelocks/');

    // The figure is what the reader sees: it clips the pre inside it.
    const figure = page.locator('#nd-page figure:has(pre)').first();
    const fig = await figure.evaluate((el) => {
      const c = getComputedStyle(el);
      return { radius: c.borderRadius, shadow: c.boxShadow };
    });
    // Not a brand surface: the same plain radius as screenshot frames.
    expect(fig.radius).toBe('16px');
    expect(fig.shadow).toBe('none');

    const callout = page.locator('#nd-page [data-callout]').first();
    const co = await callout.evaluate((el) => {
      const c = getComputedStyle(el);
      return { radius: c.borderRadius, shadow: c.boxShadow };
    });
    // A callout takes the petal of the cards.
    expect(co.radius).toBe('16px 2px');
    // DESIGN.md: no drop shadow in the dark theme, ever.
    expect(co.shadow).toBe('none');
  });

  test('the petal is on brand surfaces and off everything else', async ({ page }) => {
    await page.goto('/');

    // A navigation card: two opposite corners rounded, two square.
    const card = page.locator('a.liana-card').first();
    expect(await card.evaluate((el) => getComputedStyle(el).borderRadius)).toBe('16px 2px');

    // Inline code stays symmetric: over five characters an asymmetric radius
    // reads as a rendering fault.
    await page.goto('/learn/timelocks/');
    const code = page.locator('#nd-page .prose :not(pre) > code').first();
    expect(await code.evaluate((el) => getComputedStyle(el).borderRadius)).toBe('6px');
  });

  test('the floating copy button sits on the first line, clear of the code', async ({
    page,
  }) => {
    // One block of one line, one whose lines run past the frame: the button is
    // centred on the first line, and the scrolling code ends where its plate
    // starts, at the start and at the end of the scroll. Both projects run it:
    // the touch button is larger.
    const cases: [string, string][] = [
      ['/developers/reproducible-builds/', 'sudo -i'],
      ['/developers/build-from-source/', 'sudo apt install build-essential'],
    ];
    for (const [url, text] of cases) {
      await page.goto(url);
      const figure = page.locator('#nd-page figure:has(pre)', { hasText: text }).first();
      for (const end of [false, true]) {
        const m = await figure.evaluate((f, end) => {
          const code = f.lastElementChild as HTMLElement;
          code.scrollLeft = end ? code.scrollWidth : 0;
          const plate = (f.querySelector('button') as HTMLElement).parentElement as HTMLElement;
          const line = f.querySelector('pre .line') as HTMLElement;
          const p = plate.getBoundingClientRect();
          const l = line.getBoundingClientRect();
          const c = code.getBoundingClientRect();
          const lh = Number.parseFloat(getComputedStyle(line).lineHeight);
          return {
            centre: p.top + p.height / 2 - (l.top + lh / 2),
            overlap: c.left + code.clientLeft + code.clientWidth - p.left,
          };
        }, end);
        expect(Math.abs(m.centre), `${text}: centred on the first line`).toBeLessThanOrEqual(
          0.5,
        );
        expect(m.overlap, `${text}: no code under the button`).toBeLessThanOrEqual(0);
      }
    }
  });

  test('table cells have no radius', async ({ page }) => {
    await page.goto('/learn/timelocks/');
    const cell = page.locator('#nd-page table td').first();
    expect(await cell.evaluate((el) => getComputedStyle(el).borderRadius)).toBe('0px');
  });

  test('a search result has the style of DESIGN.md, not the default one', async ({ page }) => {
    // The rules follow the markup of fumadocs' dialog, and 16.19 changed it:
    // they matched nothing any more, and the matched words turned green and
    // underlined, like links. This fails the next time the markup moves.
    await page.goto('/');
    await page.keyboard.press('ControlOrMeta+k');
    await page.getByPlaceholder('Search').fill('coldcard');
    const passage = page.locator('#fd-search-list [role="option"] .prose p').nth(2);
    await expect(passage).toBeVisible({ timeout: 10_000 });

    const style = await passage.evaluate((el) => {
      const match = getComputedStyle(el, '::highlight(fd-search)');
      const lines = getComputedStyle(el).webkitLineClamp;
      return { lines, color: match.color, underline: match.textDecorationLine };
    });
    expect(['3', '4']).toContain(style.lines);
    expect(style.color).toBe('rgb(255, 255, 255)');
    expect(style.underline).toBe('none');
  });

  test('the accent is rare', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'measured once is enough');
    await page.goto('/learn/timelocks/');

    // The accent stays rare (DESIGN.md): it occupies less than 10% of the
    // visible surface. Approximated by summing the area of elements painted with it.
    const ratio = await page.evaluate(() => {
      const accent = 'rgb(0, 255, 102)';
      let painted = 0;
      for (const el of Array.from(document.querySelectorAll<HTMLElement>('body *'))) {
        const c = getComputedStyle(el);
        if (c.backgroundColor !== accent) continue;
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) painted += r.width * r.height;
      }
      return painted / (window.innerWidth * window.innerHeight);
    });

    expect(ratio).toBeLessThan(0.1);
  });
});

test.describe('accessibility', () => {
  test('the skip link is the first focusable element and becomes visible', async ({ page }) => {
    await page.goto('/learn/timelocks/');

    await page.keyboard.press('Tab');
    const skip = page.locator('.liana-skip-link');
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
  });

  test('there is one skip link, not two in a row', async ({ page }) => {
    await page.goto('/learn/timelocks/');
    await expect(page.getByRole('link', { name: /skip to content/i })).toHaveCount(1);
  });

  test('the skip link has a target on every kind of page', async ({ page }) => {
    // `#nd-page` is rendered by DocsPage. The landing page and the 404 are not
    // documentation pages, so without an explicit target the link was a no-op
    // there: the hash changed, focus stayed put, and the next Tab returned the
    // reader to the top of the chrome.
    for (const path of ['/', '/learn/timelocks/', '/this/does/not/exist/']) {
      await page.goto(path);
      const target = page.locator('#nd-page');
      await expect(target, path).toHaveCount(1);
      // Focusable, so a screen reader's virtual cursor actually moves.
      expect(await target.getAttribute('tabindex'), path).toBe('-1');
    }
  });

  test('every page exposes exactly one main landmark', async ({ page }) => {
    for (const path of ['/', '/learn/timelocks/']) {
      await page.goto(path);
      const mains = await page.evaluate(
        () => document.querySelectorAll('main, [role="main"]').length,
      );
      expect(mains, path).toBe(1);
    }
  });

  test('the table of contents keeps its own scale and active state', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'the outline is a popover on mobile');
    await page.goto('/learn/timelocks/');

    // fumadocs puts `class="prose"` on every outline anchor. An unscoped `.prose`
    // rule therefore reformatted the whole table of contents to 17 px and painted
    // active and inactive entries the same colour, leaving a 4 px dot as the only
    // "you are here" signal.
    // An outline entry reads at the sidebar's size, 14 px: it is navigation.
    const first = page.locator('#nd-toc a').first();
    expect(await first.evaluate((el) => getComputedStyle(el).fontSize)).toBe('14px');

    const colours = await page.locator('#nd-toc a').evaluateAll((els) =>
      els.map((el) => ({
        active: el.getAttribute('data-active'),
        color: getComputedStyle(el).color,
      })),
    );
    const active = colours.find((c) => c.active === 'true');
    const inactive = colours.find((c) => c.active !== 'true');
    expect(active, 'no active outline entry').toBeDefined();
    expect(active?.color).not.toBe(inactive?.color);
  });

  test('the sidebar is separated by a real rule', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'the sidebar is a drawer on mobile');
    await page.goto('/learn/timelocks/');

    // `border-color` on its own paints nothing: the width has to be declared.
    const width = await page
      .locator('#nd-sidebar')
      .evaluate((el) => getComputedStyle(el).borderInlineEndWidth);
    expect(Number.parseFloat(width)).toBeGreaterThan(0);
  });

  test('body text is bounded to a readable measure', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'the column is narrower than the measure');
    await page.goto('/learn/timelocks/');

    const width = await page
      .locator('#nd-page .prose > p')
      .first()
      .evaluate((el) => el.getBoundingClientRect().width);

    // 72ch of Helvetica Neue at 17 px lands well under 800 px. An earlier rule
    // selected `#nd-page article`, which does not exist (`#nd-page` IS the
    // article), so body text ran the full 900 px column.
    expect(width).toBeLessThan(800);
  });

  test('focus is a 2px accent ring, offset 2px, on every control', async ({ page }) => {
    // The least negotiable rule in the design system: both source references
    // (the website and the app) fail it, so it is redefined here and must hold.
    // Checked on one control of each kind: a card, a button, a nav link.
    await page.goto('/');

    // One real key press first. `:focus-visible` is modality-dependent: on a
    // touch-emulating context Chromium treats a programmatic `focus()` as a
    // pointer focus and draws no ring at all, so without this the assertion
    // measures the initial value of `outline` and reports it as a 3 px failure.
    // `:visible` matters for the same reason: the header's Download button is
    // in the DOM below `lg` but inside a hidden container.
    await page.keyboard.press('Tab');

    // The card is on the home page. The button is on the 404, the one page whose
    // body carries one at every viewport.
    for (const [path, selector] of [
      ['/', 'a.liana-card:visible'],
      ['/this/does/not/exist/', '#nd-page .liana-btn-primary:visible'],
    ] as const) {
      await page.goto(path);
      await page.keyboard.press('Tab');
      const el = page.locator(selector).first();
      await el.focus();

      const ring = await el.evaluate((node) => {
        const c = getComputedStyle(node);
        return {
          width: c.outlineWidth,
          style: c.outlineStyle,
          color: c.outlineColor,
          offset: c.outlineOffset,
        };
      });

      expect(ring.width, selector).toBe('2px');
      expect(ring.style, selector).toBe('solid');
      expect(ring.color, selector).toBe('rgb(0, 255, 102)');
      expect(ring.offset, selector).toBe('2px');
    }

    // And on a body link inside the prose, which is styled by a different rule.
    await page.goto('/learn/timelocks/');
    await page.keyboard.press('Tab');
    const link = page.locator('#nd-page .prose a').first();
    await link.focus();
    const ring = await link.evaluate((node) => {
      const c = getComputedStyle(node);
      return { width: c.outlineWidth, color: c.outlineColor };
    });
    expect(ring.width).toBe('2px');
    expect(ring.color).toBe('rgb(0, 255, 102)');
  });

  test('the page has one h1 and no skipped heading levels', async ({ page }) => {
    await page.goto('/get-started/verify-your-download/');

    const levels = await page.evaluate(() =>
      Array.from(
        document.querySelectorAll('#nd-page h1, #nd-page h2, #nd-page h3, #nd-page h4'),
      ).map((h) => Number(h.tagName[1])),
    );

    expect(levels.filter((l) => l === 1)).toHaveLength(1);
    for (let i = 1; i < levels.length; i++) {
      const previous = levels[i - 1] ?? 1;
      const current = levels[i] ?? 1;
      expect(current - previous, `heading jump at index ${i}`).toBeLessThanOrEqual(1);
    }
  });

  test('every icon-only control has an accessible name', async ({ page }) => {
    await page.goto('/learn/timelocks/');

    const unnamed = await page.evaluate(() =>
      Array.from(document.querySelectorAll('button, a'))
        .filter((el) => {
          const text = (el.textContent ?? '').trim();
          const label = el.getAttribute('aria-label') ?? el.getAttribute('title') ?? '';
          const labelled = el.getAttribute('aria-labelledby');
          const hasSvg = el.querySelector('svg') !== null;
          return hasSvg && !text && !label && !labelled;
        })
        .map((el) => el.outerHTML.slice(0, 120)),
    );

    expect(unnamed).toEqual([]);
  });

  test('every image carries an alt attribute', async ({ page }) => {
    await page.goto('/');
    const missing = await page.evaluate(() =>
      Array.from(document.querySelectorAll('img'))
        .filter((img) => !img.hasAttribute('alt'))
        .map((img) => img.getAttribute('src') ?? '(no src)'),
    );
    expect(missing).toEqual([]);
  });

  test('reduced motion neutralises transitions', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');

    const duration = await page
      .locator('a.liana-card')
      .first()
      .evaluate((el) => getComputedStyle(el).transitionDuration);

    expect(Number.parseFloat(duration)).toBeLessThan(0.05);
  });
});

test.describe('responsive', () => {
  for (const width of [320, 375, 768, 1024, 1440, 1920]) {
    test(`no horizontal scroll at ${width}px`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== 'desktop', 'viewport is driven explicitly here');
      await page.setViewportSize({ width, height: 900 });

      for (const path of [
        '/',
        '/learn/timelocks/',
        '/devices/',
        '/get-started/verify-your-download/',
        '/services/liana-business/add-your-key/',
      ]) {
        await page.goto(path);
        const overflows = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        );
        expect(overflows, `${path} at ${width}px`).toBe(false);
      }
    });
  }
});
