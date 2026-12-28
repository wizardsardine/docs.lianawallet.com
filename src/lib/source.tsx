import { type LoaderPlugin, loader } from 'fumadocs-core/source';
import { lucideIconsPlugin } from 'fumadocs-core/source/plugins/lucide-icons';
import { statusBadgesPlugin } from 'fumadocs-core/source/plugins/status-badges';
import { docs } from '@/.source/server';
import { brandIcon } from '@/components/brand-icons';
import { deviceIcon } from '@/components/device-icons';

/** The same shape as fumadocs' own icon plugin, which it does not export. */
type IconNode = { icon?: unknown };
const resolveBrandIcon = <T extends IconNode>(node: T): T => {
  if (typeof node.icon === 'string') {
    // Brand marks first, then the device silhouettes, and whatever is still a
    // string goes on to Lucide.
    node.icon = brandIcon(node.icon) ?? deviceIcon(node.icon) ?? node.icon;
  }
  return node;
};
const brandIconsPlugin: LoaderPlugin = {
  name: 'liana:brand-icons',
  transformPageTree: {
    file: resolveBrandIcon,
    separator: resolveBrandIcon,
    folder(node, _folderPath, metaPath) {
      // Fumadocs gives a folder its index page's icon when `meta.json` declares
      // none. In Devices the Overview page carries the brand mark and the
      // folder must not repeat it, so a folder only shows an icon its own
      // `meta.json` asked for.
      const meta = metaPath ? this.storage.read(metaPath) : undefined;
      const declared = meta?.format === 'meta' && typeof meta.data.icon === 'string';
      if (!declared) node.icon = undefined;
      return resolveBrandIcon(node);
    },
  },
};

/**
 * `sidebarTitle` in frontmatter replaces the page's name in the page tree: the
 * sidebar and the breadcrumb. The h1, the previous and next links, the metadata
 * and the search index keep `title`.
 */
const sidebarTitlePlugin: LoaderPlugin = {
  name: 'liana:sidebar-title',
  transformPageTree: {
    file(node, filePath) {
      if (!filePath) return node;
      const file = this.storage.read(filePath);
      if (file?.format === 'page' && 'sidebarTitle' in file.data) {
        const label = file.data.sidebarTitle;
        if (typeof label === 'string') node.name = label;
      }
      return node;
    },
  },
};

/**
 * The single source of pages, and of the page tree that drives both the navbar
 * tabs and the sidebar.
 *
 * `baseUrl: '/'`: this site is only documentation. There is no `/docs` prefix
 * to escape from, so `content/learn/timelocks.mdx` is served at
 * `/learn/timelocks/`. The marketing pages live on lianawallet.com; the two
 * never share a URL space.
 */
export const source = loader({
  source: docs.toFumadocsSource(),
  baseUrl: '/',

  plugins: [
    /**
     * `icon: BrandLedger` and its siblings, the vendor marks of the signing
     * devices, and `icon: DeviceLedgerNano` and its siblings, the silhouettes
     * of the models. Runs first, so the Lucide plugin below only ever sees the
     * names that are still strings.
     */
    brandIconsPlugin,

    /** Before the status badges, which wrap the name in a fragment. */
    sidebarTitlePlugin,

    /**
     * `icon: "Rocket"` in frontmatter or in a `meta.json` becomes a Lucide icon.
     * Lucide is the documentation's only icon set (DESIGN.md).
     *
     * This is a PLUGIN, not the `icon` option. `icon` expects an `IconResolver`
     * function; passing the plugin there type-checks as a silent widening that
     * collapses the loader's inferred page type all the way down to `PageData`,
     * and then every frontmatter field looks like it does not exist.
     */
    lucideIconsPlugin(),

    /**
     * `status: new | beta | deprecated` in frontmatter becomes a badge next to
     * the sidebar entry. `advanced` never does: it shows in the page header
     * only, so the sidebar does not sort pages by difficulty.
     *
     * `.liana-tag` is the design system's neutral, technical badge: grey, 11 px,
     * uppercase, symmetric 4 px radius. Deliberately NOT the accent pill: a
     * status is metadata, not a brand statement
     * (DESIGN.md).
     */
    statusBadgesPlugin({
      renderBadge: (status) =>
        status === 'advanced' ? null : (
          <span className="liana-tag ms-auto shrink-0">
            {/*
              Real text, not `aria-label`. A screen reader announcing a sidebar
              entry as "Refresh coins, beta" leaves the listener guessing what
              "beta" qualifies; the visually-hidden prefix says it. `aria-label`
              on a plain <span> is also ignored, because a span carries no role
              for it to attach to.
            */}
            <span className="sr-only">Status: </span>
            {status}
          </span>
        ),
    }),
  ],
});
