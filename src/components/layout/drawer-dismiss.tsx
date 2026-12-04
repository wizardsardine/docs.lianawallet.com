'use client';

import { useSidebar } from 'fumadocs-ui/components/sidebar/base';
import { useEffect } from 'react';

/**
 * Escape closes the mobile navigation drawer.
 *
 * fumadocs' drawer is a plain `<aside>` behind a click-to-dismiss overlay
 * (`SidebarDrawerContent` in `components/sidebar/base.js`), not a Radix dialog.
 * It therefore ships none of what a dialog gives you for free, and the one a
 * keyboard user notices immediately is Escape: the drawer covers the page, the
 * overlay is a mouse target, and there is no key that closes it.
 *
 * This restores the key. It renders nothing.
 *
 * STILL MISSING, deliberately: a focus trap and `role="dialog"`. Both mean
 * either forking the layout slot or writing attributes onto a library element
 * from an effect, and neither is worth it while the drawer is one route away
 * from being a real dialog upstream.
 */
export function DrawerDismiss() {
  const { open, setOpen } = useSidebar();

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      // A search dialog or a popover opened on top of the drawer handles its own
      // Escape and stops it here, so only close when nothing else claimed it.
      setOpen(false);
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, setOpen]);

  return null;
}
