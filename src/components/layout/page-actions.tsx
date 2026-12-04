'use client';

import { usePathname } from 'fumadocs-core/framework';
import { buttonVariants } from 'fumadocs-ui/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from 'fumadocs-ui/components/ui/popover';
import { useCopyButton } from 'fumadocs-ui/utils/use-copy-button';
import { Check, ChevronDown, Copy, ExternalLinkIcon, TextIcon } from 'lucide-react';
import { type ReactNode, useMemo, useState } from 'react';
import { cn } from '@/lib/cn';
import { AnthropicMark, CursorMark, GitHubMark, OpenAIMark } from './page-action-marks';

/**
 * The page actions, as one split button above the title.
 *
 * fumadocs ships two separate controls: `MarkdownCopyButton` ("Copy Markdown")
 * and `ViewOptionsPopover` ("Open", a popover of links). Side by side they read
 * as two unrelated pills. Here they share one bordered petal: the left segment
 * copies the page, the right segment (a chevron) opens the same popover.
 *
 * What is reused: fumadocs' popover primitives and button classes, and
 * `useCopyButton` for the "Copied" state and its timer.
 *
 * What is rebuilt: the menu itself, `OpenInMenu` below. fumadocs'
 * `ViewOptionsPopover` hard-wires its entries, Scira AI among them, with no way
 * to drop one. The rebuild keeps its markup, classes and links, and lists five
 * entries only: GitHub, Markdown, ChatGPT, Claude, Cursor.
 *
 * What is reimplemented: the copy button's body. `MarkdownCopyButton` hard-wires
 * its label ("Copy Markdown"), its `buttonVariants` classes and its 14 px icons,
 * and the label is the point: "Copy page" says what the reader gets, "Copy
 * Markdown" names the format. The fetch, the cache and the clipboard call are
 * the same as fumadocs', line for line where it matters: the `ClipboardItem`
 * form keeps Safari's user-gesture window open while the fetch is in flight.
 */

/** One fetch per page per session, as in fumadocs. */
const cache = new Map<string, Promise<string>>();

export function PageActions({
  markdownUrl,
  githubUrl,
}: {
  markdownUrl: string;
  githubUrl: string;
}) {
  const [isLoading, setLoading] = useState(false);
  const [checked, onClick] = useCopyButton(async () => {
    const cached = cache.get(markdownUrl);
    if (cached) return navigator.clipboard.writeText(await cached);

    setLoading(true);
    try {
      const promise = fetch(markdownUrl).then((res) => res.text());
      cache.set(markdownUrl, promise);
      await navigator.clipboard.write([new ClipboardItem({ 'text/plain': promise })]);
    } finally {
      setLoading(false);
    }
  });

  return (
    /* A fieldset is the native group; its UA margin, padding and border are
       reset in liana.chrome.css. */
    <fieldset className="liana-page-action-group" aria-label="Page actions">
      <button
        type="button"
        className="liana-page-action liana-page-action-copy"
        disabled={isLoading}
        onClick={onClick}
      >
        {checked ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        {/* `aria-live` announces the swap to "Copied" without moving focus. */}
        <span aria-live="polite">{checked ? 'Copied' : 'Copy page'}</span>
      </button>

      <OpenInMenu markdownUrl={markdownUrl} githubUrl={githubUrl} />
    </fieldset>
  );
}

/**
 * The right segment: a chevron that opens the list of other ways to open the
 * page. Same markup and classes as fumadocs' `ViewOptionsPopover` (16.13), so
 * the styling in liana.chrome.css and the Radix behavior are unchanged.
 */
function OpenInMenu({ markdownUrl, githubUrl }: { markdownUrl: string; githubUrl: string }) {
  const pathname = usePathname();
  const items = useMemo<{ title: string; href: string; icon: ReactNode }[]>(() => {
    // The full URL once in the browser, so an assistant can fetch the page.
    const pageUrl =
      typeof window === 'undefined' ? pathname : new URL(pathname, window.location.origin);
    const q = `Read ${String(pageUrl)}, I want to ask questions about it.`;
    return [
      { title: 'Open in GitHub', href: githubUrl, icon: <GitHubMark /> },
      { title: 'View as Markdown', href: markdownUrl, icon: <TextIcon aria-hidden="true" /> },
      {
        title: 'Open in ChatGPT',
        href: `https://chatgpt.com/?${new URLSearchParams({ prompt: q, hints: 'search' })}`,
        icon: <OpenAIMark />,
      },
      {
        title: 'Open in Claude',
        href: `https://claude.ai/new?${new URLSearchParams({ q })}`,
        icon: <AnthropicMark />,
      },
      {
        title: 'Open in Cursor',
        href: `https://cursor.com/link/prompt?${new URLSearchParams({ text: q })}`,
        icon: <CursorMark />,
      },
    ];
  }, [githubUrl, markdownUrl, pathname]);

  return (
    <Popover>
      {/*
        The trigger's only visible content is the chevron, so the span is a
        name for screen readers alone. Radix already announces the popover as a
        dialog, which is what it is: a list of links, with no arrow-key
        navigation, so "menu" would overpromise.
      */}
      <PopoverTrigger
        aria-label="More ways to open this page"
        className={cn(
          buttonVariants({ color: 'secondary', size: 'sm' }),
          'gap-2 data-[state=open]:bg-fd-accent data-[state=open]:text-fd-accent-foreground',
          'liana-page-action liana-page-action-menu',
        )}
      >
        <span className="sr-only">More ways to open this page</span>
        <ChevronDown className="size-3.5 text-fd-muted-foreground" aria-hidden="true" />
      </PopoverTrigger>
      {/* Its edge on the group's edge, and never against the screen's: the
          trigger sits at the end of the row, and a centred popover ran past
          the column on a desktop and to the bezel on a phone. */}
      <PopoverContent align="end" collisionPadding={16} className="flex flex-col">
        {items.map((item) => (
          <a
            key={item.href}
            href={item.href}
            rel="noreferrer noopener"
            target="_blank"
            className="text-sm p-2 rounded-lg inline-flex items-center gap-2 hover:text-fd-accent-foreground hover:bg-fd-accent [&_svg]:size-4"
          >
            {item.icon}
            {item.title}
            <ExternalLinkIcon
              className="text-fd-muted-foreground size-3.5 ms-auto"
              aria-hidden="true"
            />
          </a>
        ))}
      </PopoverContent>
    </Popover>
  );
}
