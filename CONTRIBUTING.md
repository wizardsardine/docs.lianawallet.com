# Contribute to the Liana documentation

This repository holds the documentation only. Report a bug in Liana to
[wizardsardine/liana](https://github.com/wizardsardine/liana/issues). Report a
vulnerability through the process on
[lianawallet.com/security](https://lianawallet.com/security/), never in a
public issue.

Every change reaches `master` through a pull request. Nobody commits to `master`
directly.

## Report a wrong page

[Open an issue](../../issues/new/choose). Name the page, quote what it says,
and say what is right.

## Fix a page

1. Create a branch from an up-to-date `master`, named as
   [Branching](AGENTS.md#branching) says.
2. Edit the `.mdx` file under `content/`, following the style guide in
   [AGENTS.md](AGENTS.md). To add a page, follow [Pages](AGENTS.md#pages).
3. Read the page on the development server, which
   [Run the site locally](README.md#run-the-site-locally) starts.
4. Check every version number, firmware version, command and interface label
   against its source: the
   [Liana repository](https://github.com/wizardsardine/liana) or the
   manufacturer's documentation. These pages document software that holds
   bitcoin, and a wrong number that looks right does more harm than a gap.
5. Run the checks:

   ```bash
   pnpm verify
   ```

6. Commit as [Commits](AGENTS.md#commits) says, then open a pull request.

## Change the site

For a change to the layout, the styling, the navigation or the build:

1. Read [DESIGN.md](DESIGN.md). Take every color, size and radius from a token.
   If the value you need has no token, open an issue before you write the
   change.
2. If you add, remove or upgrade a dependency, write the new
   `pnpmDeps.hash` in `nix/package.nix` in the same pull request. Without
   it, the `nix build` check fails, and its error gives the new hash on its
   `got:` line.
3. Run the checks, then the end-to-end tests:

   ```bash
   pnpm verify
   pnpm test:e2e
   ```

   The tests assert the design itself: type scale, radii, focus ring, touch
   targets, no horizontal scroll at 320 px.

## License of your contribution

You release your changes under the license of the files you touch: CC BY-SA 4.0
for the pages, the images and the clips, BSD-3-Clause for every other file.
[License](README.md#license) gives the split.
