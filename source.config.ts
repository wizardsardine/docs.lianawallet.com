import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';
import { defineConfig, defineDocs } from 'fumadocs-mdx/config';
import { z } from 'zod';
import { rehypeStepsToc } from './src/lib/rehype-steps-toc';
import { fillPlaceholders, remarkLianaVersion } from './src/lib/remark-liana-version';
import { remarkSearchFields } from './src/lib/remark-search-fields';

/**
 * Fills `{{LIANA_VERSION}}` in a frontmatter field. A bad placeholder becomes a
 * validation issue, so the build error names the page and the field.
 */
function withPlaceholders(field: z.ZodString) {
  return field.transform((text, ctx) => {
    try {
      return fillPlaceholders(text, 'frontmatter');
    } catch (error) {
      ctx.addIssue({ code: 'custom', message: (error as Error).message });
      return z.NEVER;
    }
  });
}

/**
 * Content collection: every MDX page and every `meta.json` under `content/`.
 *
 * `content/` sits at the repository root, not inside `src/`, on purpose: the
 * people who will write most of this site are not the people who will edit the
 * application. The directory tree in `content/` IS the URL tree.
 */
export const docs = defineDocs({
  dir: 'content',
  docs: {
    /**
     * Keeps the processed Markdown of every page alongside the compiled MDX.
     * Required by `/llms.txt` and by any page action that hands raw Markdown to
     * a reader or a model.
     *
     * `output: 'string'` keeps each component tag as written, which is what
     * `src/lib/devices-markdown.ts` and `src/lib/releases-markdown.ts` read to
     * render the device tables and release cards. The default output is a
     * component that rewrites those tags from code.
     */
    postprocess: { includeProcessedMarkdown: { output: 'string' } },

    schema: pageSchema.extend({
      /**
       * `{{LIANA_VERSION}}` works in the title and the description too, which
       * feed the h1, the sidebar, the search results and the link previews.
       * The body is filled by `remarkLianaVersion`, below.
       */
      title: withPlaceholders(z.string()),
      description: withPlaceholders(z.string()).optional(),

      /**
       * Page status: `new`, `beta`, `deprecated`, `advanced`. The page header
       * shows it; the sidebar shows every status but `advanced`
       * (`statusBadgesPlugin` in `src/lib/source.tsx`). Both render the
       * neutral `.liana-tag` from the design system. Lowercase here;
       * uppercased at render time.
       */
      status: z.string().optional(),

      /**
       * The label of the page in the sidebar, when it differs from `title`. A
       * section's index page is `Overview` in the sidebar, under a tab that
       * already carries the section's name, while its h1 and its metadata keep
       * the name of the section. See `sidebarTitlePlugin` in `src/lib/source.tsx`.
       */
      sidebarTitle: z.string().optional(),

      // ── Release notes only (content/changelog/*) ─────────────────────────
      /** Liana version this entry documents, e.g. `11.0`. */
      version: z.string().optional(),
      /** Release date, ISO `YYYY-MM-DD`. Sorts the changelog index. */
      date: z.iso.date().optional(),
      /** Canonical GitHub release, so the docs never restate a tag by hand. */
      release: z.url().optional(),
      /**
       * A few words on the headline of the release, for its small card on the
       * changelog index. The newest release shows its `description` instead.
       */
      summary: z.string().optional(),
    }),
  },
  meta: {
    schema: metaSchema,
  },
});

export default defineConfig({
  mdxOptions: {
    /**
     * `{{LIANA_VERSION}}` becomes the current release, from `lianaRelease` in
     * src/lib/site.ts. First in the list, ahead of the Fumadocs presets, so the
     * anchors, the search index and the Markdown twin of each page only ever
     * see the number. See the plugin's own comment.
     *
     * Then the fields of each `<TypeTable>`, which the search index would miss.
     */
    remarkPlugins: (presets) => [remarkLianaVersion, remarkSearchFields, ...presets],

    /** Step titles stay out of the outline. See the plugin's own comment. */
    rehypePlugins: [rehypeStepsToc],

    /**
     * Syntax highlighting: Shiki, through the Fumadocs preset.
     *
     * `github-*-default` is a neutral theme: it never paints a keyword in Liana
     * green. The accent has to stay rare to mean anything at all
     * (DESIGN.md).
     *
     * Both themes are declared even though this site is dark only. Fumadocs
     * emits `--shiki-light` / `--shiki-dark` custom properties and resolves
     * them in CSS; keeping the pair costs a few bytes per code block and keeps
     * the light path working if the single-theme decision is ever revisited.
     *
     * Everything else (the notation transformers for `// [!code highlight]`,
     * `// [!code ++]`, focus and word highlighting, plus the `title=` /
     * `lineNumbers` / `tab=` meta parsing) comes from the Fumadocs defaults,
     * which `rehypeCode` merges under these options.
     */
    rehypeCodeOptions: {
      themes: {
        light: 'github-light-default',
        dark: 'github-dark-default',
      },
      defaultColor: false,
      /** Enables inline highlighted code: `descriptor{:rust}`. */
      inline: 'tailing-curly-colon',
    },
  },
});
