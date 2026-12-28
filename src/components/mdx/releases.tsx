import Link from 'fumadocs-core/link';
import { formatDate } from '@/components/mdx/release-meta';
import { allReleases, type Picture } from '@/lib/releases';

/**
 * The release notes as cards, on the changelog index.
 *
 * Read from the release pages through `src/lib/releases.ts`: a new release page
 * shows up here the moment it exists, newest first, and a date fixed on the
 * page is fixed here too. `src/lib/releases-markdown.ts` writes the same cards
 * into the Markdown twin of the page.
 */

/**
 * The picture of a card. Its `alt` is empty: the version, the date and the
 * words of the card are the link's name, and the drawing repeats them.
 *
 * Always lazy, the large one at the top included. An eager image is preloaded
 * by every page that links to the changelog, which is all of them, through the
 * header: 131 KB for a drawing the reader does not see.
 */
function Thumbnail({ picture }: { picture: Picture }) {
  return (
    // biome-ignore lint/performance/noImgElement: static export, no image server
    <img
      className="liana-release__picture"
      src={picture.src}
      alt=""
      width={picture.width}
      height={picture.height}
      loading="lazy"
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
      {latest.picture ? <Thumbnail picture={latest.picture} /> : null}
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
