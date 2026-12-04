#!/usr/bin/env node
/**
 * version-check: every Liana version a reader sees carries its minor number.
 *
 * WHY THIS EXISTS
 * Liana numbers its releases major.minor, and its own CHANGELOG and release
 * tags always write both: "16.0", "v16.0". "Liana 16" or "v16" names no release
 * at all, and a reader who checks it against the tags finds nothing. The rule is
 * in AGENTS.md, under "Numbers"; this script is what holds a page to it.
 *
 * WHAT IT READS
 * The text of every page of content/: prose, headings, the frontmatter, alt
 * text and captions. It first blanks out what may carry a "v" and a number for
 * another reason: fenced code blocks, inline code, MDX comments, URLs, link
 * targets, and `src`, `href` and `poster` attributes. File names, checksums
 * and URLs never reach the patterns.
 *
 * WHAT IT FLAGS
 * - "Liana 16", "Liana v16", "Liana version 16", "Liana 1.x", and any version
 *   listed after one: "Liana 15.0 and 16", "Liana 14.0, 15 and 16".
 * - A bare "v16" or "v1.x", except after the Bitcoin terms that number their
 *   versions with no minor: Segwit v0, witness v1, PSBT v2.
 * - `<MinVersion v="16" />`, and any number in braces, `v={16.0}`: both would
 *   render "Liana 16+".
 * - A changelog page whose frontmatter reads `version: '16'`;
 *   `lianaRelease.version` in src/lib/site.ts, which fills every
 *   {{LIANA_VERSION}} on the site; and the `since` of each device in
 *   src/lib/devices.ts, which the device tables show as "Liana 16.0".
 *
 *     node scripts/version-check.mjs
 *
 * "Bitcoin Core 28.x" or "Coldcard firmware 1.x" pass: no pattern reads them.
 * A "v" and a bare number fails whatever the product ("Bitcoin Core v28"):
 * write "Bitcoin Core 28.0", "version 2", or put it in code font.
 */

import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = join(import.meta.dirname, '..');
const contentDir = join(root, 'content');

/** A version with its minor: 16.0, v16.0, 0.3.1. */
const COMPLETE = /^[vV]?\d+\.\d+(?:\.\d+)*$/;

/** A version token as written in prose: 16, v16, 16.0, 1.x. Never the start of 65,535. */
const TOKEN = /[vV]?\d+(?!\d)(?!,\d)(?:\.(?:\d+|x\b))*/y;
/** What joins two versions of one list: "15.0 and 16.0", "14.0, 15.0, and 16.0", "15.0–16.0". */
const JOIN = /\s*[-–]\s*|,\s+(?:(?:and|or)\s+)?|\s+(?:and|or|to|through)\s+/y;
/** A number followed by one of these is a count, not a version: "Liana 12 words", "2-of-3". */
const COUNT =
  /(?:\s+|-)(?:blocks?|words?|keys?|BTC|sats?|bytes?|days?|weeks?|months?|years?|hours?|minutes?|seconds?|of)\b/y;

/**
 * "Liana", then an optional "version" or "release", right before a number. Not
 * "Liana's": "Liana's version 0 PSBT" is the version of the PSBT. Across a line
 * break, never into the marker of a numbered list: "…install Liana\n2. Open it".
 */
const LIANA_HEAD =
  /\bLiana(?:[^\S\n]+|[^\S\n]*\n\s*(?!\d+[.)]\s))(?:versions?\s+|releases?\s+)?(?=[vV]?\d)/gi;
/** A bare tag-like "v16" or "v16.", not part of a word, a path or "v16.0". */
const BARE_V = /(?<![\w./-])[vV]\d+(?!\w|\.\d)/g;
/** Bitcoin terms that legitimately say v0, v1, v2. */
const BARE_V_ALLOWED_AFTER = /\b(?:Segwit|witness|PSBTs?)\s*$/i;
/** The `v` of `<MinVersion>`: a string, or a number in braces, which always fails. */
const MIN_VERSION =
  /<MinVersion\b[^>]*?\bv=(?:"([^"]*)"|'([^']*)'|\{\s*["'`]([^"'`]*)["'`]\s*\}|\{\s*(\d[\d.]*)\s*\})/g;

/** Replaces text with spaces, newlines kept, so offsets and line numbers still hold. */
const blank = (text) => text.replace(/[^\n]/g, ' ');

/** The page with everything that is not reader-facing prose blanked out. */
function prose(source) {
  let fence = null;
  const lines = source.split('\n').map((line) => {
    const marker = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence) {
      if (marker && marker[0] === fence[0] && marker.length >= fence.length) fence = null;
      return blank(line);
    }
    if (marker) {
      fence = marker;
      return blank(line);
    }
    return line;
  });
  return lines
    .join('\n')
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, blank)
    .replace(/(`+)(?:(?!\1)[^\n]|\n(?!\s*\n))*?\1/g, blank)
    .replace(/\bhttps?:\/\/[^\s)"'<>\]}]+/g, blank)
    .replace(/\]\([^)\n]*\)/g, (m) => `]${blank(m.slice(1))}`)
    .replace(/\b(?:src|href|poster)=(?:"[^"]*"|'[^']*'|\{[^}]*\})/g, blank);
}

const lineOf = (text, index) => text.slice(0, index).split('\n').length;

function check(file) {
  const source = readFileSync(file, 'utf8');
  const text = prose(source);
  const found = new Map();
  const flag = (index, what) => {
    if (!found.has(index)) found.set(index, { line: lineOf(text, index), what });
  };

  for (const head of text.matchAll(LIANA_HEAD)) {
    let at = head.index + head[0].length;
    while (true) {
      TOKEN.lastIndex = at;
      const token = TOKEN.exec(text);
      if (!token) break;
      COUNT.lastIndex = TOKEN.lastIndex;
      const isCount = !token[0].includes('.') && COUNT.test(text);
      if (!isCount && !COMPLETE.test(token[0])) {
        flag(token.index, `${text.slice(head.index, TOKEN.lastIndex).replace(/\s+/g, ' ')}`);
      }
      JOIN.lastIndex = TOKEN.lastIndex;
      if (!JOIN.exec(text)) break;
      at = JOIN.lastIndex;
    }
  }

  for (const match of text.matchAll(BARE_V)) {
    const before = text.slice(Math.max(0, match.index - 20), match.index);
    if (!BARE_V_ALLOWED_AFTER.test(before)) flag(match.index, match[0]);
  }

  for (const match of text.matchAll(MIN_VERSION)) {
    const value = match[1] ?? match[2] ?? match[3];
    if (match[4] !== undefined) flag(match.index, `<MinVersion v={${match[4]}} />`);
    else if (!COMPLETE.test(value)) flag(match.index, `<MinVersion v="${value}" />`);
  }

  const frontmatter = /^---\n([\s\S]*?)\n---/.exec(source)?.[1] ?? '';
  const version = /^version:\s*["']?([^"'\n]*?)["']?\s*$/m.exec(frontmatter);
  if (version && !COMPLETE.test(version[1])) {
    flag(source.indexOf(version[0]), `version: '${version[1]}'`);
  }

  return [...found.values()].sort((a, b) => a.line - b.line);
}

const pages = readdirSync(contentDir, { recursive: true })
  .filter((path) => path.endsWith('.mdx'))
  .map((path) => join(contentDir, path))
  .sort();

let failed = 0;
for (const page of pages) {
  for (const { line, what } of check(page)) {
    failed++;
    console.log(`  FAIL  ${relative(root, page)}:${line}  "${what}"`);
  }
}

const site = readFileSync(join(root, 'src/lib/site.ts'), 'utf8');
const release = /lianaRelease\s*=\s*\{[^}]*?\bversion:\s*["']([^"']*)["']/.exec(site)?.[1];
if (!release || !COMPLETE.test(release)) {
  failed++;
  console.log(`  FAIL  src/lib/site.ts  lianaRelease.version is "${release ?? 'missing'}"`);
}

const devices = readFileSync(join(root, 'src/lib/devices.ts'), 'utf8');
for (const since of devices.matchAll(/^\s*since:\s*["']([^"']*)["']/gm)) {
  if (!COMPLETE.test(since[1])) {
    failed++;
    console.log(
      `  FAIL  src/lib/devices.ts:${lineOf(devices, since.index)}  since: '${since[1]}'`,
    );
  }
}

console.log(
  failed === 0
    ? `\n  ${pages.length} pages checked. Every Liana version carries its minor number.`
    : `\n  ${failed} to fix. Write the minor number, as Liana's tags do: "Liana 16.0", "v16.0".`,
);
process.exit(failed === 0 ? 0 : 1);
