import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { redirects, securityHeaders } from '../../hosting.config.mjs';
import { lianaRelease } from '../../src/lib/site';

/**
 * The static export contract.
 *
 * Everything here is a property of the *build output*, not of the application:
 * URLs that resolve without a server, files that exist at fixed paths, a 404 the
 * host can serve. If one of these breaks, the site still works in `next dev` and
 * fails in production, which is exactly the class of bug this file exists for.
 */

test.describe('search runs in the browser', () => {
  test('opens with the keyboard, finds a page, and navigates to it', async ({ page }) => {
    await page.goto('/');

    await page.keyboard.press('ControlOrMeta+k');
    const input = page.getByPlaceholder('Search');
    await expect(input).toBeVisible();

    await input.fill('timelock');

    // Results are the options of a listbox (fumadocs-ui 16.19 and later).
    const result = page
      .getByRole('dialog')
      .getByRole('option', { name: /timelock/i })
      .first();
    await expect(result).toBeVisible({ timeout: 10_000 });
    await result.click();

    // Which page ranks first follows the content, and the content moves: the
    // word is on a dozen pages. What this test holds is the contract of the
    // static search: the result leaves the home page, for a page that has the
    // word. It used to expect /learn/timelocks/, and failed the day another
    // page's paragraph outranked it.
    await expect(page.getByPlaceholder('Search')).toBeHidden();
    await expect.poll(() => new URL(page.url()).pathname).not.toBe('/');
    await expect(page.locator('#nd-page')).toContainText(/timelock/i);
  });

  test('puts the page a question is about first', async ({ page }) => {
    // Questions in a reader's words. The search used to open on the FAQ of
    // Liana Business, Create your first wallet and Manage several wallets.
    const questions = [
      ['recover my bitcoin', '/guides/recovery/'],
      ['device not detected', '/guides/troubleshooting/device-not-detected/'],
      ['install', '/get-started/install/'],
    ] as const;

    for (const [question, path] of questions) {
      await page.goto('/');
      await page.keyboard.press('ControlOrMeta+k');
      await page.getByPlaceholder('Search').fill(question);
      const first = page.getByRole('option').first();
      await expect(first).toBeVisible({ timeout: 10_000 });
      await first.click();
      await expect.poll(() => new URL(page.url()).pathname, question).toContain(path);
    }
  });

  test('finds a setting of lianad and a field of the API', async ({ page }) => {
    // They are rows of a `<TypeTable>`, which Fumadocs leaves out of the index.
    const fields = [
      [
        'poll_interval_secs',
        '/developers/configuration/#set-the-network-and-the-polling-interval',
      ],
      ['spend_info', '/developers/json-rpc-api/#listcoins'],
    ] as const;

    for (const [field, target] of fields) {
      await page.goto('/');
      await page.keyboard.press('ControlOrMeta+k');
      await page.getByPlaceholder('Search').fill(field);
      const passage = page.getByRole('option').nth(1);
      await expect(passage).toContainText(field, { timeout: 10_000 });
      await passage.click();
      await expect
        .poll(() => new URL(page.url()).pathname + new URL(page.url()).hash)
        .toBe(target);
    }
  });

  test('answers a loss with the section that says what to do', async ({ page }) => {
    // Readers type "lost", the headings say "You lose a key".
    const questions = [
      ['i lost my key', '#you-lose-a-key'],
      ['lost recovery key', '#you-lose-a-key'],
      ['lost seed', '#you-lose-a-seed-phrase-backup'],
    ] as const;

    for (const [question, hash] of questions) {
      await page.goto('/');
      await page.keyboard.press('ControlOrMeta+k');
      await page.getByPlaceholder('Search').fill(question);
      const results = page.getByRole('option');
      await expect(results.first()).toContainText('Threat model', { timeout: 10_000 });
      await results.nth(1).click();
      await expect.poll(() => new URL(page.url()).hash, question).toBe(hash);
    }
  });

  test('says so when nothing matches, instead of showing an empty list', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('ControlOrMeta+k');
    await page.getByPlaceholder('Search').fill('zzzqqqxxnotathing');

    // DESIGN.md: an explicit empty state, never a silent blank panel.
    await expect(page.getByText(/no results/i)).toBeVisible({ timeout: 10_000 });
  });

  test('Escape closes the dialog', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('ControlOrMeta+k');
    await expect(page.getByPlaceholder('Search')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByPlaceholder('Search')).toBeHidden();
  });

  test('lists words, never the tag of a component nor its picture', async ({ request }) => {
    const index = await (await request.get('/api/search.json')).json();
    const texts = Object.values<{ content: string }>(index.docs.docs).map((d) => d.content);
    expect(texts.length).toBeGreaterThan(1000);
    // `<Tab>` in backticks is a key of the keyboard, in a release note.
    expect(texts.filter((text) => /(?<!`)<[A-Z]/.test(text))).toEqual([]);
  });
});

test.describe('generated files', () => {
  const files = [
    ['/api/search.json', 'application/json'],
    ['/llms.txt', 'text/plain'],
    ['/robots.txt', 'text/plain'],
    ['/sitemap.xml', 'application/xml'],
  ] as const;

  for (const [path, type] of files) {
    test(`${path} is served with the right content type`, async ({ request }, testInfo) => {
      test.skip(testInfo.project.name !== 'desktop', 'host behaviour, not viewport behaviour');
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain(type);
    });
  }

  test('llms.txt describes the site and lists real pages', async ({ request }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop');
    const body = await (await request.get('/llms.txt')).text();

    expect(body).toContain('# Liana Documentation');
    expect(body).toContain('timelocked recovery');

    // Absolute and slashed. `llms(source).index()` emits `page.url` verbatim,
    // origin-relative and unslashed, which makes every link 308 and leaves an
    // agent that fetched the file with nothing to resolve against.
    const links = [...body.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1] ?? '');
    expect(links.length).toBeGreaterThan(20);
    for (const link of links) {
      expect(link, link).toMatch(/^https?:\/\//);
      expect(link, link).toMatch(/\/$/);
    }
    expect(body).toMatch(/\(https?:\/\/\S+\/learn\/timelocks\/\)/);
  });

  test('robots.txt keeps the soft-404 routes out of the index', async ({
    request,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop');
    const body = await (await request.get('/robots.txt')).text();

    // Next emits `/404/` and `/_not-found/` as ordinary routes that answer 200
    // with the 404 page inside. Nothing links to them; excluding them keeps two
    // duplicate soft-404s out of search results.
    expect(body).toContain('Disallow: /404/');
    expect(body).toContain('Disallow: /_not-found/');

    // The signal has to sit inside the user-agent group to be read at all.
    const lines = body.split('\n').map((l) => l.trim());
    const agent = lines.indexOf('User-agent: *');
    const signal = lines.findIndex((l) => l.startsWith('Content-Signal:'));
    expect(agent).toBeGreaterThanOrEqual(0);
    expect(signal).toBeGreaterThan(agent);
  });

  test('a favicon is served', async ({ request }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop');
    // Without one, every first page load costs a 404 carrying the whole 30 KB
    // error page as its body.
    const response = await request.get('/icon.png');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('image/png');
  });

  test('robots.txt states the content signal and points at the sitemap', async ({
    request,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop');
    const body = await (await request.get('/robots.txt')).text();

    expect(body).toContain('Content-Signal: search=yes, ai-input=yes, ai-train=no');
    expect(body).toMatch(/Sitemap: https?:\/\/\S+\/sitemap\.xml/);
  });

  test('the sitemap uses trailing-slash URLs, matching the canonical form', async ({
    request,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop');
    const body = await (await request.get('/sitemap.xml')).text();

    const urls = [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1] ?? '');
    expect(urls.length).toBeGreaterThan(20);

    // A sitemap that disagrees with `trailingSlash: true` teaches crawlers to
    // follow a redirect on every single page.
    for (const url of urls) {
      expect(url, url).toMatch(/\/$/);
    }
  });

  test('the .htaccess is shipped but never served as content', async ({
    request,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop');
    // The build writes it into out/, but a request for it must not return its
    // contents.
    expect(existsSync('out/.htaccess')).toBe(true);
    expect((await request.get('/.htaccess')).status()).toBe(404);

    // And the guard must survive percent-encoding: `%2E` is `.`, and comparing
    // the raw path handed out the whole file, CSP included.
    expect((await request.get('/%2Ehtaccess')).status()).toBe(404);
  });

  test('the .htaccess carries every redirect and every security header', async () => {
    test.skip(test.info().project.name !== 'desktop');
    const htaccess = readFileSync('out/.htaccess', 'utf8');
    const lines = htaccess.split('\n');
    expect(redirects.length).toBeGreaterThan(5);
    for (const { from, to, status } of redirects) {
      const path = from.replace(/^\//, '').replaceAll('.', '\\.').replace(/\*$/, '(.*)');
      const rule = `RewriteRule ^${path}$ ${to.replace(':splat', '$1')} [R=${status},L]`;
      expect(lines, from).toContain(rule);
    }
    for (const [name, value] of Object.entries(securityHeaders)) {
      expect(htaccess, name).toContain(`Header always set ${name} "${value}"`);
    }
  });

  test('every moved page redirects to a page the export serves', async ({
    request,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop');
    // Each rule of hosting.config.mjs answers its status and its destination,
    // and the destination answers 200. A typo in a destination would send old
    // links to the 404. A splat rule is tried with a file the build has.
    expect(redirects.length).toBeGreaterThan(5);
    for (const { from, to, status } of redirects) {
      let source = from;
      let destination = to;
      if (from.endsWith('*')) {
        const folder = to.replace(':splat', '');
        const [file] = readdirSync(`out${folder}`).filter((name) => name.includes('.'));
        expect(file, `a file under out${folder}`).toBeTruthy();
        source = `${from.slice(0, -1)}${file}`;
        destination = `${folder}${file}`;
      }
      const response = await request.get(source, { maxRedirects: 0 });
      expect(response.status(), source).toBe(status);
      expect(response.headers().location, source).toBe(destination);
      expect((await request.get(destination)).status(), `${source} -> ${destination}`).toBe(
        200,
      );
    }
  });

  test('a malformed URL is answered, not fatal', async ({ request }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop');
    // `decodeURIComponent('%zz')` throws. Uncaught inside the request listener
    // that throw ends the process, which means one stray request kills a whole
    // test run, and the preview server with it.
    expect((await request.get('/%zz')).status()).toBe(400);

    // Still alive.
    expect((await request.get('/')).status()).toBe(200);
  });

  test('the trailing-slash redirect keeps the query string', async ({ request }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop');
    const response = await request.get('/learn/timelocks?highlight=older', { maxRedirects: 0 });
    expect(response.headers().location).toBe('/learn/timelocks/?highlight=older');
  });
});

test.describe('URL shape', () => {
  test('a path without its trailing slash redirects instead of 404ing', async ({
    request,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop');

    const response = await request.get('/learn/timelocks', { maxRedirects: 0 });
    expect([301, 307, 308]).toContain(response.status());
    expect(response.headers().location).toBe('/learn/timelocks/');
  });

  test('an unknown path renders the 404 page with a 404 status', async ({ page }) => {
    const response = await page.goto('/this/does/not/exist/');
    expect(response?.status()).toBe(404);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'This page does not exist',
    );
    // And a way back, rather than a dead end.
    await expect(
      page.getByRole('link', { name: 'Documentation home', exact: true }),
    ).toBeVisible();
  });

  test('the 404 page has the header of the site and opens the search', async ({ page }) => {
    await page.goto('/this/does/not/exist/');
    // One row of 48 px. A second shell, copied for this page, kept fumadocs'
    // two rows after the header of the site had changed.
    const header = await page.locator('#nd-subnav').boundingBox();
    expect(Math.round(header?.height ?? 0)).toBe(48);

    await page.getByRole('button', { name: 'Search the documentation' }).click();
    await expect(page.getByPlaceholder('Search')).toBeVisible();
  });

  test('every internal link on the landing page resolves', async ({
    page,
    request,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop');
    await page.goto('/');

    const hrefs = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href^="/"]')).map((a) =>
        a.getAttribute('href'),
      ),
    );

    for (const href of [...new Set(hrefs)]) {
      if (!href) continue;
      const response = await request.get(href, { maxRedirects: 0 });
      expect([200, 301, 307, 308], `${href} returned ${response.status()}`).toContain(
        response.status(),
      );
    }
  });
});

test.describe('the current Liana release', () => {
  // `{{LIANA_VERSION}}` is filled at build time (src/lib/remark-liana-version.ts).
  // These read the output a reader gets: the page, its copy button, its
  // Markdown twin and the search index, never the source.
  const { version } = lianaRelease;

  test('a command block shows the number, and its copy button copies it', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/get-started/verify-your-download/');
    await expect(page.locator('#nd-page')).not.toContainText('LIANA_VERSION');
    await expect(
      page.getByRole('link', { name: `Liana ${version} release on GitHub` }),
    ).toHaveAttribute(
      'href',
      `https://github.com/wizardsardine/liana/releases/tag/v${version}`,
    );

    const block = page.locator('figure', { hasText: 'gpg --verify' });
    await block.getByRole('button', { name: 'Copy Text' }).click();
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboard).toBe(
      `gpg --verify liana-${version}-shasums.txt.asc liana-${version}-shasums.txt`,
    );
  });

  test('the Markdown twin and the search index carry the number', async ({
    request,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop');

    const markdown = await (
      await request.get('/md/get-started/verify-your-download.md')
    ).text();
    expect(markdown).toContain(`liana-${version}-shasums.txt`);
    expect(markdown).not.toContain('LIANA_VERSION');

    // A release file name with the number, such as `liana-16.0-shasums.txt`,
    // on any page. No page types the current release by hand (AGENTS.md), so
    // a file name that carries it was filled in by the build. A sentence of
    // one page is no witness: the one this test quoted was cut from the page.
    const index = await (await request.get('/api/search.json')).text();
    const fileName = new RegExp(`liana-${version.replaceAll('.', '\\.')}[-.][a-z0-9]`);
    expect(index).toMatch(fileName);
    expect(index).not.toContain('LIANA_VERSION');
  });

  test('the Markdown twin renders the device tables instead of their tags', async ({
    request,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop');

    // src/lib/devices-markdown.ts: one page per device component.
    const pages = [
      '/md/devices.md',
      '/md/devices/ledger.md',
      '/md/devices/ledger/stax.md',
      '/md/services/liana-business/add-your-key.md',
    ];
    for (const path of pages) {
      const markdown = await (await request.get(path)).text();
      expect(markdown, path).not.toMatch(/<(Device[A-Z]|TaprootDevices)/);
    }

    const business = await (
      await request.get('/md/services/liana-business/add-your-key.md')
    ).text();
    expect(business).toContain('| Signing device | Firmware |');
    expect(business).toContain('[Specter DIY](/devices/specter-diy/)');

    // A caution limited to one script type shows under that floor only: the
    // Ledger's, under Taproot, appears once in its row.
    const matrix = await (await request.get('/md/devices.md')).text();
    const ledgerRow = matrix.split('\n').find((line) => line.startsWith('| [Ledger]')) ?? '';
    expect(ledgerRow.match(/Exposed keys before 2\.6\.0/g)).toHaveLength(1);
  });

  test('the Markdown twin renders the release cards instead of their tags', async ({
    request,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop');

    // src/lib/releases-markdown.ts: the cards of the changelog index.
    const markdown = await (await request.get('/md/changelog.md')).text();
    expect(markdown).not.toMatch(/<(LatestRelease|EarlierReleases)/);
    expect(markdown).toContain(`[Liana ${version}](/changelog/${version}/), `);
    expect(markdown).toContain('- [Liana 1.0](/changelog/1.0/), ');
  });
});
