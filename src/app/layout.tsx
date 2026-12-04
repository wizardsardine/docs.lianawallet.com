import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { helvetica, plexMono } from '@/app/fonts';
import { Provider } from '@/components/provider';
import { site } from '@/lib/site';
import '@/app/global.css';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.title,
    template: `%s · ${site.title}`,
  },
  description: site.description,
  applicationName: site.title,
  openGraph: {
    type: 'website',
    siteName: site.title,
    title: site.title,
    description: site.description,
    url: site.url,
  },
  /**
   * `summary`, not `summary_large_image`: there is no Open Graph image yet, and
   * declaring the large card without one renders an empty banner on every share.
   * Until per-page images exist, the honest declaration is the small card.
   */
  twitter: { card: 'summary' },
  alternates: { canonical: '/' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // The browser chrome on mobile matches the page instead of framing it in white.
  // Same value as `--l-bg` in liana.tokens.css (the Liana app's LIGHT_BLACK).
  themeColor: '#141414',
  colorScheme: 'dark',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      /**
       * No theme class here. next-themes writes `dark` on this element from an
       * inline script before first paint, which is what `suppressHydrationWarning`
       * is for. fumadocs-ui's own components are written with Tailwind's `dark:`
       * variant and need that class.
       */
      className={`${helvetica.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-screen flex-col">
        {/*
          The first focusable element on every page (DESIGN.md).
          Without it, a keyboard reader crosses the entire 268 px sidebar again
          on each navigation.

          `#nd-page` is the <article> fumadocs-ui renders on documentation pages;
          the landing page and the 404 put the same id on their own <main>, so
          the link resolves everywhere rather than only inside the docs. The
          target carries `tabindex="-1"` so a screen reader's virtual cursor
          actually moves: without it the browser scrolls and the reading
          position does not follow.
        */}
        <a href="#nd-page" className="liana-skip-link">
          Skip to content
        </a>

        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
