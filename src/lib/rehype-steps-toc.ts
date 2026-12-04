/**
 * Keeps step titles out of the "On this page" outline.
 *
 * A `<Step>` opens with a heading, because that is what gives the step a title,
 * an anchor and a place in the search index. But the outline is there to show
 * the sections of a page, and a procedure of six steps turned it into a list of
 * instructions ("1. Connect the Ledger, 2. Open the Bitcoin app") sitting next
 * to the very same list in the body.
 *
 * fumadocs' `rehypeToc` skips any heading whose last text node carries `[!toc]`
 * and strips the tag as it goes, so this only has to stamp the headings found
 * inside a `<Step>`. It runs as a REHYPE plugin on purpose: user rehype plugins
 * run before `rehypeToc` but after `remarkHeading` and `remarkStructure`, so
 * the anchor id and the search index never see the tag.
 */

type Node = {
  type: string;
  name?: string | null;
  tagName?: string;
  value?: string;
  children?: Node[];
};

const NO_TOC = ' [!toc]';
const HEADING = /^h[1-6]$/;

function tagHeadings(node: Node): void {
  for (const child of node.children ?? []) {
    if (child.type === 'element' && child.tagName && HEADING.test(child.tagName)) {
      child.children ??= [];
      const last = child.children.at(-1);
      if (last?.type === 'text') last.value = `${last.value ?? ''}${NO_TOC}`;
      else child.children.push({ type: 'text', value: NO_TOC });
      continue;
    }
    tagHeadings(child);
  }
}

function walk(node: Node): void {
  for (const child of node.children ?? []) {
    if (child.type === 'mdxJsxFlowElement' && child.name === 'Step') tagHeadings(child);
    else walk(child);
  }
}

export function rehypeStepsToc() {
  return (tree: Node): void => walk(tree);
}
