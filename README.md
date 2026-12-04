# Liana documentation

The source of the documentation of [Liana](https://lianawallet.com), the
self-custodial Bitcoin wallet with timelocked recovery, by
[Wizardsardine](https://wizardsardine.com). The wallet itself lives in
[wizardsardine/liana](https://github.com/wizardsardine/liana).

The site is built with [Fumadocs](https://fumadocs.dev) on Next.js and exported
as static files, so any host that serves a folder can serve it.

## Run the site locally

You need Node 22.16.0 (`.nvmrc`) and pnpm 9.

```bash
pnpm install
pnpm dev
```

The development server answers on `http://localhost:3000` and reloads a page
when you save its file.

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` | Starts the development server. |
| `pnpm build` | Exports the site to `out/`. |
| `pnpm preview` | Serves `out/` the way the host does: trailing-slash redirects, the 404 page, byte ranges. |
| `pnpm verify` | Runs the type check, the linter, the contrast check, the Liana version check, the changelog thumbnail check, then the build. |
| `pnpm test:e2e` | Runs the Playwright tests against `out/`, at a desktop and a phone size. |
| `pnpm lint:fix` | Formats the code and applies the fixes Biome has. |

`pnpm test:e2e` tests the last build. Before the first run, install its browser:

```bash
pnpm exec playwright install chromium
```

## Repository layout

| Path | Holds |
|---|---|
| `content/` | The pages, in MDX. The directory tree is the URL tree. |
| `public/` | The images, the clips and the logos. |
| `src/` | The site: layouts, components, stylesheets. |
| `hosting.config.mjs` | The headers, the redirects and the content types the server sends. |
| `scripts/` | The checks that `pnpm verify` runs, the `.htaccess` generator, and the server behind `pnpm preview`. |
| `tests/e2e/` | The Playwright tests. |

## Contribute

- [CONTRIBUTING.md](CONTRIBUTING.md) shows how to report a wrong page or send a
  fix.
- [AGENTS.md](AGENTS.md) is the style guide: vocabulary, components, page
  structure, branches and commits.
- [DESIGN.md](DESIGN.md) records the design decisions. Read it before you change
  anything visual.

## Deploy

The site is plain files on the Apache shared hosting of lianawallet.com,
published with `rsync` like that site. `pnpm build` writes it to `out/`, with an
`.htaccess` generated from `hosting.config.mjs`: change headers and redirects
there.

1. Once, in the OVH control panel, add `docs.lianawallet.com` under **Multisite**,
   SSL on, with a root folder beside the site's, never inside it.
2. From a clean `main`, with Node from `.nvmrc` and pnpm from `package.json`, set
   `DOCS_DEST` to `<ssh-user>@<ssh-host>:<docs-folder>/`, then build and publish.
   Read the dry run, every `deleting` line, then run it without `--dry-run`:

   ```bash
   pnpm install --frozen-lockfile && pnpm build
   rsync -avz --delete --dry-run --exclude '/.ovhconfig' out/ "$DOCS_DEST"
   ```

3. Check: the CSP and no `x-robots-tag`, 200, 206. The host refuses curl's agent.

   ```bash
   curl -fsSI -A 'Mozilla/5.0' https://docs.lianawallet.com/ | grep -iE 'content-security-policy|x-robots-tag'
   curl -fsSL -A 'Mozilla/5.0' -o /dev/null -w '%{http_code}\n' https://docs.lianawallet.com/guides/recovery/inherited-a-wallet
   curl -fsS -A 'Mozilla/5.0' -r 0-99 -o /dev/null -w '%{http_code}\n' https://docs.lianawallet.com/videos/get-started/open-download-window.mp4
   ```

The canonical links, the sitemap and `robots.txt` name
`https://docs.lianawallet.com`, and every other hostname gets `noindex`. To build
for another origin, such as a staging copy, set `NEXT_PUBLIC_SITE_URL`.

## License

| Files | License |
|---|---|
| The documentation: `content/`, `public/images/` and `public/videos/` | [CC BY-SA 4.0](LICENSES/CC-BY-SA-4.0.txt) |
| The site: every other file | [BSD-3-Clause](LICENSE) |

The changelog takes text and screenshots from the `CHANGELOG.md` and the release
notes of [Liana](https://github.com/wizardsardine/liana), which are
BSD-3-Clause, copyright The Liana developers.

Four kinds of files are under neither license and stay with their owners:

- **Fonts:** The Helvetica Neue files in `src/app/fonts/` are proprietary.
- **Logos:** The Liana and Wizardsardine logos in `public/logos/` and the
  favicon, `src/app/icon.png`, are trademarks of Wizardsardine.
- **Device photos:** The photos of the signing devices in
  `public/images/devices/models/` belong to the manufacturers of the devices.
- **Other marks:** The marks of other companies drawn in `src/components/` are
  trademarks of their owners.

[REUSE.toml](REUSE.toml) gives the license of every file, and
[LICENSES/](LICENSES/) holds the texts and the notices of these exceptions.
