'use client';

import { RootProvider } from 'fumadocs-ui/provider/next';
import type { ReactNode } from 'react';
import LianaSearchDialog from '@/components/search';

/**
 * Client boundary around Fumadocs' root provider.
 *
 * It exists for one reason: `search.SearchDialog` is a component reference, and
 * a server component cannot pass one across the boundary. The root layout stays
 * a server component and renders this.
 */
export function Provider({ children }: { children: ReactNode }) {
  return (
    <RootProvider
      search={{ SearchDialog: LianaSearchDialog }}
      /**
       * Dark, and only dark.
       *
       * Liana is a dark product: the app is dark, lianawallet.com is dark, and a
       * reader arrives here from a black page. A second palette doubled every
       * colour decision and every contrast check for a theme the rest of the
       * brand does not have, so it went.
       *
       * `forcedTheme` rather than removing next-themes: fumadocs-ui's components
       * are written with Tailwind's `dark:` variant and need the `dark` class on
       * `<html>`. Forcing it also overrides a `light` left in localStorage by a
       * reader who used the old switch.
       */
      theme={{
        attribute: 'class',
        defaultTheme: 'dark',
        forcedTheme: 'dark',
        enableSystem: false,
        disableTransitionOnChange: true,
      }}
    >
      {children}
    </RootProvider>
  );
}
