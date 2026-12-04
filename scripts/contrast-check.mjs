#!/usr/bin/env node
/**
 * contrast-check: the documentation surfaces, in the Liana palette (dark).
 *
 * WHY THIS EXISTS
 * A colour that is fine as a token can still fail once it is composited: a 10%
 * wash of a state colour over black once landed at 1.07:1, invisible. This
 * script checks the documentation surfaces (`--l-doc-*` in
 * src/app/liana.chrome.css) the way the reader actually sees them.
 *
 * Every value below is composited the way the browser composites it: alpha over
 * the surface underneath, in sRGB, in the same order the CSS stacks them.
 *
 *     node scripts/contrast-check.mjs
 *
 * Add a row whenever `--l-doc-*` gains a member. A surface with no row here is a
 * surface nobody has checked.
 */

const hex = (h) => {
  const v = h.replace('#', '');
  return [0, 2, 4].map((i) => Number.parseInt(v.slice(i, i + 2), 16));
};
const toHex = (c) => `#${c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
const channel = (c) => {
  const s = c / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const luminance = ([r, g, b]) =>
  0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
/** Source over destination, the way a browser paints one layer on another. */
const over = (src, alpha, dst) => src.map((s, i) => s * alpha + dst[i] * (1 - alpha));

const WHITE = hex('#ffffff');
// `--l-bg`: the Liana app's main background (`--liana-ink-920`).
const PAGE = hex('#141414');
// `--l-surface`: the card, popover and skip-link fill (`--liana-ink-880`).
const SURFACE = hex('#1c1c1c');

// ── Primitives, from src/app/liana.tokens.css ──────────────────────────────
// Callouts: `--l-doc-callout-<state>-{fill,edge,ink}` in src/app/liana.chrome.css.
// The fill is the surface, the edge the border, the ink the text and the icon.
const CALLOUTS_DARK = {
  error: { fill: hex('#451818'), edge: hex('#7f1d1d'), ink: hex('#fca5a5') },
  warn: { fill: hex('#33240c'), edge: hex('#6e480c'), ink: hex('#f2c27a') },
  tip: { fill: hex('#002e13'), edge: hex('#005422'), ink: hex('#73ffb9') },
  info: { fill: hex('#262626'), edge: hex('#404040'), ink: hex('#d4d4d4') },
};

// ── The roles, composited ──────────────────────────────────────────────────
const dark = {
  page: PAGE,
  veil: over(WHITE, 0.06, PAGE),
  veilStrong: over(WHITE, 0.12, PAGE),
  edge: over(WHITE, 0.1, PAGE),
  edgeStrong: over(WHITE, 0.18, PAGE),
  // Both neutral: 4% and 12% white over the page.
  plane: over(WHITE, 0.04, PAGE),
  codeInline: over(WHITE, 0.12, PAGE),
  body: over(WHITE, 0.85, PAGE),
  strong: WHITE,
  // `--l-doc-figure-fill`: the frame behind a screenshot, the code plane.
  figure: over(WHITE, 0.04, PAGE),
  surface: SURFACE,
};

const rows = [];
const add = (label, fg, bg, min, note) =>
  rows.push({ label, value: ratio(fg, bg), min, note, colour: toHex(bg) });

// ── Dark ───────────────────────────────────────────────────────────────────
// Body text keeps AA on every surface it can land on.
add('body on the veil (card hover, page action)', dark.body, dark.veil, 4.5);
add('body on the plane (code frame)', dark.body, dark.plane, 4.5);
add('mono on the inline-code wash', dark.strong, dark.codeInline, 4.5);
// `--l-doc-plane-solid`: the plate under a code block's copy button, the
// plane composited on the page. The icon is the muted grey, white at 65%.
add(
  'the copy icon on its plate (code frame)',
  over(WHITE, 0.65, dark.plane),
  dark.plane,
  3,
  'non-text',
);
// The tag (`.liana-tag`: the status above a page title, a sidebar badge, the
// version of a release): the muted grey, white at 65%, on its 6% veil.
add('the tag: muted text on its plate', over(WHITE, 0.65, dark.veil), dark.veil, 4.5);
// The search dialog sits on `--l-surface`. A matched word is the heading
// colour on a 12% veil; the excerpt around it is the body colour at 80%.
add('search: a matched word on its veil', dark.strong, over(WHITE, 0.12, dark.surface), 4.5);
add(
  'search: an excerpt on the dialog',
  over(over(WHITE, 0.85, dark.surface), 0.8, dark.surface),
  dark.surface,
  4.5,
);
add(
  'search: mono on the code chip',
  over(WHITE, 0.85, dark.surface),
  over(WHITE, 0.12, dark.surface),
  4.5,
);

// A surface has to be seen as a surface. 1.05 is the threshold the design
// system already uses for table zebra striping.
add('the veil against the page', dark.veil, dark.page, 1.05, 'surface');
add('the plane against the page', dark.plane, dark.page, 1.05, 'surface');
add('the card edge against the page', dark.edge, dark.page, 1.2, 'boundary');
add('the strong edge against the veil', dark.edgeStrong, dark.veil, 1.2, 'boundary');
// The figure frame shares the code plane. Its hairline is a 10% veil sitting
// on a 4% veil, 1.19:1 on the inside, the same pair a code frame has always
// had; the frame is told apart from the page by its fill as well, and the
// outside of the hairline meets the bare page.
add('the figure frame against the page', dark.figure, dark.page, 1.05, 'surface');
add(
  'the hairline against the figure and code frames',
  dark.edge,
  dark.figure,
  1.15,
  'boundary',
);
add('the hairline against the page', dark.edge, dark.page, 1.2, 'boundary');
// The thumb of the sidebar's scrollbar (liana.chrome.css, section 2,
// "Scrolling"): `--l-border-control` on the sidebar, which is the page. It is
// the position in the list: 3:1 (WCAG 1.4.11).
add('sidebar: the scrollbar thumb on the sidebar', hex('#7a7a7a'), dark.page, 3, 'non-text');
// The progress bar under a clip (liana.chrome.css, "Clips"): the range and
// the thumb in the accent, on a track drawn with `--l-doc-edge-strong`, the
// outline's own line, on the figure frame. On the page and full-screen, where
// it sits on the dialog's backdrop (black at 94% over the page) and the track
// is `--l-doc-zoom-track`, white at 12%, on every page. The range
// and the thumb carry the position, so they keep 3:1 against what is around
// them (WCAG 1.4.11).
const GREEN = hex('#00ff66');
const clipTrack = over(WHITE, 0.18, dark.figure);
const backdrop = (page) => over(hex('#000000'), 0.94, page);
add('clip: the range and thumb on the figure frame', GREEN, dark.figure, 3, 'non-text');
add('clip: the range against its track', GREEN, clipTrack, 3, 'non-text');
add('clip: the track against the figure frame', clipTrack, dark.figure, 1.2, 'boundary');
add('clip: the range on the full-screen backdrop', GREEN, backdrop(PAGE), 3, 'non-text');
add(
  'clip: the track on the full-screen backdrop',
  over(WHITE, 0.12, backdrop(PAGE)),
  backdrop(PAGE),
  1.2,
  'boundary',
);
// The play button before the bar: a bare icon in `--l-text-muted` (white at
// 65%) on the frame, and `--l-doc-zoom-control` (white at 75%) on the
// full-screen backdrop. An icon a reader has to find: 3:1 (WCAG 1.4.11).
add(
  'clip: the play button on the figure frame',
  over(WHITE, 0.65, dark.figure),
  dark.figure,
  3,
  'non-text',
);
add(
  'clip: the play button on the full-screen backdrop',
  over(WHITE, 0.75, backdrop(PAGE)),
  backdrop(PAGE),
  3,
  'non-text',
);
// The decision path (liana.chrome.css, section 12c). An answer is a small
// button with the round mark of a radio button: `--l-border-control` on its
// edge and its mark, then the accent on both once it is checked. The arrow of
// an outcome is the accent on the code plane. Each one is what tells the
// reader where they are in the path: 3:1 (WCAG 1.4.11).
add(
  'decision: an answer, its edge and mark on the page',
  hex('#7a7a7a'),
  dark.page,
  3,
  'non-text',
);
add('decision: the checked answer on the page', GREEN, dark.page, 3, 'non-text');
add('decision: the arrow of an outcome on its plane', GREEN, dark.plane, 3, 'non-text');
// The business accent (liana.tokens.css, LAYER 2b): where Liana Business is
// meant, the accent roles take its blue on the same dark page. Every place the
// green is read as text or as a mark, the blue is checked too.
const BLUE = hex('#00bdff'); // --liana-business-blue, BUSINESS_BLUE
const BLUE_HOVER = hex('#0099cc'); // --liana-business-blue-hover
const BLUE_ON = hex('#0f172a'); // --liana-business-blue-on, BUSINESS_BLACK
add('business: the group heading and active entry on the page', BLUE, dark.page, 4.5);
add('business: the active entry on its 10% wash', BLUE, over(BLUE, 0.1, dark.page), 4.5);
add('business: the card icon and hovered border on the page', BLUE, dark.page, 3, 'non-text');
add('business: the focus ring on the page', BLUE, dark.page, 3, 'non-text');
add('business: the focus ring on the card surface', BLUE, dark.surface, 3, 'non-text');
add('business: text on the accent fill', BLUE_ON, BLUE, 4.5);
add('business: text on the accent fill under the pointer', BLUE_ON, BLUE_HOVER, 4.5);
add('business: the clip range on the figure frame', BLUE, dark.figure, 3, 'non-text');
add('business: the clip range against its track', BLUE, clipTrack, 3, 'non-text');
add(
  'business: the clip range on the full-screen backdrop',
  BLUE,
  backdrop(PAGE),
  3,
  'non-text',
);
// `--l-surface` is not a `--l-doc-*` role, but the search dialog, the popovers
// and the skip link are painted with it. Reported, not enforced: it is a
// bordered floating surface, so the border does the separating.
add('the card surface against the page', dark.surface, dark.page, 1.0, 'reported');

for (const [name, c] of Object.entries(CALLOUTS_DARK)) {
  // Every word in a callout, title and body alike, is set in the ink.
  add(`ink on the ${name} callout`, c.ink, c.fill, 4.5);
  // The icon is the ink too: WCAG 1.4.11 non-text contrast.
  add(`the ${name} icon on its callout`, c.ink, c.fill, 3);
  // The fill is a real surface, not a cast: it has to read against the page
  // on its own. The border is a hairline of the same hue one step lighter, so
  // it is judged against the fill it sits on, not against the page.
  add(`the ${name} callout against the page`, c.fill, dark.page, 1.2, 'surface');
  add(`the ${name} border on its callout`, c.edge, c.fill, 1.2, 'boundary');
  // A code block in a callout: the plate under its copy button is the code
  // plane composited on the fill, and the icon is the ink.
  add(
    `the copy icon on its plate, in the ${name} callout`,
    c.ink,
    over(WHITE, 0.04, c.fill),
    3,
    'non-text',
  );
}

// ── Report ─────────────────────────────────────────────────────────────────
let failed = 0;
const width = Math.max(...rows.map((r) => r.label.length));
for (const row of rows) {
  const ok = row.value >= row.min;
  if (!ok) failed++;
  const note = row.note ? `  ${row.note}` : '';
  console.log(
    `  ${ok ? 'OK  ' : 'FAIL'}  ${row.label.padEnd(width)}  ${row.value.toFixed(2).padStart(6)}:1  (min ${row.min}, on ${row.colour})${note}`,
  );
}

console.log(
  failed === 0
    ? `\n  ${rows.length}/${rows.length} pass. Documentation surfaces are within tolerance.`
    : `\n  ${rows.length - failed}/${rows.length} pass, ${failed} to fix.`,
);
process.exit(failed === 0 ? 0 : 1);
