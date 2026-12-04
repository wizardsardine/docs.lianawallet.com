import { Tag } from '@/components/mdx/badges';

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

/**
 * Format an ISO date without `Intl`.
 *
 * `Intl.DateTimeFormat` resolves against whatever ICU data the build machine
 * ships, so the same commit could render "17 April 2026" locally and something
 * else on Cloudflare's build image. A static site should not have a
 * build-environment-dependent output.
 */
export function formatDate(iso: string): string {
  const [year, month, day] = iso.split('-');
  const name = MONTHS[Number(month) - 1];
  if (!year || !name || !day) return iso;
  return `${Number(day)} ${name} ${year}`;
}

/**
 * The metadata strip at the top of a release note, rendered from frontmatter.
 *
 * It is generated rather than typed into the page body so the version, the date
 * and the badges cannot drift from the fields that drive the changelog index and
 * the feed. Release notes carry facts; facts get one home.
 */
export function ReleaseMeta({
  version,
  date,
  release,
}: {
  version?: string;
  date?: string;
  release?: string;
}) {
  if (!version && !date) return null;

  return (
    <div
      className="not-prose mb-8 flex flex-wrap items-center gap-x-4 gap-y-2"
      style={{ fontSize: 'var(--liana-text-sm)' }}
    >
      {version ? <Tag>Version {version}</Tag> : null}

      {date ? (
        <time dateTime={date} style={{ color: 'var(--l-text-muted)' }}>
          {formatDate(date)}
        </time>
      ) : null}

      {release ? (
        <a href={release} className="liana-release-link">
          Assets and signatures on GitHub
        </a>
      ) : null}
    </div>
  );
}
