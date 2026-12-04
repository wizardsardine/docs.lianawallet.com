/**
 * The accent of a page or of a link to it.
 *
 * Liana Business has the blue of its brand where the rest of the documentation
 * has the Liana green: on its own pages and on any card that leads to them. A
 * component marks that with `data-accent="business"`, and liana.tokens.css
 * (LAYER 2b) swaps the accent roles under it. Every other page and link gets no
 * attribute and keeps the green. See DESIGN.md, "The business accent".
 */
export type Accent = 'business';

const businessRoot = '/services/liana-business';

/** `'business'` for a Liana Business page or a link to one, otherwise nothing. */
export function accentFor(href: string | undefined): Accent | undefined {
  if (!href) return undefined;
  // A link may carry a fragment or a query, and may or may not end in a slash.
  const path = href.replace(/[#?].*$/, '');
  return path === businessRoot || path.startsWith(`${businessRoot}/`) ? 'business' : undefined;
}
