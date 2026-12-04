import { createElement, type ReactNode } from 'react';

/**
 * Silhouettes of the signing devices, one per model page.
 *
 * A brand's Overview page carries the vendor's mark (brand-icons.tsx). Its
 * model pages cannot all carry the same mark, or the sidebar reads as five
 * identical entries. Each one shows the device itself instead, traced from the
 * vendor's product photo and reduced to its big shapes: a filled body, the
 * screen cut out of it, keys and buttons cut out of it. Filled, like the brand
 * marks next to them, because a stroked outline loses the screen and the keys
 * at the 16 px the sidebar renders. No text, no logo, no trademark.
 *
 * Every icon is one path on a 24 × 24 grid, filled with the nonzero rule: the
 * body is drawn clockwise, every cut-out counter-clockwise. A solid part may
 * overlap another solid part (the Nano's cover behind its body); a cut-out
 * never overlaps two solids.
 *
 * Referenced from frontmatter as `icon: DeviceLedgerNano`. `brandIconsPlugin`
 * in src/lib/source.tsx resolves the name before the Lucide plugin sees it.
 */
const silhouettes: Record<string, string[]> = {
  // Nano S Plus and Nano X: the stick upright, the screen in the upper half, two buttons on the right edge, the swivel cover open to the left on its bottom pivot.
  DeviceLedgerNano: [
    'M5.35 6.38L5.96 6.06L6.64 5.96L7.32 6.06L7.94 6.38L8.42 6.86L16.71 18.27L17.02 18.88L17.13 19.56L17.02 20.24L16.71 20.86L16.22 21.34L15.33 21.99L14.72 22.3L14.04 22.41L13.36 22.3L12.75 21.99L12.26 21.5L3.97 10.1L3.66 9.48L3.55 8.8L3.66 8.12L3.97 7.51L4.46 7.02z',
    'M14.65 2h1.95a2.4 2.4 0 0 1 2.4 2.4v15.7a2.4 2.4 0 0 1 -2.4 2.4h-1.95a2.4 2.4 0 0 1 -2.4 -2.4v-15.7a2.4 2.4 0 0 1 2.4 -2.4z',
    'M13.8 4.2v7.2a0.6 0.6 0 0 0 0.6 0.6h2.45a0.6 0.6 0 0 0 0.6 -0.6v-7.2a0.6 0.6 0 0 0 -0.6 -0.6h-2.45a0.6 0.6 0 0 0 -0.6 0.6z',
    'M19.5 6h0.25a0.5 0.5 0 0 1 0.5 0.5v1.5a0.5 0.5 0 0 1 -0.5 0.5h-0.25a0.5 0.5 0 0 1 -0.5 -0.5v-1.5a0.5 0.5 0 0 1 0.5 -0.5z',
    'M19.5 10h0.25a0.5 0.5 0 0 1 0.5 0.5v1.5a0.5 0.5 0 0 1 -0.5 0.5h-0.25a0.5 0.5 0 0 1 -0.5 -0.5v-1.5a0.5 0.5 0 0 1 0.5 -0.5z',
    'M14.55 19.6a1.05 1.05 0 1 0 2.1 0a1.05 1.05 0 1 0 -2.1 0z',
  ],
  // Stax: a portrait slab, the E Ink screen edge to edge, the curved spine as a thicker right edge with a groove.
  DeviceLedgerStax: [
    'M7.5 1.5h9a2.5 2.5 0 0 1 2.5 2.5v16a2.5 2.5 0 0 1 -2.5 2.5h-9a2.5 2.5 0 0 1 -2.5 -2.5v-16a2.5 2.5 0 0 1 2.5 -2.5z',
    'M6.5 3.75v16.5a0.75 0.75 0 0 0 0.75 0.75h8a0.75 0.75 0 0 0 0.75 -0.75v-16.5a0.75 0.75 0 0 0 -0.75 -0.75h-8a0.75 0.75 0 0 0 -0.75 0.75z',
    'M17.1 3.85v16.3a0.35 0.35 0 0 0 0.35 0.35h0a0.35 0.35 0 0 0 0.35 -0.35v-16.3a0.35 0.35 0 0 0 -0.35 -0.35h-0a0.35 0.35 0 0 0 -0.35 0.35z',
  ],
  // Flex: a portrait slab, the screen on the top two thirds, the coloured bar along the bottom.
  DeviceLedgerFlex: [
    'M7 1.5h10a2.5 2.5 0 0 1 2.5 2.5v16a2.5 2.5 0 0 1 -2.5 2.5h-10a2.5 2.5 0 0 1 -2.5 -2.5v-16a2.5 2.5 0 0 1 2.5 -2.5z',
    'M6.25 4v11a0.75 0.75 0 0 0 0.75 0.75h10a0.75 0.75 0 0 0 0.75 -0.75v-11a0.75 0.75 0 0 0 -0.75 -0.75h-10a0.75 0.75 0 0 0 -0.75 0.75z',
    'M6.25 18.1v1.8a0.6 0.6 0 0 0 0.6 0.6h10.3a0.6 0.6 0 0 0 0.6 -0.6v-1.8a0.6 0.6 0 0 0 -0.6 -0.6h-10.3a0.6 0.6 0 0 0 -0.6 0.6z',
  ],
  // Nano Gen5: a wider portrait body with a thick bezel, the bracket mark bottom left and the pill button bottom right.
  DeviceLedgerNanoGen5: [
    'M7 1.5h10a3 3 0 0 1 3 3v15a3 3 0 0 1 -3 3h-10a3 3 0 0 1 -3 -3v-15a3 3 0 0 1 3 -3z',
    'M6.25 4.25v11a0.75 0.75 0 0 0 0.75 0.75h10a0.75 0.75 0 0 0 0.75 -0.75v-11a0.75 0.75 0 0 0 -0.75 -0.75h-10a0.75 0.75 0 0 0 -0.75 0.75z',
    'M13.25 19.35v0.05a1.1 1.1 0 0 0 1.1 1.1h2.3a1.1 1.1 0 0 0 1.1 -1.1v-0.05a1.1 1.1 0 0 0 -1.1 -1.1h-2.3a1.1 1.1 0 0 0 -1.1 1.1z',
    'M6.25 18.65v1.45a0.4 0.4 0 0 0 0.4 0.4h1.45a0.4 0.4 0 0 0 0.4 -0.4v-1.45a0.4 0.4 0 0 0 -0.4 -0.4h-1.45a0.4 0.4 0 0 0 -0.4 0.4z',
  ],
  // Mk4: a portrait calculator, the small OLED top left, twelve round keys.
  DeviceColdcardMk4: [
    'M7.25 1.5h9.5a1.75 1.75 0 0 1 1.75 1.75v17.5a1.75 1.75 0 0 1 -1.75 1.75h-9.5a1.75 1.75 0 0 1 -1.75 -1.75v-17.5a1.75 1.75 0 0 1 1.75 -1.75z',
    'M7 3.75v3a0.5 0.5 0 0 0 0.5 0.5h5.5a0.5 0.5 0 0 0 0.5 -0.5v-3a0.5 0.5 0 0 0 -0.5 -0.5h-5.5a0.5 0.5 0 0 0 -0.5 0.5z',
    'M7.6 10.25a1.15 1.15 0 1 0 2.3 0a1.15 1.15 0 1 0 -2.3 0z',
    'M10.85 10.25a1.15 1.15 0 1 0 2.3 0a1.15 1.15 0 1 0 -2.3 0z',
    'M14.1 10.25a1.15 1.15 0 1 0 2.3 0a1.15 1.15 0 1 0 -2.3 0z',
    'M7.6 13.25a1.15 1.15 0 1 0 2.3 0a1.15 1.15 0 1 0 -2.3 0z',
    'M10.85 13.25a1.15 1.15 0 1 0 2.3 0a1.15 1.15 0 1 0 -2.3 0z',
    'M14.1 13.25a1.15 1.15 0 1 0 2.3 0a1.15 1.15 0 1 0 -2.3 0z',
    'M7.6 16.25a1.15 1.15 0 1 0 2.3 0a1.15 1.15 0 1 0 -2.3 0z',
    'M10.85 16.25a1.15 1.15 0 1 0 2.3 0a1.15 1.15 0 1 0 -2.3 0z',
    'M14.1 16.25a1.15 1.15 0 1 0 2.3 0a1.15 1.15 0 1 0 -2.3 0z',
    'M7.6 19.25a1.15 1.15 0 1 0 2.3 0a1.15 1.15 0 1 0 -2.3 0z',
    'M10.85 19.25a1.15 1.15 0 1 0 2.3 0a1.15 1.15 0 1 0 -2.3 0z',
    'M14.1 19.25a1.15 1.15 0 1 0 2.3 0a1.15 1.15 0 1 0 -2.3 0z',
  ],
  // Mk5: the same body, the 1.54-inch screen across the top, the twelve keys tighter below.
  DeviceColdcardMk5: [
    'M7.25 1.5h9.5a1.75 1.75 0 0 1 1.75 1.75v17.5a1.75 1.75 0 0 1 -1.75 1.75h-9.5a1.75 1.75 0 0 1 -1.75 -1.75v-17.5a1.75 1.75 0 0 1 1.75 -1.75z',
    'M7 3.85v4.05a0.6 0.6 0 0 0 0.6 0.6h8.8a0.6 0.6 0 0 0 0.6 -0.6v-4.05a0.6 0.6 0 0 0 -0.6 -0.6h-8.8a0.6 0.6 0 0 0 -0.6 0.6z',
    'M7.7 11.5a1.05 1.05 0 1 0 2.1 0a1.05 1.05 0 1 0 -2.1 0z',
    'M10.95 11.5a1.05 1.05 0 1 0 2.1 0a1.05 1.05 0 1 0 -2.1 0z',
    'M14.2 11.5a1.05 1.05 0 1 0 2.1 0a1.05 1.05 0 1 0 -2.1 0z',
    'M7.7 14.25a1.05 1.05 0 1 0 2.1 0a1.05 1.05 0 1 0 -2.1 0z',
    'M10.95 14.25a1.05 1.05 0 1 0 2.1 0a1.05 1.05 0 1 0 -2.1 0z',
    'M14.2 14.25a1.05 1.05 0 1 0 2.1 0a1.05 1.05 0 1 0 -2.1 0z',
    'M7.7 17a1.05 1.05 0 1 0 2.1 0a1.05 1.05 0 1 0 -2.1 0z',
    'M10.95 17a1.05 1.05 0 1 0 2.1 0a1.05 1.05 0 1 0 -2.1 0z',
    'M14.2 17a1.05 1.05 0 1 0 2.1 0a1.05 1.05 0 1 0 -2.1 0z',
    'M7.7 19.75a1.05 1.05 0 1 0 2.1 0a1.05 1.05 0 1 0 -2.1 0z',
    'M10.95 19.75a1.05 1.05 0 1 0 2.1 0a1.05 1.05 0 1 0 -2.1 0z',
    'M14.2 19.75a1.05 1.05 0 1 0 2.1 0a1.05 1.05 0 1 0 -2.1 0z',
  ],
  // Q: a portrait body, the wide screen on top, the QWERTY keyboard as four rows of keys and a space bar.
  DeviceColdcardQ: [
    'M5.75 1.5h12.5a1.75 1.75 0 0 1 1.75 1.75v17.5a1.75 1.75 0 0 1 -1.75 1.75h-12.5a1.75 1.75 0 0 1 -1.75 -1.75v-17.5a1.75 1.75 0 0 1 1.75 -1.75z',
    'M6 3.6v5.8a0.6 0.6 0 0 0 0.6 0.6h10.8a0.6 0.6 0 0 0 0.6 -0.6v-5.8a0.6 0.6 0 0 0 -0.6 -0.6h-10.8a0.6 0.6 0 0 0 -0.6 0.6z',
    'M5.9 12.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M7.73 12.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M9.57 12.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M11.4 12.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M13.23 12.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M15.07 12.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M16.9 12.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M5.9 14.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M7.73 14.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M9.57 14.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M11.4 14.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M13.23 14.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M15.07 14.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M16.9 14.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M5.9 16.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M7.73 16.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M9.57 16.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M11.4 16.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M13.23 16.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M15.07 16.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M16.9 16.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M5.9 18.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M7.73 18.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M9.57 18.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M11.4 18.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M13.23 18.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M15.07 18.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M16.9 18.25a0.6 0.6 0 1 0 1.2 0a0.6 0.6 0 1 0 -1.2 0z',
    'M9 20.25v0.2a0.5 0.5 0 0 0 0.5 0.5h5a0.5 0.5 0 0 0 0.5 -0.5v-0.2a0.5 0.5 0 0 0 -0.5 -0.5h-5a0.5 0.5 0 0 0 -0.5 0.5z',
  ],
  // BitBox02: the stick lying flat, USB-C plug on the left, the screen across the face.
  DeviceBitBox02: [
    'M2.7 9.5h3.1a1.2 1.2 0 0 1 1.2 1.2v2.6a1.2 1.2 0 0 1 -1.2 1.2h-3.1a1.2 1.2 0 0 1 -1.2 -1.2v-2.6a1.2 1.2 0 0 1 1.2 -1.2z',
    'M8.5 7h11.5a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1 -2.5 2.5h-11.5a2.5 2.5 0 0 1 -2.5 -2.5v-5a2.5 2.5 0 0 1 2.5 -2.5z',
    'M8 9.35v5.3a0.6 0.6 0 0 0 0.6 0.6h11.3a0.6 0.6 0 0 0 0.6 -0.6v-5.3a0.6 0.6 0 0 0 -0.6 -0.6h-11.3a0.6 0.6 0 0 0 -0.6 0.6z',
  ],
  // BitBox02 Nova: the stick stood upright, plug on top, the tall screen, the logo dot under it.
  DeviceBitBox02Nova: [
    'M10.7 1.5h2.6a1.2 1.2 0 0 1 1.2 1.2v3.1a1.2 1.2 0 0 1 -1.2 1.2h-2.6a1.2 1.2 0 0 1 -1.2 -1.2v-3.1a1.2 1.2 0 0 1 1.2 -1.2z',
    'M9 5h6a2.5 2.5 0 0 1 2.5 2.5v12.5a2.5 2.5 0 0 1 -2.5 2.5h-6a2.5 2.5 0 0 1 -2.5 -2.5v-12.5a2.5 2.5 0 0 1 2.5 -2.5z',
    'M8.25 7.6v9.8a0.6 0.6 0 0 0 0.6 0.6h6.3a0.6 0.6 0 0 0 0.6 -0.6v-9.8a0.6 0.6 0 0 0 -0.6 -0.6h-6.3a0.6 0.6 0 0 0 -0.6 0.6z',
    'M11.3 20a0.7 0.7 0 1 0 1.4 0a0.7 0.7 0 1 0 -1.4 0z',
  ],
  // Jade: a landscape box, the screen on the left, the twin button on the right.
  DeviceJade: [
    'M4 7h16a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1 -2.5 2.5h-16a2.5 2.5 0 0 1 -2.5 -2.5v-5a2.5 2.5 0 0 1 2.5 -2.5z',
    'M3.5 9.35v5.3a0.6 0.6 0 0 0 0.6 0.6h9.3a0.6 0.6 0 0 0 0.6 -0.6v-5.3a0.6 0.6 0 0 0 -0.6 -0.6h-9.3a0.6 0.6 0 0 0 -0.6 0.6z',
    'M16 11.7v0.6a1.2 1.2 0 0 0 1.2 1.2h1.85a1.2 1.2 0 0 0 1.2 -1.2v-0.6a1.2 1.2 0 0 0 -1.2 -1.2h-1.85a1.2 1.2 0 0 0 -1.2 1.2z',
  ],
  // Jade Plus: a portrait body, the tall screen, the camera below it, a button on the left side.
  DeviceJadePlus: [
    'M5.25 8h0.5a0.5 0.5 0 0 1 0.5 0.5v3a0.5 0.5 0 0 1 -0.5 0.5h-0.5a0.5 0.5 0 0 1 -0.5 -0.5v-3a0.5 0.5 0 0 1 0.5 -0.5z',
    'M8.5 1.5h7a2.5 2.5 0 0 1 2.5 2.5v16a2.5 2.5 0 0 1 -2.5 2.5h-7a2.5 2.5 0 0 1 -2.5 -2.5v-16a2.5 2.5 0 0 1 2.5 -2.5z',
    'M7.75 3.6v11.8a0.6 0.6 0 0 0 0.6 0.6h7.3a0.6 0.6 0 0 0 0.6 -0.6v-11.8a0.6 0.6 0 0 0 -0.6 -0.6h-7.3a0.6 0.6 0 0 0 -0.6 0.6z',
    'M10.5 18.35v1.8a0.6 0.6 0 0 0 0.6 0.6h1.8a0.6 0.6 0 0 0 0.6 -0.6v-1.8a0.6 0.6 0 0 0 -0.6 -0.6h-1.8a0.6 0.6 0 0 0 -0.6 0.6z',
  ],
  // Jade Core: the same body as the Jade Plus.
  DeviceJadeCore: [
    'M5.25 8h0.5a0.5 0.5 0 0 1 0.5 0.5v3a0.5 0.5 0 0 1 -0.5 0.5h-0.5a0.5 0.5 0 0 1 -0.5 -0.5v-3a0.5 0.5 0 0 1 0.5 -0.5z',
    'M8.5 1.5h7a2.5 2.5 0 0 1 2.5 2.5v16a2.5 2.5 0 0 1 -2.5 2.5h-7a2.5 2.5 0 0 1 -2.5 -2.5v-16a2.5 2.5 0 0 1 2.5 -2.5z',
    'M7.75 3.6v11.8a0.6 0.6 0 0 0 0.6 0.6h7.3a0.6 0.6 0 0 0 0.6 -0.6v-11.8a0.6 0.6 0 0 0 -0.6 -0.6h-7.3a0.6 0.6 0 0 0 -0.6 0.6z',
    'M10.5 18.35v1.8a0.6 0.6 0 0 0 0.6 0.6h1.8a0.6 0.6 0 0 0 0.6 -0.6v-1.8a0.6 0.6 0 0 0 -0.6 -0.6h-1.8a0.6 0.6 0 0 0 -0.6 0.6z',
  ],
  // Specter DIY: a portrait phone-shaped body, the touch screen, the ribbed grip along the bottom.
  DeviceSpecterDiy: [
    'M7 1.5h10a2 2 0 0 1 2 2v17a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-17a2 2 0 0 1 2 -2z',
    'M6.5 3.5v13a0.5 0.5 0 0 0 0.5 0.5h10a0.5 0.5 0 0 0 0.5 -0.5v-13a0.5 0.5 0 0 0 -0.5 -0.5h-10a0.5 0.5 0 0 0 -0.5 0.5z',
    'M7 18.85v0a0.45 0.45 0 0 0 0.45 0.45h9.1a0.45 0.45 0 0 0 0.45 -0.45v-0a0.45 0.45 0 0 0 -0.45 -0.45h-9.1a0.45 0.45 0 0 0 -0.45 0.45z',
    'M7 20.55v0a0.45 0.45 0 0 0 0.45 0.45h9.1a0.45 0.45 0 0 0 0.45 -0.45v-0a0.45 0.45 0 0 0 -0.45 -0.45h-9.1a0.45 0.45 0 0 0 -0.45 0.45z',
  ],
  // Krux on a Maix Amigo: a portrait body, the screen, the wide button under it.
  DeviceKrux: [
    'M7.5 1.5h9a2.5 2.5 0 0 1 2.5 2.5v16a2.5 2.5 0 0 1 -2.5 2.5h-9a2.5 2.5 0 0 1 -2.5 -2.5v-16a2.5 2.5 0 0 1 2.5 -2.5z',
    'M7 4.1v10.05a0.6 0.6 0 0 0 0.6 0.6h8.8a0.6 0.6 0 0 0 0.6 -0.6v-10.05a0.6 0.6 0 0 0 -0.6 -0.6h-8.8a0.6 0.6 0 0 0 -0.6 0.6z',
    'M7.5 17.8v0.9a1.3 1.3 0 0 0 1.3 1.3h6.4a1.3 1.3 0 0 0 1.3 -1.3v-0.9a1.3 1.3 0 0 0 -1.3 -1.3h-6.4a1.3 1.3 0 0 0 -1.3 1.3z',
  ],
};

export function deviceIcon(name: string): ReactNode | undefined {
  const parts = silhouettes[name];
  if (!parts) return undefined;
  // `createElement`, not JSX, for the same reason as brand-icons.tsx: the page
  // tree crosses the server-client boundary, and an array of children there
  // makes React ask for keys.
  return createElement(
    'svg',
    {
      key: name,
      xmlns: 'http://www.w3.org/2000/svg',
      width: 24,
      height: 24,
      viewBox: '0 0 24 24',
      fill: 'currentColor',
      'aria-hidden': true,
    },
    createElement('path', { d: parts.join(' '), fillRule: 'nonzero' }),
  );
}
