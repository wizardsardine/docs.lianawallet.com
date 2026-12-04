import Link from 'fumadocs-core/link';
import { flattenTree } from 'fumadocs-core/page-tree';
import type { ComponentProps, ReactNode } from 'react';
import { accentFor } from '@/lib/accent';
import { cn } from '@/lib/cn';
import { source } from '@/lib/source';

/**
 * Every page already declares an icon in its frontmatter, for the sidebar. A
 * card that links to a page therefore has one available without anyone writing
 * it twice, so the icon is looked up from the page tree rather than passed in.
 *
 * The alternative was `icon={<Send />}` on 154 cards, each needing an import in
 * its `.mdx` file, each free to disagree with the sidebar, and all of them
 * silently wrong the day a page changes its icon. This cannot drift.
 *
 * Built once per process. `getPageTree()` is memoised by the loader and the
 * content set is fixed at build time, so there is nothing to invalidate.
 */
let iconIndex: Map<string, ReactNode> | undefined;

function iconForHref(href: string): ReactNode {
  iconIndex ??= new Map(
    flattenTree(source.getPageTree().children)
      .filter((page) => page.icon)
      .map((page) => [page.url, page.icon]),
  );

  // A card may point at a section of a page (`/devices/ledger/#connect`); the
  // icon belongs to the page, so the fragment and any query go first.
  const path = href.replace(/[#?].*$/, '');

  // Links are authored with the trailing slash `trailingSlash: true` produces;
  // the page tree stores them without. Look both ways rather than depending on
  // which convention a given card happened to use.
  return iconIndex.get(path) ?? iconIndex.get(path.replace(/\/$/, '')) ?? null;
}

/**
 * Cards, rebuilt.
 *
 * fumadocs' own `<Card>` is a lifted grey slab: `bg-fd-card` (#1C1C1C on this
 * palette), 16 px of padding, a 14 px/500 title, and a 16 px icon inside a
 * bordered chip carrying `shadow-md`, a drop shadow, which the design system
 * forbids in dark. Hover changes the background. Every one of those decisions
 * works against a black page, and together they are what "the cards are ugly and
 * grey" means.
 *
 * This is the shape the best documentation sites converged on instead:
 *
 *   · the card surface IS the page: no fill, just a 1 px veil border;
 *   · hover changes the border colour and nothing else, so nothing shifts;
 *   · the icon is bare and large (24 px), never chipped;
 *   · title and description are the same size, and hierarchy comes from weight
 *     and colour rather than from shrinking the title to caption size;
 *   · 24 px of padding, not 16.
 *
 * Registered after the spread in `src/components/mdx.tsx`, so it shadows the
 * default without anything in `content/` changing.
 */

export function Cards({ className, ...props }: ComponentProps<'div'>) {
  return <div {...props} className={cn('liana-cards not-prose', className)} />;
}

export function Card({
  icon,
  title,
  description,
  href,
  className,
  children,
  ...props
}: Omit<ComponentProps<'a'>, 'title'> & {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  href?: string;
}) {
  // An explicit icon still wins: an author who wants a different mark on a
  // card says so, and an external link has no page to inherit from.
  const mark = icon ?? (href?.startsWith('/') ? iconForHref(href) : null);

  const content = (
    <>
      {mark ? (
        <span aria-hidden className="liana-card__icon">
          {mark}
        </span>
      ) : null}
      <span className="liana-card__title">{title}</span>
      {description ? <span className="liana-card__desc">{description}</span> : null}
      {children ? <span className="liana-card__body">{children}</span> : null}
    </>
  );

  // `data-card` is the attribute the Fumadocs bridge already keys off, and
  // the one that keeps these out of the body-link styling.
  if (!href) {
    return (
      <div data-card className={cn('liana-card', className)}>
        {content}
      </div>
    );
  }

  // A card that leads to Liana Business takes its blue: border under the
  // pointer, icon, focus ring (src/lib/accent.ts). Any other card, none.
  return (
    <Link
      href={href}
      data-card
      data-accent={accentFor(href)}
      {...props}
      className={cn('liana-card', className)}
    >
      {content}
    </Link>
  );
}
