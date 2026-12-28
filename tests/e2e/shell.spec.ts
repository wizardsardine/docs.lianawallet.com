import { expect, test } from '@playwright/test';
import { devices } from '../../src/lib/devices';

/**
 * The chrome: header, navbar tabs, sidebar, table of contents, pagination.
 *
 * These assertions encode DESIGN.md. When one fails it
 * is either a regression or a deliberate design change, and a deliberate change
 * should update the design system first, then this file.
 */

test.describe('landing page', () => {
  test('states what the site is and offers both entrances', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/Liana Documentation/);

    const h1 = page.getByRole('heading', { level: 1 });
    await expect(h1).toHaveText('Liana documentation');
    // 34 px on desktop, 28 below 768: the display scale, not a Tailwind
    // arbitrary value that silently resolved to a colour and left the title at
    // body size.
    const size = Number.parseFloat(await h1.evaluate((el) => getComputedStyle(el).fontSize));
    expect(size).toBeGreaterThanOrEqual(28);

    // Same column and same outline as every documentation page.
    const column = await page.locator('#nd-page h1').evaluate((el) => el.clientWidth);
    expect(column).toBeLessThanOrEqual(640);
    if (test.info().project.name === 'desktop') {
      await expect(page.locator('#nd-toc')).toContainText('Browse by section');
    }
  });

  test('lists all seven sections, each as a whole-card link', async ({ page }) => {
    await page.goto('/');

    const cards = page.locator('#browse-by-section + .liana-cards a.liana-card');
    await expect(cards).toHaveCount(7);

    for (const name of [
      'Get started',
      'Guides',
      'Signing devices',
      'Services',
      'Learn',
      'Developers',
      'Changelog',
    ]) {
      await expect(page.locator('a.liana-card', { hasText: name }).first()).toBeVisible();
    }
  });

  test('makes exactly one card stand out: Get started', async ({ page }) => {
    // More than one accented card per screen means none of them is.
    await page.goto('/');
    const accented = page.locator('a.liana-card--accent');
    await expect(accented).toHaveCount(1);
    await expect(accented).toContainText('Get started');
  });

  test('offers the way to recovery before the sections', async ({ page }) => {
    // The reader who comes here in a hurry sees it without scrolling.
    await page.goto('/');
    const recover = page.locator('#nd-page').getByRole('link', { name: 'Recover a wallet' });
    await expect(recover).toBeInViewport({ ratio: 1 });
    const box = await recover.boundingBox();
    const sections = await page.locator('#browse-by-section').boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(44);
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThan(sections?.y ?? 0);

    await recover.click();
    await expect(page).toHaveURL(/\/guides\/recovery\/$/);
  });

  test('lists the seven sections as ordinary sidebar entries', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop');
    await page.goto('/');
    const entries = page.locator('#nd-sidebar .liana-home-nav a');
    await expect(entries).toHaveCount(7);
    await expect(entries.last()).toHaveText('Changelog');
    // The fallback tree of collapsed groups is hidden while this list shows.
    await expect(page.locator('#nd-sidebar button[data-state]:visible')).toHaveCount(0);
  });
});

test.describe('sidebar foot', () => {
  test('carries the community links at every width', async ({ page }, testInfo) => {
    await page.goto('/learn/timelocks/');
    let foot = page.locator('#nd-sidebar .liana-community');
    if (testInfo.project.name === 'mobile') {
      await page.locator('#nd-subnav button[aria-controls="nd-sidebar-mobile"]').click();
      foot = page.locator('#nd-sidebar-mobile .liana-community');
    }
    for (const name of ['Telegram', 'Discord', 'GitHub']) {
      const link = foot.getByRole('link', { name });
      await expect(link).toBeVisible();
      const box = await link.boundingBox();
      expect(box?.width ?? 0).toBeGreaterThanOrEqual(32);
    }
  });
});

test.describe('header', () => {
  test('is sticky, opaque and unblurred', async ({ page }) => {
    await page.goto('/learn/timelocks/');

    const header = page.locator('#nd-subnav');
    await expect(header).toBeVisible();

    const style = await header.evaluate((el) => {
      const c = getComputedStyle(el);
      return {
        position: c.position,
        background: c.backgroundColor,
        // The page background token, resolved, so the assertion follows the
        // palette rather than pinning one hex.
        page: getComputedStyle(document.documentElement).getPropertyValue('--l-bg').trim(),
        backdropFilter: c.backdropFilter,
      };
    });

    expect(style.position).toBe('sticky');
    // The page background, fully opaque, not `bg-fd-background/80`.
    const opaque = await page.evaluate((token) => {
      const probe = document.createElement('div');
      probe.style.backgroundColor = token;
      document.body.append(probe);
      const resolved = getComputedStyle(probe).backgroundColor;
      probe.remove();
      return resolved;
    }, style.page);
    expect(style.background).toBe(opaque);
    expect(style.background).toMatch(/^rgb\(/);
    // No background blur: it is an effect that exists nowhere in the product.
    expect(style.backdropFilter).toBe('none');
  });

  test('carries the Liana brand mark linking home', async ({ page }) => {
    await page.goto('/learn/timelocks/');
    await expect(page.locator('#nd-subnav').getByRole('img', { name: 'Liana' })).toBeVisible();
  });

  test('is one row of 48 px, and the layout offsets follow it', async ({ page }) => {
    await page.goto('/learn/timelocks/');

    // One row, not the two (56 + 40) fumadocs stacks. Everything sticky below
    // reads the same `--fd-header-height`, so the sidebar and the outline start
    // exactly where the header ends.
    const header = page.locator('#nd-subnav');
    expect((await header.boundingBox())?.height).toBe(48);
    expect(await header.locator('[data-header-body]').count()).toBe(1);

    if (test.info().project.name === 'desktop') {
      expect((await page.locator('#nd-sidebar').boundingBox())?.y).toBe(48);
      expect((await page.locator('#nd-toc').boundingBox())?.y).toBe(48);
    }

    // A followed anchor lands below the header, never under it.
    await page.goto('/learn/timelocks/#the-clock-is-per-coin');
    const heading = page.locator('#the-clock-is-per-coin');
    await expect(heading).toBeInViewport();
    expect((await heading.boundingBox())?.y).toBeGreaterThanOrEqual(48);
  });

  test('puts the tabs right of the brand, then Search and Download', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'tabs collapse below 1088 px');
    await page.goto('/learn/timelocks/');

    const body = page.locator('#nd-subnav [data-header-body]');
    const x = async (locator: ReturnType<typeof page.locator>) =>
      (await locator.boundingBox())?.x ?? Number.NaN;

    const brand = await x(body.getByRole('link', { name: /documentation home/ }));
    const firstTab = await x(body.locator('[data-header-tabs] a').first());
    const lastTab = await x(body.locator('[data-header-tabs] a').last());
    const search = await x(body.locator('[data-search-full]'));
    const download = await x(body.getByRole('link', { name: 'Download' }));

    expect(brand).toBeLessThan(firstTab);
    expect(lastTab).toBeLessThan(search);
    expect(search).toBeLessThan(download);

    // The community links left the header for the foot of the sidebar.
    await expect(body.getByRole('link', { name: 'GitHub' })).toHaveCount(0);

    // Same height as Download: Search is a button, not a field.
    const searchBox = await body.locator('[data-search-full]').boundingBox();
    const downloadBox = await body.getByRole('link', { name: 'Download' }).boundingBox();
    expect(searchBox?.height).toBe(downloadBox?.height);

    // The active section carries the accent and its underline is drawn.
    const active = body.locator('[data-header-tabs] a[data-active="true"]');
    await expect(active).toHaveText('Learn');
    expect(await active.evaluate((el) => getComputedStyle(el, '::after').transform)).toBe(
      'matrix(1, 0, 0, 1, 0, 0)',
    );
  });

  test('the search trigger opens the dialog by click and by shortcut', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'the compact trigger is desktop-only');
    await page.goto('/learn/timelocks/');

    const dialog = page.getByRole('dialog');
    await page.locator('#nd-subnav [data-search-full]').click();
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    await page.keyboard.press('Control+k');
    await expect(dialog).toBeVisible();
  });

  test('is dark, with no switch, whatever the reader chose before', async ({ page }) => {
    // A reader who used the old light/dark switch still has `light` stored.
    await page.addInitScript(() => localStorage.setItem('theme', 'light'));
    await page.goto('/learn/timelocks/');

    await expect(page.locator('html')).toHaveClass(/\bdark\b/);
    await expect(page.locator('html')).not.toHaveClass(/\blight\b/);
    await expect(page.locator('[data-theme-toggle]')).toHaveCount(0);
  });
});

test.describe('navigation', () => {
  test('shows the seven section tabs, text only, in the navbar on desktop', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'tabs collapse below 1088 px');
    await page.goto('/learn/timelocks/');

    const tabs = page.locator('#nd-subnav [data-header-tabs] a');
    await expect(tabs).toHaveCount(7);
    await expect(tabs.first()).toHaveText('Get started');
    await expect(tabs.last()).toHaveText('Changelog');
    // No icons: an icon that comes and goes with the width is a header that
    // changes shape under the reader.
    await expect(tabs.locator('svg')).toHaveCount(0);
  });

  test('below 1088 px the tabs give way to the sidebar switcher', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'viewport is driven explicitly here');
    const tabs = page.locator('#nd-subnav [data-header-tabs]');
    const switcher = page.locator('#nd-sidebar button[aria-haspopup]');

    await page.setViewportSize({ width: 1087, height: 900 });
    await page.goto('/learn/timelocks/');
    await expect(tabs).toBeHidden();
    await expect(switcher).toBeVisible();

    // One or the other, never both and never neither.
    await page.setViewportSize({ width: 1088, height: 900 });
    await expect(tabs).toBeVisible();
    await expect(switcher).toBeHidden();
  });

  test('from 1088 px the tabs keep room before Search', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'viewport is driven explicitly here');
    await page.setViewportSize({ width: 1088, height: 900 });
    // The longest page title, and the business accent.
    for (const path of ['/services/liana-business/faq/', '/get-started/receive/']) {
      await page.goto(path);
      const row = await page.locator('#nd-subnav [data-header-body]').evaluate((body) => {
        const tabs = [...body.querySelectorAll('[data-header-tabs] a')];
        const search = body.querySelector('[data-search-full]');
        return {
          height: body.getBoundingClientRect().height,
          tops: new Set(tabs.map((a) => Math.round(a.getBoundingClientRect().top))).size,
          cut: tabs.filter((a) => a.scrollWidth > a.clientWidth).length,
          room:
            (search?.getBoundingClientRect().left ?? 0) -
            (tabs.at(-1)?.getBoundingClientRect().right ?? 0),
        };
      });
      expect(row.height, path).toBe(48);
      expect(row.tops, path).toBe(1);
      expect(row.cut, path).toBe(0);
      expect(row.room, path).toBeGreaterThanOrEqual(48);
    }
  });

  test('the sidebar follows the active tab', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'sidebar is a drawer on mobile');

    await page.goto('/learn/timelocks/');
    const sidebar = page.locator('#nd-sidebar');
    await expect(sidebar.getByRole('link', { name: 'Timelocks' })).toBeVisible();
    // A page from a different section must not be in this sidebar.
    await expect(sidebar.getByRole('link', { name: 'Install Liana' })).toHaveCount(0);

    await page.locator('#nd-subnav [data-header-tabs]').getByText('Get started').click();
    await expect(page).toHaveURL(/\/get-started\//);
    await expect(sidebar.getByRole('link', { name: 'Install Liana' })).toBeVisible();
  });

  test('sidebar entries keep a comfortable pointer target', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'measured once is enough');
    await page.goto('/get-started/');

    // `:visible` matters: the tree also renders entries for collapsed folders,
    // which have no box and would fail for the wrong reason.
    const links = page.locator('#nd-sidebar a[data-active]:visible');
    const count = await links.count();
    expect(count).toBeGreaterThan(3);

    for (let i = 0; i < count; i++) {
      const box = await links.nth(i).boundingBox();
      expect(box, `sidebar link ${i} has no box`).not.toBeNull();
      // 32 px with a mouse, well above the 24 px floor of WCAG 2.2. The mobile
      // drawer keeps 44 px, where the pointer is a thumb.
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(32);
    }
  });

  test('every sidebar group is a collapsible folder', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'measured once is enough');
    await page.goto('/guides/');

    // Guides declares five groups. Before src/lib/page-tree.ts, four of them
    // rendered as flat <p> headings and one (the only group whose pages
    // happened to live in a subdirectory) rendered as a folder. The point of
    // this assertion is that the count matches and the kind is uniform.
    const groups = page.locator('#nd-sidebar button[data-state]:not([aria-haspopup])');
    await expect(groups).toHaveCount(5);
    await expect(page.locator('#nd-sidebar p:not(:has(a)):visible')).toHaveCount(0);

    const everyday = groups.first();
    await expect(everyday).toHaveText(/everyday use/i);
    await expect(everyday).toHaveAttribute('data-state', 'open');

    // Open on arrival, and collapsing actually hides the pages.
    const send = page.locator('#nd-sidebar').getByRole('link', { name: 'Send bitcoin' });
    await expect(send).toBeVisible();
    await everyday.click();
    await expect(everyday).toHaveAttribute('data-state', 'closed');
    await expect(send).toBeHidden();
  });

  test('grouping never becomes a URL segment', async ({ page }) => {
    // "Everyday use" is an editorial group, not a path. If it ever turns into a
    // directory, this link breaks, which is the failure worth catching.
    await page.goto('/guides/send/');
    await expect(page).toHaveURL(/\/guides\/send\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Send bitcoin');
  });

  test('escape closes the mobile drawer', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile', 'drawer is mobile-only');
    // fumadocs' drawer is a plain <aside> behind a click-to-dismiss overlay, so
    // Escape is ours: src/components/layout/drawer-dismiss.tsx.
    await page.goto('/get-started/');

    const drawer = page.locator('#nd-sidebar-mobile');
    await page.getByRole('button', { name: /open sidebar/i }).click();
    await expect(drawer).toBeVisible();

    await drawer.getByRole('link').first().focus();
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
  });

  test('mobile opens the navigation in a drawer', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'mobile', 'drawer is mobile-only');
    await page.goto('/get-started/');

    // Scoped to the drawer: the page body also links to "Install Liana" from a
    // card, so an unscoped locator would match content instead of navigation.
    const drawer = page.locator('#nd-sidebar-mobile');
    await expect(drawer).toBeHidden();

    const trigger = page.getByRole('button', { name: /open sidebar/i });
    await expect(trigger).toBeVisible();
    await trigger.click();

    await expect(drawer).toBeVisible();
    await expect(drawer.getByRole('link', { name: 'Install Liana' })).toBeVisible();
  });
});

test.describe('signing devices', () => {
  // The devices whose models are shown as photos (`lineup` in the data file).
  const withPhotos = devices.filter((device) => device.lineup);

  test('the support matrix is rendered from the data file', async ({ page }) => {
    // The matrix and the table on each device page both come from
    // src/lib/devices.ts. This catches the wiring breaking, and it catches the
    // matrix silently emptying, which is how it shipped before the data file.
    await page.goto('/devices/');

    const rows = page.locator('#nd-page table tbody tr');
    await expect(rows).toHaveCount(6);

    const ledger = rows.first();
    await expect(ledger).toContainText('Ledger');
    await expect(ledger).toContainText('2.1.2');
    await expect(ledger).toContainText('2.6.0');

    // Jade is the one device no firmware fixes, and saying so is the point of
    // the column.
    await expect(rows.nth(3)).toContainText('Not supported');

    const cautions = page.locator('#nd-page table .liana-device-caution');
    await expect(cautions).toHaveCount(3);

    // A Ledger key that signed for a Taproot wallet before Bitcoin app 2.6.0
    // stays exposed after the update. The flaw is Taproot only, so the caution
    // sits under the Taproot floor (the fourth cell) and not under Segwit.
    const ledgerCautions = ledger.locator('.liana-device-caution');
    await expect(ledgerCautions).toHaveCount(1);
    await expect(ledger.locator('td').nth(3).locator('.liana-device-caution')).toHaveCount(1);
    await expect(ledgerCautions).toHaveText('Exposed keys before 2.6.0');
    await expect(ledgerCautions).toHaveAttribute('title', /does not repair/);
    await expect(ledgerCautions).toHaveAttribute(
      'href',
      /\/devices\/ledger\/#taproot-signatures-before-bitcoin-app-260$/,
    );

    // Coldcard's floors sit below the firmware that fixes its seed generation.
    // The matrix says so under each of the two, and links to the reason. The
    // tooltip holds the whole fact, an update that repairs nothing included.
    const coldcardCautions = rows.nth(1).locator('.liana-device-caution');
    await expect(coldcardCautions).toHaveCount(2);
    for (const caution of await coldcardCautions.all()) {
      await expect(caution).toHaveText('Weak seeds before 6.6.0');
      await expect(caution).toHaveAttribute('title', /does not repair/);
      await expect(caution).toHaveAttribute(
        'href',
        /\/devices\/coldcard\/#what-is-specific-to-coldcard$/,
      );
    }
  });

  test('every column of the matrix can be reached', async ({ page }) => {
    // The matrix is wider than a phone. As a bare table it was cut off at the
    // edge of the column, and the Taproot floors were out of reach.
    await page.goto('/devices/');

    const last = page.locator('#nd-page table th').last();
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport({ ratio: 1 });
    const reached = await last.evaluate((th) => {
      const frame = th.closest('table')?.parentElement?.getBoundingClientRect();
      return th.getBoundingClientRect().right <= (frame?.right ?? 0) + 1;
    });
    expect(reached).toBe(true);
    // And the names of the devices stay on screen beside it.
    await expect(page.locator('#nd-page table th').first()).toBeInViewport({ ratio: 1 });
  });

  test('a device page states the same floors as the matrix', async ({ page }) => {
    await page.goto('/devices/ledger/');
    const table = page.locator('#nd-page table').first();
    await expect(table).toContainText('Bitcoin app 2.1.2+');
    await expect(table).toContainText('Bitcoin app 2.6.0+');
  });

  test('a device page shows each model as a photo that leads to its page', async ({ page }) => {
    // The row replaces a bullet list that said the table again. It comes from
    // the same data file as the table, so the two cannot name different models.
    // The test reads that file too: a device shows a row when it has a lineup.
    test.skip(withPhotos.length === 0, 'no device has model photos');

    for (const { slug: device, lineup = [] } of withPhotos) {
      const names = lineup.map((model) => model.name);
      await page.goto(`/devices/${device}/`);

      const row = page.locator('#nd-page ul.liana-models');
      await expect(row).toHaveCount(1);
      await row.scrollIntoViewIfNeeded();

      const tiles = row.getByRole('link');
      await expect(tiles).toHaveCount(names.length);
      await expect(row.locator('.liana-model__name')).toHaveText(names);

      for (const tile of await tiles.all()) {
        // A model leads to its own page, under its device.
        await expect(tile).toHaveAttribute(
          'href',
          new RegExp(`^/devices/${device}/[a-z0-9-]+/$`),
        );

        // The name under the photo is the link's text: the photo adds none.
        const photo = tile.locator('img');
        await expect(photo).toHaveAttribute('alt', '');
        await expect(photo).toHaveAttribute('width', /^\d+$/);
        await expect(photo).toHaveAttribute('height', /^\d+$/);
        await expect
          .poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
          .toBeGreaterThan(0);

        // A photo with no backdrop takes neither the border nor the radius the
        // page gives a screenshot.
        const frame = await photo.evaluate((img) => {
          const style = getComputedStyle(img);
          return [style.borderTopWidth, style.borderTopLeftRadius];
        });
        expect(frame).toEqual(['0px', '0px']);
      }

      // Every photo stands in a box of one height, whatever the device's shape.
      const heights = await row
        .locator('img')
        .evaluateAll((imgs) =>
          imgs.map((img) => Math.round(img.getBoundingClientRect().height)),
        );
      expect(new Set(heights).size).toBe(1);

      // Five models at 390 px wrap; they never push the page sideways.
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBe(0);
    }
  });

  test('a model page opens on the photo of its model', async ({ page }) => {
    const device = withPhotos[0];
    const model = device?.lineup?.[0];
    test.skip(!device || !model, 'no device has model photos');
    if (!device || !model) return;
    await page.goto(`/devices/${device.slug}/${model.slug}/`);

    const photo = page.locator('#nd-page .liana-model-photo img');
    await expect(photo).toHaveCount(1);
    await expect(photo).toBeVisible();
    // Alone on the page, the photo carries its description.
    await expect(photo).toHaveAttribute('alt', model.photo.alt);
    await expect
      .poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);

    // It stands between the description and the first section.
    const photoBox = await photo.boundingBox();
    const headingBox = await page.locator('#nd-page h2').first().boundingBox();
    expect(photoBox && headingBox && photoBox.y + photoBox.height <= headingBox.y).toBe(true);
  });
});

test.describe('documentation page', () => {
  test('has a breadcrumb, one h1, a table of contents and pagination', async ({
    page,
  }, testInfo) => {
    await page.goto('/learn/timelocks/');

    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Timelocks');
    await expect(page.locator('.liana-breadcrumb')).toBeVisible();

    if (testInfo.project.name === 'desktop') {
      // h2 and h3 only: a four-level outline stops helping anyone.
      await expect(page.locator('#nd-toc')).toBeVisible();
      await expect(page.locator('#nd-toc a').first()).toBeVisible();
    }

    const pagination = page.locator('.liana-pagination');
    await expect(pagination).toBeVisible();
    await expect(pagination.locator('a')).toHaveCount(2);
  });

  test('the page actions are one split button: copy, then a menu', async ({
    page,
    context,
  }, testInfo) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/learn/timelocks/');

    // One group, two focusable segments, each a real button.
    const group = page.getByRole('group', { name: 'Page actions' });
    await expect(group).toBeVisible();
    // By position, not by name: the copy segment renames itself to "Copied"
    // for a moment, and a locator by name would lose it exactly then.
    const copy = group.getByRole('button').first();
    const menu = group.getByRole('button', { name: 'More ways to open this page' });
    await expect(group.getByRole('button')).toHaveCount(2);
    await expect(copy).toHaveText('Copy page');

    // 32 px with a mouse, 44 px for a thumb: the design system's two button
    // heights, and both segments fill the pill.
    const height = await group.evaluate((el) => el.getBoundingClientRect().height);
    expect(height).toBe(testInfo.project.name === 'desktop' ? 32 : 44);

    // The left segment copies the page's Markdown and says so for a moment.
    await copy.click();
    await expect(copy).toHaveText('Copied');
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboard).toContain('# Timelocks');
    await expect(copy).toHaveText('Copy page');

    // The right segment opens the list of other ways to open the page.
    await expect(menu).toHaveAttribute('aria-haspopup', 'dialog');
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await menu.focus();
    await page.keyboard.press('Enter');
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    // Exactly five entries, in this order. fumadocs' own list adds Scira AI.
    const items = page.getByRole('dialog').getByRole('link');
    await expect(items).toHaveText([
      'Open in GitHub',
      'View as Markdown',
      'Open in ChatGPT',
      'Open in Claude',
      'Open in Cursor',
    ]);
    await page.keyboard.press('Escape');
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
  });

  test('the breadcrumb names the section, not a group separator', async ({ page }) => {
    // With `includeSeparator` and no `includeRoot`, the trail showed the sidebar
    // group label ("The idea" instead of "Learn") and disappeared entirely on
    // sections that define no separators.
    await page.goto('/learn/timelocks/');
    await expect(page.locator('.liana-breadcrumb')).toContainText('Learn');

    await page.goto('/get-started/install/');
    await expect(page.locator('.liana-breadcrumb')).toContainText('Get started');
  });

  test('the pagination names the page, not "Overview"', async ({ page }) => {
    // The page before Add your key is `Overview` in the sidebar.
    await page.goto('/services/liana-business/add-your-key/');
    const previous = page.locator('.liana-pagination a').first();
    await expect(previous).toContainText('Liana Business');
    await expect(previous).not.toContainText('Overview');
  });

  test('the pagination shows a description, not a shouted fragment', async ({ page }) => {
    await page.goto('/learn/timelocks/');

    const description = page.locator('.liana-pagination > a > p').first();
    await expect(description).toBeVisible();

    const style = await description.evaluate((el) => {
      const c = getComputedStyle(el);
      return { transform: c.textTransform, size: c.fontSize };
    });

    // fumadocs renders the destination's own frontmatter description here. Styled
    // as an eyebrow it became an uppercase, letter-spaced, truncated sentence.
    expect(style.transform).toBe('none');
    expect(Number.parseFloat(style.size)).toBeGreaterThanOrEqual(14);
  });

  test('the code-block title sits in its toolbar, not centred', async ({ page }) => {
    await page.goto('/learn/timelocks/');

    // fumadocs renders a fenced block's `title=` as a <figcaption> inside the
    // header bar. The image-caption rule was centring it.
    const caption = page.locator('#nd-page figure:has(pre) figcaption').first();
    await expect(caption).toBeVisible();
    expect(await caption.evaluate((el) => getComputedStyle(el).textAlign)).not.toBe('center');
  });

  test('a clip opens full-screen, plays, and closes', async ({ page }) => {
    await page.goto('/get-started/first-wallet/');
    const trigger = page.locator('.liana-figure .liana-zoom__trigger:has(video)').first();
    const open = page.locator('dialog.liana-zoom[open]');

    await trigger.click();
    await expect(open).toHaveCount(1);
    await expect(open.locator('video')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(open).toHaveCount(0);
  });

  test('a clip has a progress bar that follows it and seeks', async ({ page }) => {
    await page.goto('/get-started/first-wallet/');
    const figure = page.locator('.liana-figure:has(video)').first();
    const bar = figure.locator('.liana-clip:not(.liana-clip--zoom) .liana-clip__progress');
    const thumb = bar.locator('[role="slider"]');
    const video = figure.locator('.liana-zoom__trigger video');
    await figure.scrollIntoViewIfNeeded();

    // Every clip on the page gets one, on the page and full-screen.
    const clips = await page.locator('.liana-figure .liana-zoom__trigger video').count();
    await expect(
      page.locator('.liana-clip:not(.liana-clip--zoom) .liana-clip__progress'),
    ).toHaveCount(clips);

    // A pointer target at the WCAG 2.2 floor, and a slider a screen reader can name.
    const box = await bar.boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(24);
    await expect(thumb).toHaveAttribute('aria-label', /^Position in the clip: \S/);

    // Selecting the middle of the bar moves the clip there, without opening it.
    await expect
      .poll(() => video.evaluate((v: HTMLVideoElement) => v.duration))
      .toBeGreaterThan(0);
    if (!box) throw new Error('no bar');
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    const fraction = await video.evaluate((v: HTMLVideoElement) => v.currentTime / v.duration);
    expect(fraction).toBeGreaterThan(0.4);
    expect(fraction).toBeLessThan(0.6);
    await expect(page.locator('dialog.liana-zoom[open]')).toHaveCount(0);

    // Selecting the bar hands the keyboard to the thumb: Home then goes back to
    // the start. Paused first, or the clip has moved on by the time it is read.
    await expect(thumb).toBeFocused();
    await video.evaluate((v: HTMLVideoElement) => v.pause());
    await page.keyboard.press('Home');
    expect(await video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBe(0);
    await expect(thumb).toHaveAttribute('aria-valuenow', '0');
  });

  test('a clip pauses and plays again from the keyboard', async ({ page }) => {
    await page.goto('/get-started/first-wallet/');
    const figure = page.locator('.liana-figure:has(video)').first();
    const trigger = figure.locator('.liana-zoom__trigger');
    const button = figure.locator('.liana-clip:not(.liana-clip--zoom) .liana-clip__play');
    const video = trigger.locator('video');
    const paused = () => video.evaluate((v: HTMLVideoElement) => v.paused);
    await figure.scrollIntoViewIfNeeded();
    await expect.poll(paused).toBe(false);

    // Every clip on the page gets one, and its name says what it will do.
    const clips = await page.locator('.liana-figure .liana-zoom__trigger video').count();
    await expect(
      page.locator('.liana-clip:not(.liana-clip--zoom) .liana-clip__play'),
    ).toHaveCount(clips);
    await expect(button).toHaveAttribute('aria-label', 'Pause');
    const box = await button.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(24);
    expect(box?.height).toBeGreaterThanOrEqual(24);

    // From the clip, Tab reaches the button; Space pauses, then plays again.
    await trigger.focus();
    await page.keyboard.press('Tab');
    await expect(button).toBeFocused();
    expect(await button.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');
    await page.keyboard.press('Space');
    await expect.poll(paused).toBe(true);
    await expect(button).toHaveAttribute('aria-label', 'Play');
    await page.keyboard.press('Space');
    await expect.poll(paused).toBe(false);
    await expect(button).toHaveAttribute('aria-label', 'Pause');
  });

  test('an image opens full-screen and closes three ways', async ({ page }) => {
    await page.goto('/learn/timelocks/');
    const trigger = page.locator('.liana-zoom__trigger').first();
    const open = page.locator('dialog.liana-zoom[open]');

    // The cross.
    await trigger.click();
    await expect(open).toHaveCount(1);
    await open.locator('.liana-zoom__close').click();
    await expect(open).toHaveCount(0);

    // Escape, which the native dialog handles.
    await trigger.click();
    await page.keyboard.press('Escape');
    await expect(open).toHaveCount(0);

    // A click outside the image: near the top edge, above it. On a phone a
    // landscape image is wider than the screen and fills its width, so the
    // room around it is above and below, not beside it.
    await trigger.click();
    await page.mouse.click(4, 40);
    await expect(open).toHaveCount(0);
  });

  test('the previous link wears the mirrored petal', async ({ page }) => {
    await page.goto('/learn/timelocks/');

    const radii = await page
      .locator('.liana-pagination a')
      .evaluateAll((els) => els.map((el) => getComputedStyle(el).borderRadius));

    // DESIGN.md: previous is `2px 16px`, next is `16px 2px`, so each button
    // points the way it goes.
    expect(radii[0]).toBe('2px 16px');
    expect(radii[1]).toBe('16px 2px');
  });

  test('a field of the API shows its type at every width', async ({ page }) => {
    await page.goto('/developers/json-rpc-api/');
    const field = page.locator('#nd-page button', { hasText: 'block_height' }).first();
    await expect(field.getByText('integer')).toBeVisible();
  });

  test('renders MDX components from the registry', async ({ page }) => {
    await page.goto('/get-started/verify-your-download/');

    // Steps, Tabs and fenced code with a title all come from one page.
    await expect(page.locator('.fd-steps')).toBeVisible();
    await expect(page.getByRole('tab', { name: 'Windows' })).toBeVisible();
    await expect(page.locator('figure pre').first()).toBeVisible();

    // Platform tabs switch content rather than duplicating the page.
    await page.getByRole('tab', { name: 'Windows' }).click();
    await expect(page.getByText('Get-FileHash').first()).toBeVisible();
  });

  test('code blocks and tables scroll inside their own container', async ({ page }) => {
    await page.goto('/devices/');

    // DESIGN.md: the body never scrolls horizontally; the container does.
    const bodyOverflows = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
    );
    expect(bodyOverflows).toBe(false);
  });
});

/**
 * Liana Business lives in Services, as a group of three pages, in the same
 * palette and shell as every other page (content/services/liana-business/).
 */
test.describe('Liana Business in Services', () => {
  const sidebar = async (page: import('@playwright/test').Page) => {
    if (test.info().project.name === 'mobile') {
      await page.locator('#nd-subnav button[aria-controls="nd-sidebar-mobile"]').click();
      return page.locator('#nd-sidebar-mobile');
    }
    return page.locator('#nd-sidebar');
  };

  test('a Business page wears the Liana palette and lockup', async ({ page }) => {
    await page.goto('/services/liana-business/add-your-key/');
    expect(
      await page.locator('body').evaluate((el) => getComputedStyle(el).backgroundColor),
    ).toBe('rgb(20, 20, 20)');
    await expect(page.locator('#nd-subnav').getByRole('img', { name: 'Liana' })).toBeVisible();
    await expect(
      page.locator('#nd-subnav').getByRole('link', { name: /documentation home/ }),
    ).toHaveAttribute('href', '/');
  });

  test('sits in the Services tab', async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'tabs collapse below 1088 px');
    await page.goto('/services/liana-business/faq/');
    await expect(
      page.locator('#nd-subnav [data-header-tabs] a[data-active="true"]'),
    ).toHaveText('Services');
  });

  test('is a group of the Services sidebar, with its three pages', async ({ page }) => {
    await page.goto('/services/liana-business/add-your-key/');
    const side = await sidebar(page);
    for (const href of [
      '/services/liana-business/',
      '/services/liana-business/add-your-key/',
      '/services/liana-business/faq/',
    ]) {
      await expect(side.locator(`a[href="${href}"]`).first()).toBeVisible();
    }
    // The other services share the sidebar.
    await expect(side.locator('a[href="/services/liana-connect/"]')).toBeVisible();
  });

  test('the FAQ follows Add your key in the pagination', async ({ page }) => {
    await page.goto('/services/liana-business/faq/');
    const pagination = page.locator('.liana-pagination');
    await expect(pagination.getByRole('link', { name: /Add your key/ })).toBeVisible();
  });

  test('the primary button is not repeated in the sidebar', async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 900 });
    for (const path of ['/guides/send/', '/services/liana-business/add-your-key/']) {
      await page.goto(path);
      await expect(page.locator('#nd-subnav .liana-btn-primary:visible')).toHaveCount(1);
      await expect(page.locator('#nd-sidebar .liana-btn-primary:visible')).toHaveCount(0);
    }
  });

  test('leaves the home sidebar to the seven sections', async ({ page }) => {
    await page.goto('/');
    const side = await sidebar(page);
    await expect(side.locator('.liana-home-nav a')).toHaveCount(7);
    // No page of a section shows under the seven entries.
    await expect(side.locator('a[data-active]:visible')).toHaveCount(7);
  });
});

/**
 * The business accent (DESIGN.md, "The business accent"): what belongs to
 * Liana Business takes its blue, #00BDFF, and the rest keeps the green.
 */
test.describe('the business accent', () => {
  const BLUE = 'rgb(0, 189, 255)';
  const GREEN = 'rgb(0, 255, 102)';
  // The property travels as an argument: the callback runs in the browser.
  const css = (locator: import('@playwright/test').Locator, prop: string, pseudo?: string) =>
    locator.evaluate(
      (el, [p, ps]) => getComputedStyle(el, ps || null).getPropertyValue(p as string),
      [prop, pseudo ?? ''],
    );
  const sidebar = async (page: import('@playwright/test').Page) => {
    if (test.info().project.name === 'mobile') {
      await page.locator('#nd-subnav button[aria-controls="nd-sidebar-mobile"]').click();
      return page.locator('#nd-sidebar-mobile');
    }
    return page.locator('#nd-sidebar');
  };
  const groupHeading = 'button[data-state]:has(> svg[data-accent="business"])';

  test('a Business page is in the scope, its active entry blue', async ({ page }) => {
    await page.goto('/services/liana-business/add-your-key/');
    await expect(page.locator('#nd-page')).toHaveAttribute('data-accent', 'business');
    const side = await sidebar(page);
    const active = side.locator(
      'a[data-active="true"][href="/services/liana-business/add-your-key/"]',
    );
    await expect(active).toBeVisible();
    expect(await css(active, 'color')).toBe(BLUE);
    expect(await css(active, 'background-color', '::before')).toBe(BLUE);
  });

  test('the focus ring on a Business page is blue', async ({ page }) => {
    await page.goto('/services/liana-business/add-your-key/');
    // A key press first, so the browser treats the focus as keyboard focus.
    await page.keyboard.press('Tab');
    const link = page.locator('#nd-page .prose a[href]').first();
    await link.focus();
    expect(await css(link, 'outline-color')).toBe(BLUE);
  });

  test('the header keeps the green on a Business page', async ({ page }) => {
    await page.goto('/services/liana-business/faq/');
    expect(await css(page.locator('#nd-subnav .liana-cta').first(), 'background-color')).toBe(
      GREEN,
    );
  });

  test('the group heading is blue on every Services page, the other entries green', async ({
    page,
  }) => {
    await page.goto('/services/liana-connect/');
    const side = await sidebar(page);
    const heading = side.locator(groupHeading);
    await expect(heading).toBeVisible();
    expect(await css(heading, 'color')).toBe(BLUE);
    expect(await css(heading.locator('svg[data-accent="business"]'), 'color')).toBe(BLUE);
    const active = side.locator('a[data-active="true"][href="/services/liana-connect/"]');
    expect(await css(active, 'color')).toBe(GREEN);
  });

  test('the Liana Business card is blue, the other two green', async ({ page }) => {
    await page.goto('/services/');
    const business = page.locator('#nd-page a.liana-card[href="/services/liana-business/"]');
    const connect = page.locator('#nd-page a.liana-card[href="/services/liana-connect/"]');
    await expect(business).toHaveAttribute('data-accent', 'business');
    await expect(connect).not.toHaveAttribute('data-accent');
    expect(await css(business.locator('.liana-card__icon'), 'color')).toBe(BLUE);
    expect(await css(connect.locator('.liana-card__icon'), 'color')).toBe(GREEN);
    // The title is white on every card.
    expect(await css(business.locator('.liana-card__title'), 'color')).toBe(
      'rgb(255, 255, 255)',
    );
  });

  test('the Liana Business card and the link to it take blue under the pointer', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile', 'no pointer');
    await page.goto('/services/');
    const card = page.locator('#nd-page a.liana-card[href="/services/liana-business/"]');
    await card.hover();
    await expect.poll(() => css(card, 'border-top-color')).toBe(BLUE);
    const other = page.locator('#nd-page a.liana-card[href="/services/liana-connect/"]');
    await other.hover();
    await expect.poll(() => css(other, 'border-top-color')).toBe(GREEN);

    await page.goto('/services/liana-connect/');
    const next = page.locator('.liana-pagination > a[href="/services/liana-business/"]');
    await next.hover();
    await expect.poll(() => css(next, 'border-top-color')).toBe(BLUE);
  });

  test('nothing outside Liana Business is in the scope', async ({ page }) => {
    for (const path of ['/', '/guides/send/', '/learn/timelocks/']) {
      await page.goto(path);
      await expect(page.locator('[data-accent]')).toHaveCount(0);
    }
    const side = await sidebar(page);
    const active = side.locator('a[data-active="true"][href="/learn/timelocks/"]');
    expect(await css(active, 'color')).toBe(GREEN);
  });
});

/**
 * The header at every width the reader is likely to have: nothing overlaps,
 * nothing leaves the window, and the bar runs from edge to edge.
 */
test.describe('header across widths', () => {
  for (const width of [1920, 1440, 1280, 1100, 1088, 1087, 1024, 900, 768, 390]) {
    test(`no overlap at ${width}px`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== 'desktop', 'viewport is driven explicitly here');
      await page.setViewportSize({ width, height: 800 });

      for (const path of ['/guides/send/', '/services/liana-business/add-your-key/']) {
        await page.goto(path);
        const result = await page.locator('#nd-subnav').evaluate((header) => {
          const boxes = [...header.querySelectorAll('a, button')]
            .filter((el) => !el.parentElement?.closest('a, button'))
            .map((el) => ({
              name: el.textContent?.trim() || el.getAttribute('aria-label') || el.tagName,
              rect: el.getBoundingClientRect(),
            }))
            .filter(({ rect }) => rect.width > 0 && rect.height > 0);
          const overlaps: string[] = [];
          boxes.forEach((one, i) => {
            for (const other of boxes.slice(i + 1)) {
              const a = one.rect;
              const b = other.rect;
              if (
                a.left < b.right - 1 &&
                b.left < a.right - 1 &&
                a.top < b.bottom - 1 &&
                b.top < a.bottom - 1
              )
                overlaps.push(`${one.name} x ${other.name}`);
            }
          });
          const outside = boxes
            .filter(({ rect }) => rect.left < 0 || rect.right > window.innerWidth)
            .map(({ name }) => name);
          // The bar's fill and rule (`::before`) reach both edges of the window.
          const bar = getComputedStyle(header, '::before');
          const box = header.getBoundingClientRect();
          const left = box.left + Number.parseFloat(bar.left);
          const right = box.right - Number.parseFloat(bar.right);
          return {
            overlaps,
            outside,
            left,
            right,
            fill: bar.backgroundColor,
            own: getComputedStyle(header).backgroundColor,
          };
        });
        expect(result.overlaps, `${path} at ${width}px`).toEqual([]);
        expect(result.outside, `${path} at ${width}px`).toEqual([]);
        expect(result.left).toBeLessThanOrEqual(0);
        expect(result.right).toBeGreaterThanOrEqual(width);
        expect(result.fill).toBe(result.own);
      }
    });
  }
});
