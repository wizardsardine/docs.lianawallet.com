#!/usr/bin/env node
/**
 * changelog-thumbs: the small pictures of the changelog index.
 *
 * WHY THIS EXISTS
 * The changelog index shows every earlier release in a small card, with the
 * illustration that opens its page as a 112 × 56 px thumbnail. The
 * illustrations are 1920 × 960 WebP files of 75 to 135 KB each: two dozen of
 * them is over 2 MB for pictures the size of a thumb. Each one gets a copy at
 * twice the size it shows, 224 × 112, for screens with a pixel ratio of 2.
 *
 * WHAT IT DOES
 * For every release page of content/changelog/, it reads the first `<Figure>`
 * (the illustration, `/images/changelog/<version>/<name>.webp`) and writes
 * `<name>-thumb.webp` next to it, in public/. The changelog index
 * (src/components/mdx/releases.tsx) uses that file when it exists.
 *
 *     node scripts/changelog-thumbs.mjs           # write the thumbnails
 *     node scripts/changelog-thumbs.mjs --check   # fail if one is missing
 *
 * `--check` runs in `pnpm verify`: a release page with no illustration, or
 * whose illustration has no thumbnail of the right size, fails the build
 * instead of showing an empty card or loading the full file on the index.
 * After you redraw an illustration, run the script again.
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import sharp from 'sharp';

const root = join(import.meta.dirname, '..');
const changelog = join(root, 'content', 'changelog');
const WIDTH = 224;
const HEIGHT = 112;
const check = process.argv.includes('--check');

/** The `src` of the first `<Figure>` of a page, when it is a changelog image. */
function illustrationOf(source) {
  const attributes = /<Figure\b([^>]*?)\/>/s.exec(source)?.[1];
  const src = attributes && /\bsrc="([^"]+)"/.exec(attributes)?.[1];
  return src?.startsWith('/images/changelog/') && src.endsWith('.webp') ? src : null;
}

/** Same rule as `thumbnailOf` in src/components/mdx/releases.tsx. */
function thumbnailOf(src) {
  return src.replace(/\.webp$/, '-thumb.webp');
}

const problems = [];
let written = 0;

for (const file of readdirSync(changelog).filter(
  (f) => f.endsWith('.mdx') && f !== 'index.mdx',
)) {
  const src = illustrationOf(readFileSync(join(changelog, file), 'utf8'));
  if (!src) {
    problems.push(`${file}: no illustration (a first <Figure> under /images/changelog/)`);
    continue;
  }
  const input = join(root, 'public', src);
  const output = join(root, 'public', thumbnailOf(src));
  if (!existsSync(input)) {
    problems.push(`${file}: ${src} does not exist`);
    continue;
  }

  if (check) {
    if (!existsSync(output)) {
      problems.push(`${file}: no thumbnail, run pnpm thumbs`);
      continue;
    }
    const { width, height } = await sharp(output).metadata();
    if (width !== WIDTH || height !== HEIGHT) {
      problems.push(
        `${relative(root, output)}: ${width} × ${height}, expected ${WIDTH} × ${HEIGHT}`,
      );
    }
    continue;
  }

  await sharp(input)
    .resize(WIDTH, HEIGHT, { fit: 'cover' })
    .webp({ quality: 82, effort: 6 })
    .toFile(output);
  written++;
}

if (problems.length) {
  for (const p of problems) console.error(`changelog-thumbs: ${p}`);
  process.exit(1);
}
console.log(
  check
    ? 'changelog-thumbs: every release illustration has its thumbnail'
    : `changelog-thumbs: wrote ${written} thumbnails`,
);
