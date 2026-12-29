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
| `scripts/` | The checks that `pnpm verify` runs, the `.htaccess` and `nginx.conf` generators, and the server behind `pnpm preview`. |
| `flake.nix`, `nix/` | The Nix package of the site and its NixOS module. |
| `tests/e2e/` | The Playwright tests. |

## Contribute

- [CONTRIBUTING.md](CONTRIBUTING.md) shows how to report a wrong page or send a
  fix.
- [AGENTS.md](AGENTS.md) is the style guide: vocabulary, components, page
  structure, branches and commits.
- [DESIGN.md](DESIGN.md) records the design decisions. Read it before you change
  anything visual.

## Deploy

The site is plain files, served over HTTPS by Apache or nginx. The headers, the
redirects and the content types they send come from `hosting.config.mjs`:
change them there. The repository turns that file into an `.htaccess` for
Apache and an `nginx.conf` for nginx.

### Serve it with Apache

`pnpm build` writes the site to `out/`, with the `.htaccess` that
`scripts/write-htaccess.mjs` generates. Serve it from any Apache 2.4 that
honours `.htaccess`, with `out/` as the site root. That root must not sit under
a folder with an `.htaccess` of its own: Apache would apply both.

Build from a clean `master`, with Node from `.nvmrc` and pnpm from `package.json`,
then copy `out/` to the site root, set in `DOCS_DEST` as `<user>@<host>:<path>/`.
Read the dry run before you drop `--dry-run`:

```bash
pnpm install --frozen-lockfile && pnpm build
rsync -avz --delete --dry-run out/ "$DOCS_DEST"
```

### Serve it with nginx

The flake builds the package `ws-docs`:

```bash
nix build .#ws-docs
```

`result/site/` holds the site, without the `.htaccess`. `result/nginx.conf`,
which `scripts/write-nginx.mjs` generates, is the body of an nginx `server`
block: its `listen`, `server_name` and `root` are yours. It sends no redirect
to HTTPS, so put a proxy that ends TLS in front of nginx.

On NixOS, the module `nixosModules.ws-docs` serves the package as an nginx
virtual host named `docs.lianawallet.com`, which `hostName` changes:

```nix
services.ws-docs = {
  enable = true;
  listen = { addr = "127.0.0.1"; port = 8000; };
};
```

The module also serves `https://docs.lianawallet.com/commit.txt`: the full hash
of the commit the site runs, as plain text. The legal bar of every page shows
its first seven characters, on any host.

### Check the site

Check the CSP and no `x-robots-tag`, then a page (200) and a clip (206):

```bash
curl -fsSI https://docs.lianawallet.com/ | grep -iE 'content-security-policy|x-robots-tag'
curl -fsSL -o /dev/null -w '%{http_code}\n' https://docs.lianawallet.com/guides/recovery/inherited-a-wallet
curl -fsS -r 0-99 -o /dev/null -w '%{http_code}\n' https://docs.lianawallet.com/videos/get-started/open-download-window.mp4
```

The canonical links, the sitemap and `robots.txt` name
`https://docs.lianawallet.com`, and every other hostname gets `noindex`. To build
for another origin, such as a staging copy, set `NEXT_PUBLIC_SITE_URL`. To build
from a copy without `.git`, set `DOCS_COMMIT` to the hash of its commit.

## License

| Files | License |
|---|---|
| The documentation: `content/`, `public/images/` and `public/videos/` | [CC BY-SA 4.0](LICENSES/CC-BY-SA-4.0.txt) |
| The site: every other file | [BSD-3-Clause](LICENSE) |

The changelog takes text and screenshots from the `CHANGELOG.md` and the release
notes of [Liana](https://github.com/wizardsardine/liana), which are
BSD-3-Clause, copyright The Liana developers.

Five kinds of files hold material that is under neither license and stays with
its owners:

- **Fonts:** The Helvetica Neue files in `src/app/fonts/` are proprietary.
- **Logos:** The Liana and Wizardsardine logos in `public/logos/` and the
  favicon, `src/app/icon.png`, are trademarks of Wizardsardine.
- **Device photos:** The photos of the signing devices in
  `public/images/devices/models/` belong to the manufacturers of the devices.
- **Device frames:** The picture of a device around some of the screens comes
  from the simulator of that device. The screen itself is documentation.
- **Other marks:** The marks of other companies drawn in `src/components/` are
  trademarks of their owners.

The IBM Plex Mono files in `src/app/fonts/` are under the
[SIL Open Font License 1.1](LICENSES/OFL-1.1.txt), copyright IBM Corp.

[REUSE.toml](REUSE.toml) gives the license of every file, and
[LICENSES/](LICENSES/) holds the texts and the notices of these exceptions.
