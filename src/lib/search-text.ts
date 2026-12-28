import type { StructuredData } from 'fumadocs-core/mdx-plugins';

/**
 * The text of a page as the search shows it: words, never a component.
 *
 * Fumadocs indexes the tag of a component that has no text inside, and the
 * dialog draws it. A search for "coldcard" listed `devicefirmware device:
 * coldcard`, and a clip took half the screen of a phone. An image or a clip
 * leaves its caption, a file of a tree its name, and the rest nothing.
 */
export function searchText({ headings, contents }: StructuredData): StructuredData {
  return {
    headings,
    contents: contents.flatMap((block) => {
      const content = plainText(block.content);
      return content ? [{ ...block, content }] : [];
    }),
  };
}

function plainText(content: string): string {
  const tag = /^<([A-Z]\w*)\b(.*)\/>$/s.exec(content.trim());
  // `<MinVersion v="16.0" />` sits in a sentence, and reads "Liana 16.0+" there.
  if (!tag || tag[1] === 'MinVersion')
    return content.replace(/<MinVersion v="([^"]+)" \/>/g, '(Liana $1+)');

  const [, name, attributes = ''] = tag;
  if (name === 'File' || name === 'Folder') return attribute(attributes, 'name');
  // A long caption arrives cut in the middle of a word: cut it before the word.
  return attribute(attributes, 'caption').replace(/\s+\S*…$/, '…');
}

function attribute(attributes: string, name: string): string {
  return new RegExp(`\\b${name}="([^"]*)"`).exec(attributes)?.[1] ?? '';
}
