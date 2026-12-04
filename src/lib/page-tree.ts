import type * as PageTree from 'fumadocs-core/page-tree';

/**
 * Turn sidebar separators into collapsible groups.
 *
 * THE PROBLEM
 * A section's sidebar had two kinds of grouping side by side: `---Recovery---`
 * in a `meta.json` renders as a flat uppercase heading, while a real directory
 * renders as a folder with a chevron. Same visual weight, same job, two
 * different affordances, and which one you got depended on an implementation
 * detail (whether the pages happened to live in a subdirectory) rather than on
 * anything the reader can see.
 *
 * WHY NOT JUST MAKE THEM ALL DIRECTORIES
 * Because a directory is a URL segment. `content/guides/everyday-use/send.mdx`
 * serves `/guides/everyday-use/send/`, and "Everyday use" is an editorial
 * grouping, not a topic anyone would type or link to. Every documentation site
 * that gets this right (Mintlify, Stripe, Tailwind) keeps grouping in the
 * navigation and out of the path.
 *
 * WHAT THIS DOES INSTEAD
 * Rewrites the page tree between the loader and the layout: a separator and the
 * siblings that follow it become one `folder` node with no `index`, which
 * fumadocs renders as a trigger + chevron + collapsible content. Files do not
 * move, URLs do not change, `meta.json` keeps the syntax writers already use.
 *
 * Real folders are left exactly as they are: they already collapse, so after
 * this pass every group in the sidebar behaves the same way.
 *
 * WHAT IT AFFECTS BEYOND THE SIDEBAR
 * `searchPath` walks this same tree, so a group now appears in the breadcrumb
 * ("Guides › Everyday use"). It has no `index`, so it renders as plain text
 * rather than a link, which is correct: there is no page to go to.
 */
export function groupSeparators<T extends PageTree.Root | PageTree.Folder>(node: T): T {
  const children = groupChildren(node.children, node.$id ?? 'root');
  // Rebuild rather than mutate: the loader caches the tree across requests, so
  // mutating it would compound the transform on every render in dev.
  return { ...node, children };
}

function groupChildren(nodes: PageTree.Node[], parentId: string): PageTree.Node[] {
  const out: PageTree.Node[] = [];
  let group: PageTree.Folder | null = null;

  for (const node of nodes) {
    if (node.type === 'separator') {
      // An unnamed `---` is a rule, not a heading. It cannot become a group, so
      // it closes the current one and passes through.
      if (!node.name) {
        group = null;
        out.push(node);
        continue;
      }

      group = {
        $id: `${parentId}#${node.$id ?? node.name}`,
        type: 'folder',
        name: node.name,
        icon: node.icon,
        // Open on arrival. The chevron is the affordance; hiding half the
        // section behind it by default would trade one problem for a worse one.
        defaultOpen: true,
        children: [],
      };
      out.push(group);
      continue;
    }

    const child = node.type === 'folder' ? groupSeparators(node) : node;
    if (group) group.children.push(child);
    else out.push(child);
  }

  return out;
}

/**
 * The seven sections as sidebar entries, read from the same tree that produces the
 * navbar tabs. A section opens on its index page, or on its first page when it
 * has none. Used by the sidebar of the pages outside any section.
 */
export function sectionEntries(tree: PageTree.Root) {
  return tree.children.flatMap((node) => {
    if (node.type !== 'folder') return [];
    const first = node.index ?? node.children.find((child) => child.type === 'page');
    if (!first) return [];
    const href = first.url.endsWith('/') ? first.url : `${first.url}/`;
    return [{ href, title: node.name, icon: node.icon }];
  });
}

/**
 * The previous and next pages of a page, for the links at the foot of the
 * article.
 *
 * fumadocs walks the sidebar tree, and that tree can also hold links written
 * into a `meta.json`. A link is not the next page of a section, so only the
 * nodes built from a file (`$ref`) count here.
 */
export function pageNeighbours(tree: PageTree.Root, url: string) {
  // Within the page's own section, as fumadocs does: the sections are roots.
  const sections = tree.children.filter(
    (node): node is PageTree.Folder => node.type === 'folder' && Boolean(node.root),
  );
  for (const root of [...sections, tree]) {
    const pages = flatten(root.children);
    const index = pages.findIndex((node) => node.url === url);
    if (index !== -1) return { previous: pages[index - 1], next: pages[index + 1] };
  }
  return {};
}

function flatten(nodes: PageTree.Node[]): PageTree.Item[] {
  return nodes.flatMap((node) => {
    if (node.type === 'folder')
      return [...(node.index ? [node.index] : []), ...flatten(node.children)];
    return node.type === 'page' && node.$ref ? [node] : [];
  });
}
