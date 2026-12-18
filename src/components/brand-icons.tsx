import { createElement, type ReactNode } from 'react';
import type { Accent } from '@/lib/accent';

/**
 * Vendor marks for the signing-device pages, and for the recovery pages named
 * after a program (Bitcoin Core, Nunchuk).
 *
 * Lucide is the documentation's icon set, and it has no brand logos: a Ledger
 * was a USB plug and a BitBox a cardboard box. A reader scanning the sidebar for
 * their device looks for its logo, so these pages carry the vendor's own mark
 * instead, drawn in `currentColor` so it takes the grey of the entry and the
 * accent of the active one, exactly like a Lucide glyph.
 *
 * They are trademarks of their owners, shown to identify the product and
 * nothing else.
 *
 * Referenced from frontmatter as `icon: BrandLedger`. `brandIconsPlugin` in
 * src/lib/source.tsx resolves the name before the Lucide plugin sees it.
 */

type Mark = {
  viewBox: string;
  paths: { d: string; evenOdd?: boolean }[];
  /** Puts the mark, and the sidebar group it heads, in that accent's scope. */
  accent?: Accent;
};

/**
 * The Liana symbol. Geometry from liana-ui/static/logos/LIANA_SYMBOL_Blue.svg,
 * never redrawn; the viewBox is the square around its artwork. One shape, two
 * names: `BrandLiana` marks Liana in brief, the page that presents Liana, and
 * `BrandLianaBusiness` the Liana Business group of Services. Both take the
 * colour of the entry, like a device mark. `BrandLianaBusiness` also carries
 * the business accent, so its group heading reads in the Liana Business blue on
 * every page (liana.chrome.css, "Group heading").
 */
const lianaSymbol: Mark = {
  viewBox: '31.33 131.67 937.34 937.34',
  paths: [
    {
      d: 'M500,1068.33h0c193.99,0,351.25-157.26,351.25-351.25h0c-193.99,0-351.25,157.26-351.25,351.25Z',
    },
    {
      d: 'M500,131.67h0c-193.99,0-351.25,157.26-351.25,351.25v585.42h0c193.99,0,351.25-157.26,351.25-351.25V131.67Z',
    },
  ],
};

const marks: Record<string, Mark> = {
  BrandLianaBusiness: { ...lianaSymbol, accent: 'business' },
  BrandLiana: lianaSymbol,
  // Coldcard's short mark: the two Cs of its favicon inside the chamfered frame
  // of the wordmark, redrawn.
  BrandColdcard: {
    viewBox: '0 0 24 24',
    paths: [
      {
        d: 'M3 4H21L24 7V17L21 20H3L0 17V7ZM3.6 5.5L1.5 7.6V16.4L3.6 18.5H20.4L22.5 16.4V7.6L20.4 5.5ZM11 8H6.5L4.5 10V14L6.5 16H11V14.2H7.2L6.3 13.3V10.7L7.2 9.8H11ZM19.5 8H15L13 10V14L15 16H19.5V14.2H15.7L14.8 13.3V10.7L15.7 9.8H19.5Z',
        evenOdd: true,
      },
    ],
  },
  // Ledger's symbol, from the vendor's brand kit.
  BrandLedger: {
    viewBox: '0 0 24 24',
    paths: [
      {
        d: 'M0 17.177V24h10.377v-1.513H1.512v-5.31H0zm22.488 0v5.31h-8.865V24H24v-6.823h-1.512zM10.392 6.823v10.354h6.969v-1.361h-5.457V6.823h-1.512zM0 0v6.823h1.512v-5.31h8.865V0H0zm13.623 0v1.513h8.865v5.31H24V0H13.623z',
      },
    ],
  },
  // BitBox's symbol, cut from the grey lockup lianawallet.com ships.
  BrandBitBox: {
    viewBox: '-6.8 0 61 61',
    paths: [
      {
        d: 'M23.693.27c.01 11.662.03 23.323-.004 34.984 0 .46-.395 1.163-.79 1.338-7.238 3.182-14.507 6.3-21.769 9.428-.118.051-.263.041-.51.077-.035-.367-.094-.706-.094-1.046-.006-3.978.02-7.957-.024-11.936-.01-.86.263-1.283 1.076-1.612 3.026-1.227 5.997-2.583 9.027-3.796 1.121-.45 1.587-.99 1.57-2.287-.087-6.448-.016-12.895-.064-19.343-.007-.984.322-1.441 1.22-1.806C16.732 2.891 20.104 1.43 23.49 0l.203.27Zm5.74 35.937L29.41.317c.17-.042.34-.086.508-.129 3.38 1.453 6.745 2.94 10.148 4.334.904.37.926.967.924 1.73-.012 6.404.038 12.807-.043 19.21-.016 1.325.434 1.91 1.631 2.382 2.994 1.176 5.917 2.531 8.894 3.759.841.347 1.171.79 1.16 1.728-.056 4.247-.025 8.497-.025 13.085L29.605 36.47l-.174-.264.002.001ZM3.599 51.237c4.762-2.066 9.352-4.056 13.94-6.048 2.617-1.136 5.212-2.32 7.863-3.373.653-.26 1.592-.334 2.218-.07 7.165 3.011 14.297 6.104 21.437 9.178.162.07.306.179.565.334-.45.227-.802.43-1.173.588-6.927 2.985-13.851 5.98-20.798 8.919-.56.237-1.378.327-1.912.102-7.076-2.989-14.123-6.044-21.174-9.09-.279-.12-.534-.297-.964-.543l-.002.002ZM252.5 51.21c-2.846 0-5.376.043-7.9-.043-.417-.014-.927-.528-1.203-.936-2.036-2.992-4.025-6.018-6.152-9.218-.344.459-.617.792-.856 1.147-1.789 2.665-3.6 5.316-5.334 8.016-.512.797-1.102 1.099-2.027 1.079-2.238-.047-4.477-.016-7.033-.016.454-.69.713-1.1.987-1.498 3.026-4.377 6.032-8.767 9.104-13.111.62-.875.699-1.477.037-2.396-2.753-3.84-5.412-7.746-8.102-11.63-.28-.407-.539-.826-.967-1.485 2.826 0 5.423-.032 8.016.039.33.01.709.516.952.87 1.735 2.53 3.439 5.078 5.3 7.839 1.129-1.708 2.144-3.258 3.175-4.799.866-1.294 1.478-3.09 2.698-3.726 1.276-.665 3.145-.217 4.754-.241 1.055-.016 2.112-.002 3.435-.002-.375.588-.616 1.002-.891 1.394-2.674 3.84-5.323 7.697-8.052 11.498-.618.862-.571 1.449.006 2.29 3.065 4.46 6.071 8.96 9.097 13.446.277.41.537.834.954 1.485l.002-.002ZM146.912 27.077h-6.902v14.425c0 3.469 1.287 4.467 4.738 3.687.62-.142 1.242-.273 2.06-.451.235 1.888.493 3.698.652 5.516.021.255-.388.714-.684.804-3.16.965-6.371 1.292-9.595.367-2.97-.855-4.845-3.32-4.872-6.387-.05-5.444-.036-10.888-.048-16.333v-1.757h-5.431V21.18h5.394v-9.289h7.768v9.182h7.191v5.812l-.273.19.002.002Zm-23.572-5.655v29.726h-7.62V21.155h7.414l.204.267h.002Zm-.208-4.444h-7.394V9.385h7.391l.199.226c.004 2.372.008 4.745.01 7.118l-.207.25h.001Zm-19.318 12.81c-.369-.154-.727-.33-1.21-.55 4.797-2.302 6.77-5.879 5.919-11.08-.682-4.153-4.177-7.863-8.404-8.263a121.23 121.23 0 0 0-9.319-.533c-4.88-.087-9.764-.024-14.8-.024-.048.486-.105.796-.105 1.106-.004 13.174.008 26.35-.024 39.524-.002 1.104.476 1.268 1.418 1.264 6.545-.027 13.09-.008 19.638-.021 2.554-.006 5.058-.324 7.359-1.52 4.037-2.1 5.914-5.528 5.9-9.956-.012-4.6-1.914-8.104-6.372-9.95v.002ZM84.338 15.93c.338-.08.557-.178.776-.176 3.504.029 7.014-.038 10.51.14 3.08.157 4.803 1.744 4.823 4.056.031 3.912-1.335 5.855-4.737 6.08-3.491.232-7.005.128-10.509.109-.288 0-.82-.483-.825-.747-.058-3.15-.038-6.299-.038-9.462Zm12.945 28.52c-.881.206-1.804.312-2.708.322-3.35.037-6.702.016-10.2.016V32.772c.43-.035.824-.104 1.22-.094 3.533.08 7.066.131 10.597.274 3.117.128 5.379 2.18 5.641 4.985.316 3.393-1.307 5.755-4.548 6.514h-.002Zm83.694-14.364c-.583-.282-1.176-.543-1.9-.874 4.258-1.889 6.229-4.928 6.108-9.468-.112-4.283-2.103-7.16-5.838-9.032-2.287-1.147-4.782-1.312-7.252-1.345-6.04-.08-12.082-.028-18.124-.024-.448 0-.896.043-1.501.075v1.55c0 4.348-.004 8.696 0 13.043.012 9.015.028 18.03.042 27.046l.29.182c4.705.004 9.409.067 14.112-.006 3.583-.055 7.181-.098 10.738-.472 4.685-.494 8.278-4.334 9.07-9.26.804-4.997-1.351-9.281-5.745-11.413v-.002Zm-20.091-14.352c1.748 0 3.441-.016 5.131.004 2.027.023 4.059-.022 6.074.139 3.18.253 4.85 1.735 5.04 4.251.239 3.183-1.136 5.454-4.337 5.771-3.903.389-7.875.093-11.91.093V15.735h.002Zm12.538 28.697c-4.1.384-8.24.355-12.542.51V32.807c.279-.047.537-.133.796-.13 3.713.07 7.43.095 11.14.25 2.867.12 5.19 2.223 5.415 4.565.474 4.945-1.88 6.665-4.809 6.94Zm32.597-24.314c-9.907.08-15.586 6.636-15.809 15.744-.225 9.234 6.235 16.278 15.647 16.302 9.061.163 16.069-5.987 16.116-15.821.05-10-6.393-16.304-15.954-16.225Zm6.45 22.15c-2.575 4.291-9.85 4.754-12.619-.03-2.382-4.117-2.366-8.327.172-12.42 1.622-2.613 4.843-3.584 7.142-3.084 3.806.827 6.01 2.969 6.474 6.146.156 1.072.259 2.153.385 3.23-.029 2.19-.41 4.25-1.556 6.159h.002Z',
      },
    ],
  },
  // Blockstream Jade's symbol, cut from the grey lockup lianawallet.com ships.
  BrandJade: {
    viewBox: '0 0 97 96',
    paths: [
      {
        d: 'm45.163 65.579-6.636-6.443-1.056-1.028-2.782-2.87-4.642-4.785H.5l44.664 44.69V65.578Z',
        evenOdd: true,
      },
      {
        d: 'm50.713 95.371 44.65-44.918H65.895l-6.423 6.659-1.024 1.06-2.862 2.793-4.874 4.758V95.37ZM50.713.018v29.566l6.72 6.522 1.055 1.028 2.784 2.872 4.731 4.88h29.55L50.713.017ZM45.12 0 .502 44.885h29.471l6.513-6.753 1.024-1.058 2.863-2.795 4.747-4.635V0Z',
        evenOdd: true,
      },
    ],
  },
  // Specter's pixel ghost, redrawn on its own 14 × 13 grid.
  BrandSpecter: {
    viewBox: '-0.5 -1 15 15',
    paths: [
      {
        d: 'M5 0h4v1h-4zM3 1h8v1h-8zM2 2h10v1h-10zM1 3h3v1h-3zM6 3h4v1h-4zM12 3h1v1h-1zM1 4h2v1h-2zM5 4h4v1h-4zM11 4h2v1h-2zM1 5h2v1h-2zM5 5h4v1h-4zM11 5h2v1h-2zM0 6h3v1h-3zM7 6h2v1h-2zM13 6h1v1h-1zM0 7h4v1h-4zM6 7h4v1h-4zM12 7h2v1h-2zM0 8h14v1h-14zM0 9h14v1h-14zM0 10h14v1h-14zM0 11h2v1h-2zM3 11h3v1h-3zM8 11h3v1h-3zM12 11h2v1h-2zM0 12h1v1h-1zM4 12h2v1h-2zM8 12h2v1h-2zM13 12h1v1h-1z',
      },
    ],
  },
  // Krux's pixel mark, redrawn from the project's favicon.
  BrandKrux: {
    viewBox: '-4 0 16 16',
    paths: [
      {
        d: 'M2 0h2v1h-2zM2 1h2v1h-2zM2 2h2v1h-2zM2 3h2v1h-2zM0 4h6v1h-6zM0 5h6v1h-6zM2 6h2v1h-2zM2 7h2v1h-2zM6 7h2v1h-2zM2 8h2v1h-2zM5 8h3v1h-3zM2 9h2v1h-2zM5 9h2v1h-2zM2 10h5v1h-5zM2 11h4v1h-4zM2 12h2v1h-2zM5 12h2v1h-2zM2 13h2v1h-2zM5 13h3v1h-3zM2 14h2v1h-2zM6 14h2v1h-2zM2 15h2v1h-2zM6 15h2v1h-2z',
      },
    ],
  },
  // The two recovery tools of Guides > Recovery.
  // The Bitcoin symbol, which Bitcoin Core wears too, from Simple Icons 13.21.0
  // (CC0, source bitcoin.org).
  BrandBitcoin: {
    viewBox: '0 0 24 24',
    paths: [
      {
        d: 'M23.638 14.904c-1.602 6.43-8.113 10.34-14.542 8.736C2.67 22.05-1.244 15.525.362 9.105 1.962 2.67 8.475-1.243 14.9.358c6.43 1.605 10.342 8.115 8.738 14.548v-.002zm-6.35-4.613c.24-1.59-.974-2.45-2.64-3.03l.54-2.153-1.315-.33-.525 2.107c-.345-.087-.705-.167-1.064-.25l.526-2.127-1.32-.33-.54 2.165c-.285-.067-.565-.132-.84-.2l-1.815-.45-.35 1.407s.975.225.955.236c.535.136.63.486.615.766l-1.477 5.92c-.075.166-.24.406-.614.314.015.02-.96-.24-.96-.24l-.66 1.51 1.71.426.93.242-.54 2.19 1.32.327.54-2.17c.36.1.705.19 1.05.273l-.51 2.154 1.32.33.545-2.19c2.24.427 3.93.257 4.64-1.774.57-1.637-.03-2.58-1.217-3.196.854-.193 1.5-.76 1.68-1.93h.01zm-3.01 4.22c-.404 1.64-3.157.75-4.05.53l.72-2.9c.896.23 3.757.67 3.33 2.37zm.41-4.24c-.37 1.49-2.662.735-3.405.55l.654-2.64c.744.18 3.137.524 2.75 2.084v.006z',
      },
    ],
  },
  // Nunchuk's symbol, cut from the logo in the header of nunchuk.io; the
  // viewBox is the square around it.
  BrandNunchuk: {
    viewBox: '0.3 -10.9 40 40',
    paths: [
      {
        d: 'M34.3397 0.770508L24.4494 10.6608C24.1607 10.9505 23.6491 10.7373 23.6514 10.3283V5.77633H17.6465C17.3923 5.77633 17.18 5.56335 17.181 5.30916V0.770508H11.432L0.5625 11.6749L6.27987 17.3956L16.0887 7.5868C16.3776 7.29989 16.8859 7.51212 16.885 7.9193V12.5461H22.9731C23.2276 12.5461 23.4403 12.7588 23.4403 13.0132V17.3873H29.1893L40.0671 6.48622L34.3397 0.770508Z',
      },
    ],
  },
};

export function brandIcon(name: string): ReactNode | undefined {
  const mark = marks[name];
  if (!mark) return undefined;
  // `createElement` with the paths spread as arguments, not a JSX array: the
  // page tree crosses the server-client boundary, and an array of children in
  // it makes React ask for keys on the sidebar link that receives the icon.
  return createElement(
    'svg',
    {
      key: name,
      xmlns: 'http://www.w3.org/2000/svg',
      width: 24,
      height: 24,
      viewBox: mark.viewBox,
      fill: 'currentColor',
      'aria-hidden': true,
      'data-accent': mark.accent,
    },
    ...mark.paths.map((path) =>
      createElement('path', {
        d: path.d,
        fillRule: path.evenOdd ? 'evenodd' : undefined,
        clipRule: path.evenOdd ? 'evenodd' : undefined,
      }),
    ),
  );
}
