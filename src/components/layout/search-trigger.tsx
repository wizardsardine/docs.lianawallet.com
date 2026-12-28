'use client';

import { useSearchContext } from 'fumadocs-ui/contexts/search';
import { Search } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

/**
 * The desktop search trigger, the size of a small button.
 *
 * fumadocs' `FullSearchTrigger` is a 384 px field that sits in the middle of the
 * header row. Next to Download it would dwarf it, so this one takes the same
 * `.liana-btn-sm` classes as Download, and lands on the same 34 px. It keeps
 * the `data-search-full` attribute (liana.chrome.css, section 4) and the
 * `hideIfDisabled` contract of the slot it replaces.
 *
 * The key hint reads whatever `SearchProvider` binds, so it says ⌘ on a Mac and
 * Ctrl elsewhere, and disappears if the hotkey is ever removed.
 */
export function CompactSearchTrigger({
  hideIfDisabled,
  className,
  ...props
}: ComponentProps<'button'> & { hideIfDisabled?: boolean }) {
  const { enabled, hotKey, setOpenSearch } = useSearchContext();
  if (hideIfDisabled && !enabled) return null;

  return (
    <button
      type="button"
      data-search-full=""
      aria-label="Open search"
      {...props}
      className={cn(
        'liana-btn liana-btn-secondary liana-btn-sm liana-search-trigger',
        className,
      )}
      onClick={() => setOpenSearch(true)}
    >
      <Search aria-hidden className="size-4" />
      Search
      {hotKey.length > 0 && (
        <kbd aria-hidden className="liana-search-trigger__key">
          {hotKey.map((k) => (
            <span key={typeof k.key === 'string' ? k.key : 'modifier'}>{k.display}</span>
          ))}
        </kbd>
      )}
    </button>
  );
}

/**
 * The same action as a button of an article, for the 404. It opens the search
 * under a finger as well as under a pointer, where a line that said "press
 * Ctrl K" left a phone with nothing to press.
 */
export function SearchButton() {
  const { enabled, setOpenSearch } = useSearchContext();
  if (!enabled) return null;

  return (
    <button
      type="button"
      className="liana-btn liana-btn-primary"
      onClick={() => setOpenSearch(true)}
    >
      <Search aria-hidden className="size-4" />
      Search the documentation
    </button>
  );
}
