import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * The two badge shapes the design system defines (DESIGN.md).
 *
 * They are not interchangeable, and mixing them is the most common way to make
 * a documentation page look wrong: a Tag is grey and technical, a Pill is
 * accented and brand-carrying.
 */

/**
 * `<Tag>`: neutral metadata. Symmetric 4 px radius, 11 px uppercase, grey.
 *
 * Use for a page type, a status, a script type: `GUIDE`, `EXPERIMENTAL`,
 * `P2WSH`. Never for a product name.
 *
 * No petal here on purpose: over five characters an asymmetric radius reads as
 * a rendering fault rather than a shape (DESIGN.md).
 */
export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn('liana-tag', className)}>{children}</span>;
}

/**
 * `<Pill>`: an accented brand notion. Petal pill radius (`0 16px`), 16 px.
 *
 * Use for `Liana Wallet`, `Community Edition`, the same thing the
 * site does on its plan cards. One or two per page, never as a status.
 */
export function Pill({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn('liana-pill', className)}>{children}</span>;
}

/**
 * `<MinVersion v="14.0" />`: "Requires Liana 14.0 or later".
 *
 * This is the site's answer to versioned documentation, and it is a deliberate
 * trade. Maintaining a folder tree per release would tax every single edit
 * forever, for a quarterly desktop app whose users are told to run the latest
 * build. A sentence-level badge answers the question a reader actually has,
 * "does my version do this?", at the exact place they ask it.
 *
 * Rendered as a Tag, because a version requirement is metadata, not branding.
 */
export function MinVersion({ v, className }: { v: string; className?: string }) {
  return (
    <Tag className={cn('align-middle', className)}>
      <span className="sr-only">Requires </span>
      Liana {v}+
    </Tag>
  );
}
