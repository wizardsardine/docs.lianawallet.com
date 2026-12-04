import { existsSync } from 'node:fs';
import { join } from 'node:path';
import Link from 'fumadocs-core/link';
import { formatDate } from '@/components/mdx/release-meta';
import { source } from '@/lib/source';

/**
 * The release notes as cards, on the changelog index.
 *
 * Built from the release pages themselves, never typed into the index: the
 * version, the date, the description and the `summary` come from each page's
 * frontmatter, and the picture is the illustration that opens the page. A new
 * release page shows up here the moment it exists, newest first, and a date
 * fixed on the page is fixed here too.
 */

type Picture = { src: string; width: number; height: number };

type Release = {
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
function allReleases(): Promise<Release[]> {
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

/**
 * The picture of a card. Its `alt` is empty: the version, the date and the
 * words of the card are the link's name, and the drawing repeats them.
 */
function Thumbnail({ picture, eager }: { picture: Picture; eager?: boolean }) {
  return (
    // biome-ignore lint/performance/noImgElement: static export, no image server
    <img
      className="liana-release__picture"
      src={picture.src}
      alt=""
      width={picture.width}
      height={picture.height}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  );
}

/** The newest release, in one large card with its illustration. */
export async function LatestRelease() {
  const [latest] = await allReleases();
  if (!latest) return null;

  return (
    <Link href={latest.url} data-card className="liana-release liana-release--latest not-prose">
      {latest.picture ? <Thumbnail picture={latest.picture} eager /> : null}
      <span className="liana-release__text">
        <span className="liana-release__title">Liana {latest.version}</span>{' '}
        <time className="liana-release__date" dateTime={latest.date}>
          {formatDate(latest.date)}
        </time>{' '}
        {latest.description ? (
          <span className="liana-release__desc">{latest.description}</span>
        ) : null}
      </span>
    </Link>
  );
}

/** Every other release, newest first, in small cards with a thumbnail. */
export async function EarlierReleases() {
  const [, ...earlier] = await allReleases();

  return (
    <ul className="liana-releases not-prose">
      {earlier.map((release) => (
        <li key={release.url}>
          <Link href={release.url} data-card className="liana-release">
            {release.thumbnail ? <Thumbnail picture={release.thumbnail} /> : null}
            <span className="liana-release__text">
              <span className="liana-release__title">Liana {release.version}</span>{' '}
              <time className="liana-release__date" dateTime={release.date}>
                {formatDate(release.date)}
              </time>{' '}
              {release.summary ? (
                <span className="liana-release__desc">{release.summary}</span>
              ) : null}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
