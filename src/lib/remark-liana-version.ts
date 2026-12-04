/**
 * Puts the current Liana release in place of `{{LIANA_VERSION}}`, at build time.
 *
 * A page writes the placeholder wherever it means "the current release": a
 * file name, a download URL, a command, an example output. The value comes
 * from `lianaRelease` in src/lib/site.ts, so a new release is one edit there
 * instead of a hunt through every page.
 *
 * WHERE IT LOOKS
 * Everywhere a reader can see text or copy it:
 * - prose and headings, where MDX reads `{{LIANA_VERSION}}` as an expression
 *   whose source is `{LIANA_VERSION}`, and the plugin turns it back into text;
 * - inline code, code blocks and their `title="…"`;
 * - link and image URLs, titles and alt text;
 * - JSX attributes: a string (`alt="…"`), and the string literals of an
 *   expression (`type={{ … }}`), which compile from their estree, not from the
 *   source text, so both are filled.
 *
 * WHY FIRST
 * `source.config.ts` runs it ahead of the Fumadocs presets, so heading anchors
 * (`remarkHeading`), the search index (`remarkStructure`) and the Markdown twin
 * behind "Copy page" (`remarkPostprocess`) all see the number, never the
 * placeholder. Code blocks reach Shiki already filled, so their copy button
 * copies the number as well.
 *
 * The search index and the Markdown twin are written from the authored source,
 * not from the tree. So each node whose own source holds a placeholder also gets
 * its filled source through `replaceSource()`, the hook Fumadocs gives plugins
 * for that text.
 *
 * WHAT FAILS THE BUILD
 * The build stops, with the path of the page, on an unknown upper-case name
 * (`{{LIANA_VERISON}}`) and on any `LIANA_VERSION` left after filling, in any
 * case or brace count (`{LIANA_VERSION}`, `{{Liana_Version}}`). A code sample
 * that needs a literal upper-case `{{NAME}}` cannot have one: none does today.
 */
import { relative } from 'node:path';
import { replaceSource } from 'fumadocs-core/mdx-plugins/stringifier';
import { lianaRelease } from './site';

const values: Readonly<Record<string, string>> = {
  LIANA_VERSION: lianaRelease.version,
};

/** Upper case only, so a code sample's `{{ .Field }}` or `${{ secrets.TOKEN }}` stays as written. */
const PLACEHOLDER = /\{\{\s*([A-Z][A-Z0-9_]*)\s*\}\}/g;
const WHOLE_PLACEHOLDER = /^\{\{\s*([A-Z][A-Z0-9_]*)\s*\}\}$/;

function placeholderValue(name: string, where: string): string {
  const value = values[name];
  if (value === undefined) {
    const known = Object.keys(values)
      .map((key) => `{{${key}}}`)
      .join(', ');
    throw new Error(`${where}: unknown placeholder {{${name}}}. Known placeholders: ${known}.`);
  }
  return value;
}

/** What is left of a placeholder the build could not fill. */
const LEFTOVER = /liana_version/i;

/** Fills every placeholder of a string. Also used for the frontmatter, in source.config.ts. */
export function fillPlaceholders(text: string, where = 'A page'): string {
  const filled = text.replace(PLACEHOLDER, (_match, name: string) =>
    placeholderValue(name, where),
  );
  const leftover = LEFTOVER.exec(filled);
  if (leftover) {
    const excerpt = filled.slice(Math.max(0, leftover.index - 20), leftover.index + 30).trim();
    throw new Error(
      `${where}: malformed placeholder in "${excerpt}". Write {{LIANA_VERSION}}, in upper case between double braces. In a component attribute, put it in a string: alt="Liana {{LIANA_VERSION}}".`,
    );
  }
  return filled;
}

type Estree = { data?: { estree?: unknown } };

type Attribute = Estree & { type: string; value?: unknown };

type Node = Estree & {
  type: string;
  value?: unknown;
  meta?: unknown;
  url?: unknown;
  title?: unknown;
  alt?: unknown;
  attributes?: Attribute[];
  children?: Node[];
  position?: { start: { offset?: number }; end: { offset?: number } };
};

const STRING_FIELDS = ['value', 'meta', 'url', 'title', 'alt'] as const;

/** The string literals of a parsed JS expression, which is what MDX compiles. */
function fillEstree(node: unknown, where: string): void {
  if (Array.isArray(node)) {
    for (const item of node) fillEstree(item, where);
    return;
  }
  if (!node || typeof node !== 'object') return;
  const record = node as Record<string, unknown>;

  if (record.type === 'Literal' && typeof record.value === 'string') {
    const filled = fillPlaceholders(record.value, where);
    if (filled !== record.value) {
      record.value = filled;
      record.raw = JSON.stringify(filled);
    }
  } else if (
    record.type === 'TemplateElement' &&
    record.value &&
    typeof record.value === 'object'
  ) {
    const quasi = record.value as { raw?: unknown; cooked?: unknown };
    if (typeof quasi.raw === 'string') quasi.raw = fillPlaceholders(quasi.raw, where);
    if (typeof quasi.cooked === 'string') quasi.cooked = fillPlaceholders(quasi.cooked, where);
  }

  for (const child of Object.values(record)) {
    if (child && typeof child === 'object') fillEstree(child, where);
  }
}

function fill(node: Node, where: string): Node {
  if (
    (node.type === 'mdxTextExpression' || node.type === 'mdxFlowExpression') &&
    typeof node.value === 'string'
  ) {
    const name = WHOLE_PLACEHOLDER.exec(`{${node.value.trim()}}`)?.[1];
    if (name) {
      const text: Node = { type: 'text', value: placeholderValue(name, where) };
      return node.type === 'mdxTextExpression' ? text : { type: 'paragraph', children: [text] };
    }
  }

  for (const field of STRING_FIELDS) {
    const value = node[field];
    if (typeof value === 'string') node[field] = fillPlaceholders(value, where);
  }
  if (node.data?.estree) fillEstree(node.data.estree, where);

  for (const attribute of node.attributes ?? []) {
    if (typeof attribute.value === 'string') {
      attribute.value = fillPlaceholders(attribute.value, where);
    } else if (attribute.value && typeof attribute.value === 'object') {
      const expression = attribute.value as Estree & { value?: unknown };
      if (typeof expression.value === 'string') {
        expression.value = fillPlaceholders(expression.value, where);
      }
      if (expression.data?.estree) fillEstree(expression.data.estree, where);
    }
    if (attribute.data?.estree) fillEstree(attribute.data.estree, where);
  }

  if (node.children) node.children = node.children.map((child) => fill(child, where));
  return node;
}

type SourceFile = Parameters<typeof replaceSource>[0];
type SourceNode = Parameters<typeof replaceSource>[1];

const HAS_PLACEHOLDER = /\{\{\s*[A-Z][A-Z0-9_]*\s*\}\}/;

function range(node: Node): [number, number] | undefined {
  const start = node.position?.start.offset;
  const end = node.position?.end.offset;
  return start === undefined || end === undefined ? undefined : [start, end];
}

/**
 * Fills the source of every node whose own text holds a placeholder: a text, a
 * code block, a link URL, a JSX attribute. A placeholder inside a child is left
 * to that child, so each edit stays as small as the node that owns it.
 */
function fillSource(node: Node, source: string, file: SourceFile, where: string): void {
  for (const child of node.children ?? []) fillSource(child, source, file, where);

  const own = range(node);
  if (!own || node.type === 'root') return;
  let text = source.slice(own[0], own[1]);
  for (const child of node.children ?? []) {
    const inner = range(child);
    if (inner) {
      const from = inner[0] - own[0];
      const to = inner[1] - own[0];
      text = text.slice(0, from) + ' '.repeat(to - from) + text.slice(to);
    }
  }
  if (!HAS_PLACEHOLDER.test(text)) return;

  // The same object the parser made: `Node` only names the fields this file reads.
  const authored = node as unknown as SourceNode;
  replaceSource(file, authored, (s) => fillPlaceholders(s.stringify(authored), where));
}

export function remarkLianaVersion() {
  return (tree: Node, file: SourceFile): void => {
    const where = file.path ? relative(file.cwd ?? process.cwd(), file.path) : 'A page';
    fillSource(tree, String(file), file, where);
    fill(tree, where);
  };
}
