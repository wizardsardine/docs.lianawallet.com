'use client';

import { X } from 'lucide-react';
import { type ImgHTMLAttributes, type MouseEvent, useRef } from 'react';

/**
 * An image that opens full-screen when selected.
 *
 * A screenshot of Liana is 2,560 px wide and sits in an 840 px column, so its
 * labels are a third of their real size: the reader has to be able to look
 * closer. Selecting the image opens it in a native `<dialog>`, which brings the
 * focus trap, the Escape key and the inert page behind it for free. The cross,
 * the backdrop and Escape all close it, and focus returns to the image.
 *
 * No library: `react-medium-image-zoom` and its peers animate the image from its
 * place on the page, and this site has no such motion anywhere else.
 */
export function ZoomableImage({
  alt,
  ...img
}: ImgHTMLAttributes<HTMLImageElement> & { alt: string }) {
  const dialog = useRef<HTMLDialogElement>(null);

  // A click that lands on the dialog itself, not on the image inside it, is a
  // click on the backdrop.
  const closeOnBackdrop = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialog.current) dialog.current?.close();
  };

  // On a phone a landscape capture is wider than the dialog and pans
  // (liana.chrome.css). It opens on its middle, cut on both sides, which shows
  // that it moves; opened on its left edge it read as a broken crop. Where the
  // image fits, there is nothing to scroll and this does nothing.
  const centre = () => {
    const el = dialog.current;
    if (el?.open) el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
  };

  return (
    <>
      <button
        type="button"
        className="liana-zoom__trigger"
        aria-label={alt ? `Enlarge image: ${alt}` : 'Enlarge image'}
        onClick={() => {
          dialog.current?.showModal();
          centre();
        }}
      >
        {/* biome-ignore lint/performance/noImgElement: static export, no image
            server. See the note in figure.tsx. */}
        <img alt={alt} {...img} />
      </button>

      {/* biome-ignore lint/a11y/useKeyWithClickEvents: the dialog element
          handles Escape natively; the click handler only adds the backdrop. */}
      <dialog ref={dialog} className="liana-zoom" aria-label={alt} onClick={closeOnBackdrop}>
        <button
          type="button"
          className="liana-zoom__close"
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        >
          <X aria-hidden="true" />
        </button>
        {/* biome-ignore lint/performance/noImgElement: as above. */}
        <img src={img.src} alt={alt} onLoad={centre} />
      </dialog>
    </>
  );
}
