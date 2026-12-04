'use client';

import { usePathname } from 'fumadocs-core/framework';
import Link from 'fumadocs-core/link';
import { buttonVariants } from 'fumadocs-ui/components/ui/button';
import { useNotebookLayout } from 'fumadocs-ui/layouts/notebook';
import { isLayoutTabActive, LinkItem } from 'fumadocs-ui/layouts/shared';
import { Sidebar } from 'lucide-react';
import { useMemo } from 'react';
import { cn } from '@/lib/cn';

/**
 * The documentation header, on one row.
 *
 * WHY A HEADER SLOT AND NOT CSS
 * fumadocs' notebook header (`layouts/notebook/slots/header`) stacks two rows:
 * the brand, the search field and the links in `[data-header-body]`, and the
 * section tabs underneath in `[data-header-tabs]`, for 96 px in total. Folding
 * them into one row from CSS means `display: contents` on the body, `order` on
 * five anonymous divs and a border moved up a level, all of it keyed to class
 * names inside node_modules that the next minor release can rename. `slots.header`
 * is the documented replacement point (the `nav.component` prop is deprecated
 * in its favour), and `useNotebookLayout()` hands back everything the stock
 * header reads: the tabs, the link items, the search and sidebar triggers. So
 * the header is written out here, in the order the reader sees it:
 *
 *   [brand] [tabs ...] ................................. [Search] [Download]
 *
 * The community links (Telegram, Discord, GitHub) live at the foot of the
 * sidebar, with the legal bar, where they are on screen at every width: in the
 * header they pushed the row over its tabs between 1024 and 1280 px.
 *
 * The attribute names fumadocs uses (`#nd-subnav`, `data-header-body`,
 * `data-header-tabs`, `data-search-full`) are kept, so liana.chrome.css and the
 * e2e locators do not know the difference.
 *
 * The header sets `--fd-header-height` through the `layout:` variant exactly as
 * fumadocs does; the sidebar, the outline and every `scroll-margin-top` derive
 * their offset from that one variable.
 *
 * BREAKPOINTS
 * Below `md` (768 px): brand, Download, the compact search icon and the drawer
 * trigger. The section tabs live in the drawer. From `md` the search field
 * joins the row, and the sidebar is on screen with its section switcher at the
 * top. From 68rem (1088 px) the seven tabs join the row, text only, and the
 * sidebar's switcher goes (liana.chrome.css, the switcher).
 *
 * Why 68rem: the row needs 1041 px with the tabs 20 px apart (24 px gutters,
 * 98 px brand, 24 px to the tabs, 585 px of tabs, 24 px, 262 px of Search and
 * Download), measured on the build. At 1088 px that leaves 71 px between the
 * last tab and Search. Below it the tabs and the search button cannot share the
 * row with room to spare, so the tabs wait. From `xl` (1280 px) the spacing
 * opens up: 32 px after the brand, 24 px between tabs. In rem, so the threshold
 * moves with the reader's font size, as the tabs' widths do.
 *
 * Nothing changes shape at any width: a group is either on the row or in the
 * sidebar.
 */
export function DocsHeader() {
  const { slots, navItems, props } = useNotebookLayout();
  const { tabs } = props;
  // A node here (src/lib/layout.shared.tsx). fumadocs also accepts a component
  // that renders its own link, which would nest one anchor in another.
  const title = props.nav?.title;
  const others = navItems.filter((item) => item.type !== 'icon');

  return (
    <header
      id="nd-subnav"
      data-transparent="false"
      className="sticky top-(--fd-docs-row-1) z-10 [grid-area:header] layout:[--fd-header-height:--spacing(12)]"
    >
      <div data-header-body="" className="flex h-12 items-center gap-6 border-b px-4 md:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-6 self-stretch xl:gap-8">
          <Link
            href="/"
            className="liana-brand-link inline-flex shrink-0 items-center gap-2.5 font-semibold"
          >
            {typeof title === 'function' ? null : title}
          </Link>
          {props.nav?.children}
          {tabs.length > 0 && <SectionTabs tabs={tabs} />}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {slots.searchTrigger && (
            <slots.searchTrigger.full hideIfDisabled className="max-md:hidden" />
          )}

          {others.map((item, i) => (
            <NavbarItem key={item.type === 'custom' ? i : item.url} item={item} />
          ))}

          <div className="flex items-center md:hidden">
            {slots.searchTrigger && <slots.searchTrigger.sm hideIfDisabled className="p-2" />}
            {slots.sidebar && (
              <slots.sidebar.trigger
                className={buttonVariants({
                  color: 'ghost',
                  size: 'icon-sm',
                  className: '-me-1.5 p-2',
                })}
              >
                <Sidebar />
              </slots.sidebar.trigger>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

type Tabs = ReturnType<typeof useNotebookLayout>['props']['tabs'];
type NavItem = ReturnType<typeof useNotebookLayout>['navItems'][number];

/**
 * The seven section tabs, right of the brand. Same active-tab resolution as the
 * stock strip (`isLayoutTabActive`, last match wins, so a nested section beats
 * its parent). The anchors stretch to the row's full height, which puts the
 * animated underline of liana.chrome.css on the header's bottom rule.
 */
function SectionTabs({ tabs }: { tabs: Tabs }) {
  const pathname = usePathname();
  const selected = useMemo(() => {
    // Last match wins, as in the stock strip: a nested section beats its parent.
    for (let i = tabs.length - 1; i >= 0; i--) {
      const tab = tabs[i];
      if (tab && isLayoutTabActive(tab, pathname)) return i;
    }
    return -1;
  }, [tabs, pathname]);

  return (
    <nav
      aria-label="Sections"
      data-header-tabs=""
      className="flex min-w-0 items-stretch gap-5 self-stretch max-[68rem]:hidden xl:gap-6"
    >
      {tabs.map((tab, i) => {
        const { title, url, unlisted, props: { className, ...rest } = {} } = tab;
        const active = selected === i;
        return (
          <Link
            key={url}
            href={url}
            data-active={active}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'inline-flex items-center gap-2 text-nowrap font-medium text-fd-muted-foreground',
              unlisted && !active && 'hidden',
              className,
            )}
            {...rest}
          >
            {title}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * A non-icon link item: Download is `custom`, and renders as given. No `menu`
 * item is configured (src/lib/layout.shared.tsx); one would need the popover
 * the stock header carries, and is dropped here rather than half-rendered.
 */
function NavbarItem({ item }: { item: NavItem }) {
  if (item.type === 'custom') return item.children;
  if (item.type === 'menu') return null;
  return (
    <LinkItem
      item={item}
      className="text-sm text-fd-muted-foreground transition-colors hover:text-fd-accent-foreground data-[active=true]:text-fd-primary"
    >
      {item.text}
    </LinkItem>
  );
}
