'use client';

import { Pause, Play } from 'lucide-react';
import { type RefObject, useEffect, useState } from 'react';

/**
 * The button before a clip's progress bar that pauses the loop and starts it
 * again. A clip that moves by itself for more than five seconds needs a way to
 * stop it (WCAG 2.2.2), and holding the bar is not one.
 *
 * Its name says what it will do, "Pause" while the clip plays and "Play" while
 * it is still, and follows the clip itself, so it stays right when the page
 * pauses a clip that scrolls away or the progress bar holds it during a drag.
 * Under reduced motion the clip starts still, so the button reads "Play": the
 * clip moves only once the reader asks for it.
 *
 * `onToggle` tells the page what the reader chose, so a clip they paused does
 * not start again when it scrolls back into view (video.tsx).
 */
export function ClipPlayButton({
  video,
  describedBy,
  onToggle,
}: {
  video: RefObject<HTMLVideoElement | null>;
  /** The id of the caption, which tells a screen reader which clip this is. */
  describedBy?: string;
  onToggle?: (playing: boolean) => void;
}) {
  // The static page is rendered before any clip plays: it starts as "Play".
  const [paused, setPaused] = useState(true);

  useEffect(() => {
    const clip = video.current;
    if (!clip) return;
    const sync = () => setPaused(clip.paused);
    sync();
    clip.addEventListener('play', sync);
    clip.addEventListener('pause', sync);
    return () => {
      clip.removeEventListener('play', sync);
      clip.removeEventListener('pause', sync);
    };
  }, [video]);

  const toggle = () => {
    const clip = video.current;
    if (!clip) return;
    const play = clip.paused;
    onToggle?.(play);
    if (play) void clip.play().catch(() => {});
    else clip.pause();
  };

  return (
    <button
      type="button"
      className="liana-clip__play"
      aria-label={paused ? 'Play' : 'Pause'}
      aria-describedby={describedBy}
      onClick={toggle}
    >
      {paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
    </button>
  );
}
