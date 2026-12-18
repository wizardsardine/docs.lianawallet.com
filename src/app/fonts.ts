import localFont from 'next/font/local';

/**
 * Helvetica Neue: the typeface of lianawallet.com.
 *
 * The documentation continues the website, not the desktop app: a reader lands
 * here from lianawallet.com, so the page they just left has to feel like the
 * same surface. (The app uses IBM Plex Sans + Manrope; those stay in the app.)
 *
 * Served from local files, never from a CDN. Only Roman and Bold are
 * preloaded: Medium and Italic are rare enough that a swap is cheaper than
 * two extra blocking requests.
 *
 * The family is NOT registered under the name 'Helvetica Neue'. next/font
 * generates a hashed family name reachable only through `--font-helvetica`,
 * which is why `--liana-font-sans` points at the variable. Writing the literal
 * name anywhere would silently fall back to Arial, with no error.
 */
export const helvetica = localFont({
  src: [
    { path: './fonts/HelveticaNeue-Roman.woff2', weight: '400', style: 'normal' },
    { path: './fonts/HelveticaNeue-Italic.woff2', weight: '400', style: 'italic' },
    { path: './fonts/HelveticaNeue-Medium.woff2', weight: '500', style: 'normal' },
    { path: './fonts/HelveticaNeue-Bold.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-helvetica',
  display: 'swap',
  // Metric-compatible fallbacks: SF Pro on Apple, Segoe on Windows, Arial last.
  fallback: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Arial', 'sans-serif'],
});

/**
 * IBM Plex Mono: code, addresses, descriptors, xpubs.
 *
 * SIL OFL 1.1, and the monospace sister of the app's own typeface: code blocks
 * in the docs read like the app's technical surfaces without importing the
 * app's body font.
 */
export const plexMono = localFont({
  src: [
    { path: './fonts/IBMPlexMono-Regular.woff2', weight: '400', style: 'normal' },
    { path: './fonts/IBMPlexMono-Medium.woff2', weight: '500', style: 'normal' },
    { path: './fonts/IBMPlexMono-SemiBold.woff2', weight: '600', style: 'normal' },
  ],
  variable: '--font-plex-mono',
  display: 'swap',
});
