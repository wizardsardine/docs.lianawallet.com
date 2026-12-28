# Liana docs design

How the Liana documentation looks, and why. Read this before changing a color, a size, a radius, a spacing, or a component. The values live in three stylesheets under `src/app/`; this file explains the decisions behind them.

The documentation extends [lianawallet.com](https://lianawallet.com): same green accent, same typeface, and the off-black page of the Liana application itself. It is not the marketing site, though. A documentation page is read for longer and scanned more, so it takes the brand's colors and its one signature shape, and leaves the marketing rhythm behind.

## The three stylesheets

| File | Holds |
|---|---|
| `src/app/liana.tokens.css` | The tokens. Primitives (`--liana-*`) are raw values. Semantic tokens (`--l-*`) are roles, and they are what components use. |
| `src/app/liana.fumadocs.css` | The bridge from the `--l-*` roles to the variables Fumadocs reads (`--color-fd-*`, `--fd-*`). |
| `src/app/liana.chrome.css` | Everything else: the documentation roles (`--l-doc-*`) and the styling of the header, the sidebar, the prose, and every MDX component. |

`src/app/global.css` imports them in that order, after Tailwind and the Fumadocs preset. The order is load-bearing: the bridge has to come after the preset, or the page renders on Fumadocs' grey instead of the Liana off-black.

Rules for all three:

- Take a color from a role (`--l-*`, `--l-doc-*`), never from a hex value or a color primitive: `background: var(--l-surface)`, not `#1c1c1c` and not `var(--liana-ink-880)`. The space, type, radius and duration primitives (`--liana-space-*`, `--liana-text-*`, `--liana-radius-*`, `--liana-duration-*`) are the scale, and a component uses them directly.
- A value the documentation needs and the brand does not have becomes a `--l-doc-*` role in `liana.chrome.css`.
- Any new color gets its row in `scripts/contrast-check.mjs`, which composites each surface the way a browser does and checks it against WCAG. `pnpm contrast` has to pass.

## Principles

1. **One accent:** Liana green, `#00FF66`. It stays rare so that it keeps meaning something: the active navigation entry, the primary button, the focus ring, and the small signals that [Components](#components) names. Syntax highlighting, code, callouts and links do not use it, not even under the pointer. Liana Business is the one exception: what belongs to it takes its own blue in the same roles (see [The business accent](#the-business-accent)).
2. **One theme:** Dark. The product is dark and so is the site. There is no light theme and no switch. The Liana Business pages are dark too.
3. **Documentation rhythm:** 24 to 56 px between blocks, not the 100 to 120 px of a landing page.
4. **Nothing the product does not have:** No soft shadow, no decorative gradient, no background blur, no entrance or scroll animation, no emoji.
5. **Focus is always visible:** A 2 px accent ring with a 2 px offset, on every control. Never `outline: none` without a replacement.

## Color

| Role | Token | Value |
|---|---|---|
| Page | `--l-bg` | `#141414`, the window background of the Liana application (`liana-ui` `LIGHT_BLACK`) |
| Card surface | `--l-surface` | `#1C1C1C` |
| Border | `--l-border-solid` | `#343434` |
| Control border | `--l-border-control` | `#7A7A7A` |
| Body text | `--l-text` | white at 85% |
| Headings, strong text | `--l-text-strong` | `#FFFFFF` |
| Lead, muted, subtle text | `--l-text-lead`, `--l-text-muted`, `--l-text-subtle` | white at 75%, 65%, 55% |
| Accent | `--l-accent` | `#00FF66` |
| Text on the accent | `--l-text-on-accent` | `#042E16` |

Documentation surfaces are built from white veils over the off-black page, so they read as lifted rather than as grey slabs. Code blocks, tables, figures and videos share the same plane:

| Role | Token | Value |
|---|---|---|
| Hover and frame fill | `--l-doc-veil` | white at 6% |
| Hairline | `--l-doc-edge` | white at 10% |
| Code, figure and video frame fill | `--l-doc-plane` | white at 4% |
| Inline code fill | `--l-doc-code-inline` | white at 12% |
| An opaque element on a frame | `--l-doc-plane-solid` | the plane composited on the page |
| Veil behind the search dialog and the mobile drawer | `--l-doc-scrim` | black at 80% |

### The business accent

Liana Business is another product of Wizardsardine, with its own brand color. Wherever the documentation speaks of it, the accent is that blue instead of the green, and nothing else changes: the page stays dark, the text, the callouts and the states keep their colors. The value is the brand's own, never a blue made up for the site: `BUSINESS_BLUE` of `liana-ui` (`src/color.rs`), which is also the blue of `public/logos/LIANA_BUSINESS_Brand.svg`.

| Role | Green | Business |
|---|---|---|
| Accent, accented text, focus ring | `#00FF66` | `#00BDFF`, 8.5:1 on the page |
| Accent under the pointer | `#00E65C` | `#0099CC` (`BUSINESS_BLUE_DARK`) |
| Accent pressed | `#00CC52` | `#0077A0` (`BTN_PRIMARY_PRESSED`) |
| Text on the accent | `#042E16` | `#0F172A` (`BUSINESS_BLACK`) |
| Tint and veil | the green at 8% and 16% | the blue at 8% and 16% |

The swap is a scope, never a color written into a component. `liana.tokens.css` (layer 2b) declares every accent role again for the scope, and `liana.fumadocs.css` (section 3b) does the same for the Fumadocs names, with the same selector. The scope is:

- **A Liana Business page:** `data-accent="business"` on the article (`src/app/(docs)/[...slug]/page.tsx`), and its outline, on the right or in its bar under the header.
- **A card that leads to Liana Business, on any page:** `data-accent="business"` on the card (`src/components/mdx/card.tsx`). Its icon and its border under the pointer are blue, its title stays white like every card's.
- **The Liana Business group of the sidebar, on every page:** its heading and symbol are blue, and so is its active entry. The other groups keep their grey heading and their green.
- **A previous or next link:** When it leads to a Liana Business page.

`src/lib/accent.ts` decides which links and pages are Liana Business's. The header stays green: its active tab is the section, Services, not the product.

## Typography

The typeface is Helvetica Neue, the one lianawallet.com uses, loaded from the files in `src/app/fonts/` through `next/font/local`. Code is IBM Plex Mono, from the files in `src/app/fonts/` too. The application's own fonts are not used here.

| Element | Desktop | Below 768 px |
|---|---|---|
| Page title (`h1`) | 34 px | 28 px |
| Section (`h2`) | 22 px | 20 px |
| Sub-section (`h3`) | 18 px | 17 px |
| Lead (the page description) | 18 px | same |
| Body, callouts, step titles | 16 px, line height 1.7 | same |
| Header tabs, cards | 15 px | same |
| Sidebar and outline entries, tables, inline code | 14 px | same |
| Captions, code blocks, breadcrumb | 13 px | same |

Headings are set at weight 600 with a line height of 1.1. The font files are Roman, Medium and Bold, so the browser draws them in Bold. The site's article scale (17 px body under a 56 px title) is a marketing scale; documentation sits at the 16 px body and 28 to 34 px title that readers know from other documentation sites, one step under the site's own scale so the page breathes.

Everything inside the article reads at the body size: a step, a callout, a tab panel, a drawer. The outline on the right reads at the sidebar's size: it is navigation. A step title and a callout title stand out from the text around them by weight alone, not by size.

## Shape

The **petal** is Liana's signature: an asymmetric radius with two opposite corners rounded and two nearly square, `border-radius: 16px 2px`. It marks brand surfaces, and only those:

- **Petal:** navigation cards, buttons, callouts, the previous and next links (mirrored). A callout takes the cards' `16px 2px`, so its border, fill and size stay as they were and only two corners sharpen.
- **Plain 16 px radius:** code blocks, screenshot frames, drawers. On a screenshot the petal would cut a corner off someone else's interface.
- **Small symmetric radius:** inline code (6 px), sidebar entries (8 px).
- **No radius:** tables. A radius breaks the grid alignment.

## Layout

- The layout is 1440 px wide at most: a 252 px sidebar, the article, and a 268 px outline.
- Everything in the article shares one 640 px column, centred between the sidebar and the outline: text, callouts, cards, tables, figures. A page that needs the room can opt out with `full: true` in its frontmatter. No page uses it: the device matrix fits the column.
- The home page and the 404 are built from the same parts as a documentation page: same column, same title and lead, same outline. Both carry the secondary button **Recover a wallet**, which the home page shows before its sections. Outside a section, the sidebar lists the seven sections as ordinary entries.
- Spacing is a 4 px scale (`--liana-space-*`). Touch targets are 44 px high: the header, the buttons, and the sidebar in the mobile drawer. From 768 px up, sidebar rows tighten to 32 px. Outline rows are 28 px at every width. Both stay above the 24 px floor of WCAG 2.2. The header keeps the small button below 768 px, since a 44 px button would fill its 48 px row: the target extends to 44 px around it. On a touch screen the copy button of a code block is 36 px on a 44 px target.
- Nothing scrolls the body horizontally at 320 px. Code blocks and tables scroll inside their own container. Below 768 px a table cell keeps 8 px on each side instead of 16 and its text starts at the top of the row, so that most tables fit a phone.

## Components

### Callouts

Four states, each painted from a trio of its own: a fill for the surface, an edge one step lighter for the hairline border, and an ink for every word and the icon. Red (`#451818`, `#7F1D1D`, `#FCA5A5`, an octagon) where bitcoin can be lost. Amber, between yellow and orange, from the Liana app's warning orange `#FFA700` (`#33240C`, `#6E480C`, `#F2C27A`, a triangle) for any other risk: a soft ink that reads over several paragraphs and stays apart from the red. Green for a tip (a lightbulb), derived from the accent: the edge is the Liana green washed over black at 33% (`#005422`), the fill is its 16% wash lifted one step so it stands apart from the page (`#002E13`), and the ink is the accent lifted towards white (`#73FFB9`). Grey (`#262626`, `#404040`, `#D4D4D4`, an "i") for information. The title is bold, a first line in the ink. Nothing inside a callout uses the accent: a link is the ink, bold and underlined like a body link, and its hover only thickens the underline, with no change of color or weight. When to use each one is in [AGENTS.md](AGENTS.md).

### Body links

The reading color, bold, with a 1 px underline in the same color. The hover changes neither the color nor the weight: the underline thickens to 2 px and the text stays where it is. Running text then has one color in every state, and a link is told apart by its weight and its underline, not by a second color.

### Cards

No fill, a hairline border, the petal radius, a bare 24 px accent icon, and a title and description at the same size. Hover moves the border to the accent and nothing else. One card per screen may be accented, with an accent border and a faint accent wash: on the home page it is Get started. It takes the whole first line of its grid, so the six other sections pair up below it and no card stands alone on the last line. On the Services overview, Partners and Liana Connect share the first line in the order of the sidebar, and the Liana Business card takes the whole line below with the business accent (`className="liana-card--wide"`).

### Code

Neutral. A block is a 16 px frame with a hairline border, a 4% white fill, 13 px mono text, and a copy button. A `title=` becomes a bar above the code. Inline code is a grey chip. Syntax highlighting uses a neutral GitHub theme, so a keyword is never painted in the accent. In a block with no title the copy button stands in a gutter of its own at the right of the code, on an opaque 40 px plate of the frame's color, centred on the first line: the code scrolls in the space to its left and never passes under it, a line that runs on fades out over its last 16 px at the gutter, and a block of one line has the button centred on it. In a callout that plate is the frame's color there: the code plane over the callout's fill. An inline chip that wraps keeps its radius and padding on each line.

### Steps

A vertical rule, a 24 px numbered disc, a bold title at the body size. Step titles are headings for anchors and search, and they are kept out of the "On this page" outline.

### Tabs

A strip with a rule under it, not a box. The active tab is the heading color with a line of that color beneath it; a hovered tab gets a grey line. The panel below is ordinary page.

### Drawers

One bordered container at the 16 px radius.

### Decision path

A path of questions that leads to a page, in one bordered container at the 16 px radius, with no fill. A question is a bold line at the body size. Its answers are small buttons, 44 px high, with the petal radius, the control border and the round mark of a radio button. The checked answer takes the accent on its edge and fills its mark, so a shape tells it as well as a color. Under the pointer an answer takes the heading color on its edge: the accent is kept for the checked one. The next question opens under a hairline with no indent: a long path stays one column, at every width. An outcome, where the reader goes, is a frame on the code plane with the 10 px radius and an accent arrow. There is no script: an answer is a native radio button, and the stylesheet shows the panel of the checked one. The keyboard is then the browser's own for a radio group, the path works with JavaScript off, a page with no stylesheet reads every question and outcome in order, and paper prints them all. The container is a polite live region, so a screen reader reads the panel an answer opens.

### Figures

A frame on the same plane as a code block, with a hairline border, the image inset with its own 10 px radius, and one line of text under it: the `caption`, or the `alt` text when there is no caption. Selecting an image opens it full-screen in a native dialog; the cross, a click outside, and Escape close it. On a phone held upright, a landscape capture fitted to the screen would be smaller in the dialog than on the page: there it opens at up to 70% of the screen's height, wider than the screen and on its middle, and the reader moves it with a finger.

### Clips

The frame of a figure, with a play button and a progress bar between the clip and its line of text. The button pauses the loop and starts it again: a bare, filled 14 px icon in the muted grey, the heading color under the pointer, on a 24 px target. The bar has the shape of the progress bar in the Liana application: a 4 px pill, the played part in the accent on the outline's neutral line. It sits under the picture, never over it, so it hides nothing of the capture and keeps its contrast whatever the clip shows. It follows the loop frame by frame, which is the clip's own motion, not an animation. Selecting or dragging it moves the clip there, and the arrow keys move it by a second. A 12 px thumb shows under the pointer, while it has the focus, and always on a touch screen. Full-screen, the clip keeps its button and bar, and a clip the reader paused opens still, on the frame they stopped at. Under reduced motion the clip does not play by itself: the button starts it, the bar steps through it by hand, and the full-screen view gets the browser's controls instead.

### Navigation

A sidebar entry goes from grey to the heading color on hover, with no plate behind it, like a header tab. The active entry is the accent on its text and icon. The outline marks the active entry by color, and a small accent marker travels along its track. Icons are Lucide, stroked. The signing-device pages carry the vendor's own mark instead, in the same grey, and Liana in brief carries the Liana symbol the same way. A heading that is a command reads in mono in the outline, with no chip. The outline below 1280 px, in its bar under the header, follows the same rules. The previous and next links show two lines of the destination's description at most, cut by an ellipsis. The description starts at the start edge in both links, so the ellipsis of the next link stays inside it; only the title and the chevron of the next link sit at the end edge. The mobile drawer opens over the veil, with no blur and no shadow, and everything in it is a 44 px target: its close button, the group headings, the community links. A sidebar taller than the window scrolls with the browser's own scrollbar, never one drawn and moved by a script: a 6 px pill in the control border, on a clear track. With a mouse it shows while the pointer or the focus is in the list; on a touch screen, while the list moves.

### Header

One 48 px row, opaque, no blur, whose fill and rule run to both edges of the window. On the left, the brand, which leads to the home of the documentation, then the seven section tabs, text only. On the right, a compact search button and the accented primary button, both at the small button's height. The search trigger is a secondary button, not a field. The tabs join the row from 1088 px (68rem), the narrowest window where they and the search button keep room to spare between them; below that, the sidebar's section switcher takes their place. The tabs sit 20 px apart up to 1280 px, then 24 px, with 32 px after the brand. Below 768 px the row keeps the brand, the primary button, the search icon and the drawer. A group is either on the row or elsewhere: nothing in the header changes shape with the width. The community links (Telegram, Discord, GitHub) sit at the foot of the sidebar, above the legal bar.

### Page actions

One split button above the title: "Copy page" copies the Markdown of the page, a hairline separates it from a chevron that opens the other ways to open the page (GitHub, Markdown, AI assistants). Petal radius, control border, no fill. Below 640 px the copy segment is its icon alone, so the group shares the breadcrumb's row and the title starts a row higher. The menu opens with its edge on the group's edge and keeps 16 px from the screen's.

### Page status

A page with `status` in its frontmatter carries it as a tag right above its title, aligned with the title's left edge, at every width. The tag stands in the 40 px that part the breadcrumb row from the title, 8 px above the title, and it is out of the flow: the title and the description stand at the same height on a page with a status and on a page without one. It is the neutral tag, never the accent pill: a status is metadata. In the source the tag follows the title, with a visually hidden "Status:" before the word, so a screen reader that jumps to the title reads the status next. `advanced` shows above the title only; `new`, `beta` and `deprecated` also show as a badge next to the sidebar entry.

### Matrix caution

A device whose supported firmware includes versions that can lose bitcoin carries a caution in the device matrix, under each of its two firmware floors. It is the red callout in small, for the same reason: its fill, its edge and its ink, at the tag's 4 px radius. Six columns in the 640 px column leave a firmware cell about 80 px, so the caution is two short lines that never break, at 11 px with 4 px of padding: 79 px wide, it leaves the table inside the column and the Models column its lines. Its words name the risk, so the red is never the only signal, and its `title` holds the whole fact, as a tooltip and as the description a screen reader gives. It is a link to the page that explains the risk, and it reads as a badge, not as a word in a sentence: no underline, and the hover moves its border to the ink.

### Model photos

A brand page of Signing devices shows its models as a row of small cards right under the firmware table: the manufacturer's photo, the model's name, and a few words on what tells it from its siblings. A card is a link to the model's page and takes the card's signals: no fill, the hairline, the petal radius, a border that moves to the accent under the pointer. The photos have no backdrop and nothing is drawn behind them. Each one stands in a box of the same height, 112 px, fitted without stretching, so a thin stick and a device that lies flat read at the same size. Five models share the 640 px column. In a narrower column they stand three to a line, so five make three and two and never leave one alone, and two to a line on a screen narrower than 360 px. A device with one model gets one card across the column. The same photo opens the model's page, alone and centred under the description, with no frame, in a box 176 px high and 192 px wide at most, so a device that lies flat does not come out larger than an upright one. In the row the photo has an empty `alt`, since the name under it is the link's text; on the model's page it carries the description. The photos are the manufacturers' own, cropped to the device and scaled, never redrawn or recolored (see [Brand assets](#brand-assets)).

### Release cards

The changelog index shows the release pages as cards, built from each page's frontmatter and opening illustration, newest first. The newest release has one card across the column, under its own heading: the illustration at full width with the inner radius of a figure, then the version at the size of the lead, the date, and the page description. Every other release has a small card in a grid, two to a line in the 640 px column and one on a phone: a 112 px thumbnail of the illustration (a 224 × 112 copy that `pnpm thumbs` writes next to it, for a pixel ratio of 2), then the version, the date and the `summary` of the page, one under the other. Both take the card's signals: no fill, the hairline, the petal radius, a border that moves to the accent under the pointer. The picture keeps its 2:1 shape and has an empty `alt`, since the words of the card are the link's text. Every release page has its illustration and its thumbnail: `pnpm verify` fails without them.

### Search

A dialog at the 16 px radius with a strong hairline and no shadow, over the veil, with no blur. The field is the dialog's header, so a ring around it would draw a box inside a box: while the field has the focus, the dialog itself takes the 2 px ring. Under each page, three passages at most, the closest to the question, so that a phone shows several pages at once. A result shows three lines of its paragraph at most, four below 768 px. The matched word is the heading color on a neutral veil, never the accent and never underlined: it would read as a link inside a link.

### Pointer

Everything that reacts to a click shows the pointer cursor.

## Motion

Transitions change a color, a border or the thickness of an underline, in 200 ms. Three of them move a shape instead: the underline of a header tab grows in 300 ms, the skip link slides in over 150 ms, and the copy button of a code block crosses its clipboard over to a check in 200 ms, the check growing in from half its size, then back 1.5 s later. The focus ring appears at once, without a fade. `prefers-reduced-motion` turns transitions off.

## Brand assets

The Liana, Liana Business and Wizardsardine logos are in `public/logos/`, used as shipped: never redrawn, never recolored outside the accent and off-white versions. The Liana Business lockup keeps its own grey and blue. The Liana symbol that marks the Liana Business group takes the business accent, the blue of that lockup. The favicon is the one lianawallet.com uses. Vendor marks on the device pages identify the products and remain the trademarks of their owners. The photos of the models, in `public/images/devices/models/`, are the manufacturers' product photos and remain theirs: `LICENSES/LicenseRef-Device-Photos.txt`.
