/**
 * Puts the fields of every `<TypeTable>` in the search index.
 *
 * The fields are not Markdown: they are the keys of a JavaScript object in an
 * attribute, which `remarkStructure` does not read. A search for
 * `poll_interval_secs` or `spend_info` found nothing, though each has its row
 * on a page. Here a field becomes one passage, its name in code and its
 * description, under the heading above the table.
 *
 * `data.structuredData` on a node is the hook Fumadocs gives plugins for that:
 * its items enter the index in place of the node. The page does not change.
 *
 * It runs after `remarkLianaVersion`, so a description shows the number of the
 * release, and before the Fumadocs presets, which build the index.
 */

type Expression = {
  type: string;
  name?: string;
  value?: unknown;
  properties?: { type: string; key: Expression; value: Expression }[];
};

type Node = {
  type: string;
  name?: string | null;
  attributes?: {
    name?: string;
    value?: { data?: { estree?: { body: { expression?: Expression }[] } } } | string | null;
  }[];
  data?: { structuredData?: { contents: { heading: undefined; content: string }[] } };
  children?: Node[];
};

function entries(object: Expression | undefined): [string, Expression][] {
  return (object?.properties ?? []).flatMap(({ type, key, value }) =>
    type === 'Property' ? [[key.name ?? String(key.value), value]] : [],
  );
}

function indexFields(node: Node): void {
  for (const child of node.children ?? []) {
    if (child.name !== 'TypeTable') {
      indexFields(child);
      continue;
    }
    const value = child.attributes?.find((attribute) => attribute.name === 'type')?.value;
    if (!value || typeof value === 'string') continue;

    const contents = entries(value.data?.estree?.body[0]?.expression).map(([name, field]) => {
      const description = entries(field).find(([key]) => key === 'description')?.[1].value;
      const content = description ? `\`${name}\`: ${description}` : `\`${name}\``;
      return { heading: undefined, content };
    });
    child.data = { ...child.data, structuredData: { contents } };
  }
}

export function remarkSearchFields() {
  return (tree: Node): void => indexFields(tree);
}
