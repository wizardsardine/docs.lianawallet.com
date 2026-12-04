import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { source } from '@/lib/source';

/**
 * Every release page of the changelog, newest first.
 *
 * Built from the release pages themselves, never typed into the index: the
 * version, the date, the description and the `summary` come from each page's
 * frontmatter, and the picture is the illustration that opens the page. The
 * cards of `src/components/mdx/releases.tsx` and their Markdown twin
 * (`src/lib/releases-markdown.ts`) both read this list.
 */

export type Picture = { src: string; width: number; height: number };

export type Release = {
  url: string;
  version: string;
  date: string;
  description?: string;
  summary?: string;
  picture?: Picture;
  thumbnail?: Picture;
};

/**
 * The small copy of an illustration, written by scripts/changelog-thumbs.mjs
 * next to it at twice the size a small card shows it. `pnpm verify` fails
 * when one is missing; the full file stands in until the script runs.
 */
const THUMBNAIL = { width: 224, height: 112 };

function thumbnailOf(picture: Picture): Picture {
  const src = picture.src.replace(/\.webp$/, '-thumb.webp');
  return existsSync(join(process.cwd(), 'public', src)) ? { src, ...THUMBNAIL } : picture;
}

/**
 * The first `<Figure>` of a release page, which is its illustration. Read from
 * the page's own source, so the index never names an image a second time. A
 * page that opens on no figure gets a card with no picture.
 */
const FIRST_FIGURE = /<Figure\b([^>]*?)\/>/s;

function pictureOf(raw: string): Picture | undefined {
  const attributes = FIRST_FIGURE.exec(raw)?.[1];
  if (!attributes) return undefined;
  const src = /\bsrc="([^"]+)"/.exec(attributes)?.[1];
  const width = Number(/\bwidth=\{(\d+)\}/.exec(attributes)?.[1]);
  const height = Number(/\bheight=\{(\d+)\}/.exec(attributes)?.[1]);
  if (!src?.startsWith('/images/changelog/') || !width || !height) return undefined;
  return { src, width, height };
}

let releases: Promise<Release[]> | undefined;

/** Every release page, newest first. Built once per process. */
export function allReleases(): Promise<Release[]> {
  releases ??= Promise.all(
    source
      .getPages()
      .filter((page) => page.slugs[0] === 'changelog' && page.data.version && page.data.date)
      .map(async (page) => {
        const picture = pictureOf(await page.data.getText('raw'));
        return {
          url: page.url.endsWith('/') ? page.url : `${page.url}/`,
          version: page.data.version as string,
          date: page.data.date as string,
          description: page.data.description,
          summary: page.data.summary,
          picture,
          thumbnail: picture ? thumbnailOf(picture) : undefined,
        };
      }),
  ).then((list) => list.sort((a, b) => b.date.localeCompare(a.date)));
  return releases;
}
