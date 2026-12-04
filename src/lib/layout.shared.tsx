import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { Download } from 'lucide-react';
import { LianaBrand } from '@/components/layout/liana-brand';
import { product } from '@/lib/site';

/**
 * Navigation shared by the documentation layout and the landing page, so the
 * header cannot drift between them.
 */
export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <LianaBrand />,
      url: '/',
      // Opaque, always. A translucent bar that reveals content underneath is an
      // effect the Liana product does not use (DESIGN.md).
      transparentMode: 'none',
    },

    /** One theme, so no switch. See src/components/provider.tsx. */
    themeSwitch: { enabled: false },

    /**
     * The community links (Telegram, Discord, GitHub) are not here: they live
     * at the foot of the sidebar, in src/components/layout/legal-bar.tsx, where
     * they stay on screen at every width without crowding the header.
     */
    links: [
      {
        /**
         * `custom` rather than `button`: fumadocs' button item renders through
         * its own `buttonVariants`, which produces the same neutral grey as
         * everything else in the header and takes no className. Download is the
         * one thing a reader without Liana installed actually needs, so it gets
         * the accent, and it is the only accented control up there.
         */
        type: 'custom',
        secondary: false,
        children: (
          <a
            href={`${product.website}/community/`}
            className="liana-btn liana-btn-primary liana-btn-sm liana-cta"
            rel="noreferrer"
          >
            <Download aria-hidden className="size-4" />
            Download
          </a>
        ),
      },
    ],
  };
}
