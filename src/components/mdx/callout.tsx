import { Info, Lightbulb, OctagonAlert, TriangleAlert } from 'lucide-react';
import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * Callouts, rebuilt.
 *
 * fumadocs' own `<Callout>` folds `tip` into `info`, draws `error` with a
 * crossed circle, fills the icon with the state colour, adds a bar down the
 * left edge and a drop shadow, and exposes nothing stable to style against
 * except an inline `--callout-color`. Four of those are wrong for this site and
 * the last one is fragile.
 *
 * This one renders four states, each with its own Lucide glyph, and marks the
 * box with `data-callout="<type>"` so liana.chrome.css can paint it. The
 * markup is otherwise the same shape as fumadocs': a root, an icon, then a
 * title paragraph and the body.
 *
 * The four states and when to use them are in AGENTS.md. `warning` is accepted
 * as a spelling of `warn` so a page copied from fumadocs' docs still renders.
 */
export type CalloutType = 'error' | 'warn' | 'tip' | 'info';

const ICONS: Record<CalloutType, typeof Info> = {
  error: OctagonAlert,
  warn: TriangleAlert,
  tip: Lightbulb,
  info: Info,
};

function resolveType(type: string | undefined): CalloutType {
  if (type === 'warning') return 'warn';
  if (type === 'error' || type === 'warn' || type === 'tip') return type;
  return 'info';
}

export interface CalloutProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  type?: CalloutType | 'warning';
  title?: ReactNode;
  icon?: ReactNode;
}

export function Callout({ type, title, icon, children, className, ...props }: CalloutProps) {
  const state = resolveType(type);
  const Icon = ICONS[state];
  return (
    <div data-callout={state} className={cn('liana-callout', className)} {...props}>
      {icon ?? <Icon aria-hidden="true" />}
      <div className="liana-callout-content">
        {title ? <p className="liana-callout-title">{title}</p> : null}
        <div className="liana-callout-body">{children}</div>
      </div>
    </div>
  );
}
