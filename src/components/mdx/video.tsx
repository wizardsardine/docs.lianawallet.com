'use client';

import { X } from 'lucide-react';
import { type CSSProperties, type MouseEvent, useEffect, useId, useRef } from 'react';
import { ClipPlayButton } from '@/components/mdx/clip-play-button';
import { ClipProgress } from '@/components/mdx/clip-progress';

/**
 * `<Video>`: a short silent clip of one action in Liana, in the same frame as
 * `<Figure>`.
 *
 * The clip loops with no sound and no controls, so it reads as a moving
 * screenshot rather than as a player. Selecting it opens it full-screen in the
 * same native `<dialog>` as a zoomed image, because a 1920 px clip in an 840 px
 * column shows Liana's labels at a third of their size.
 *
 * A reader who asked their system for reduced motion gets a still first frame on
 * the page, and the browser's controls in the full-screen view: the clip is then
 * something they start, not something that happens to them.
 *
 * Under the clip, on the page and full-screen alike, a button pauses the loop
 * and starts it again (`clip-play-button.tsx`), and a thin progress bar
 * follows the loop and lets the reader drag back to the step they missed
 * (`clip-progress.tsx`). They sit below the picture, not over it: a control
 * drawn on the capture would hide the bottom of Liana's window, and its
 * contrast would depend on whatever the clip shows at that moment. Under
 * reduced motion they stay on the page, where the button starts the still clip
 * and the bar steps through it by hand, and give way full-screen to the
 * browser's own controls.
 *
 * `caption` is required. It is the only text a screen reader gets for the clip,
 * and it tells a sighted reader what to watch for.
 */
export function Video({
  src,
  caption,
  width = 1920,
  height = 1080,
}: {
  src: string;
  caption: string;
  width?: number;
  height?: number;
}) {
  const inline = useRef<HTMLVideoElement>(null);
  const large = useRef<HTMLVideoElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const captionId = useId();
  // Whether the clip plays while it is on screen: yes by default, no under
  // reduced motion, and from then on whatever the reader last chose with the
  // play button.
  const wanted = useRef(false);

  useEffect(() => {
    const video = inline.current;
    if (!video) return;
    wanted.current = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Play only while on screen: a page with three clips should not decode
    // three videos at once. A clip the reader paused stays paused when it
    // comes back, and one they started under reduced motion stops off screen.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) video.pause();
        else if (wanted.current) void video.play().catch(() => {});
      },
      { threshold: 0.25 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  const open = () => {
    dialog.current?.showModal();
    const video = large.current;
    if (!video) return;
    // A clip the reader paused opens still, on the frame they stopped at, to
    // be read at full size. One that was playing starts from the beginning.
    const still = !wanted.current;
    video.currentTime = still ? (inline.current?.currentTime ?? 0) : 0;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) video.controls = true;
    else if (!still) void video.play().catch(() => {});
  };

  // The width the clip column takes, from the clip's own ratio: a portrait
  // clip and its bar keep the same width under the height cap (CSS).
  const ratio = { '--liana-clip-ratio': String(width / height) } as CSSProperties;

  // A click that lands on the dialog itself, not on the clip inside it, is a
  // click on the backdrop.
  const closeOnBackdrop = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialog.current) dialog.current?.close();
  };

  return (
    <figure className="liana-figure">
      <div className="liana-clip" data-portrait={height > width ? '' : undefined} style={ratio}>
        <button
          type="button"
          className="liana-zoom__trigger"
          aria-label={`Enlarge clip: ${caption}`}
          onClick={open}
        >
          <video
            ref={inline}
            src={src}
            width={width}
            height={height}
            muted
            loop
            playsInline
            preload="metadata"
            style={{ aspectRatio: `${width} / ${height}`, height: 'auto', maxWidth: '100%' }}
          />
        </button>
        <div className="liana-clip__controls">
          <ClipPlayButton
            video={inline}
            describedBy={captionId}
            onToggle={(playing) => {
              wanted.current = playing;
            }}
          />
          <ClipProgress video={inline} caption={caption} />
        </div>
      </div>
      <figcaption id={captionId} aria-hidden="true">
        {caption}
      </figcaption>

      {/* biome-ignore lint/a11y/useKeyWithClickEvents: the dialog element
          handles Escape natively; the click handler only adds the backdrop. */}
      <dialog
        ref={dialog}
        className="liana-zoom"
        aria-label={caption}
        onClick={closeOnBackdrop}
        onClose={() => large.current?.pause()}
      >
        <button
          type="button"
          className="liana-zoom__close"
          aria-label="Close"
          onClick={() => dialog.current?.close()}
        >
          <X aria-hidden="true" />
        </button>
        <div className="liana-clip liana-clip--zoom" style={ratio}>
          <video
            ref={large}
            src={src}
            width={width}
            height={height}
            muted
            loop
            playsInline
            preload="none"
            aria-label={caption}
          />
          <div className="liana-clip__controls">
            <ClipPlayButton video={large} />
            <ClipProgress video={large} caption={caption} />
          </div>
        </div>
      </dialog>
    </figure>
  );
}
