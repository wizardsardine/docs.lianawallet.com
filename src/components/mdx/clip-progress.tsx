'use client';

import {
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
  useEffect,
  useRef,
} from 'react';

/** One arrow key moves the clip by a second; Page Up and Page Down by a tenth. */
const STEP_SECONDS = 1;
const PAGE_FRACTION = 0.1;

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/** "4 of 12 seconds": what a screen reader says for the thumb. */
const describePosition = (time: number, duration: number) =>
  Number.isFinite(duration) && duration > 0
    ? `${Math.floor(time)} of ${Math.round(duration)} seconds`
    : `${Math.floor(time)} seconds`;

/**
 * Writes a position to the bar: the custom property the CSS draws the range
 * and the thumb from, and the ARIA values. Those change once a second, so a
 * screen reader on the thumb is not read a new number on every frame.
 */
function show(
  root: HTMLElement | null,
  thumb: HTMLElement | null,
  time: number,
  duration: number,
) {
  const known = Number.isFinite(duration) && duration > 0;
  const fraction = known ? clamp(time / duration, 0, 1) : 0;
  root?.style.setProperty('--liana-clip-progress', String(fraction));
  const text = describePosition(time, duration);
  if (!thumb || thumb.getAttribute('aria-valuetext') === text) return;
  thumb.setAttribute('aria-valuenow', String(Math.round(fraction * 100)));
  thumb.setAttribute('aria-valuetext', text);
}

/**
 * The progress bar under a `<Video>` clip: a track, the played part in the
 * accent, and a thumb a reader can drag, press, or move with the keyboard.
 *
 * Built like the shadcn/ui slider (Radix underneath): a root that takes the
 * pointer, a track, a range, and a thumb that carries `role="slider"` and the
 * focus. The look is Liana's: a pill in the accent on a neutral track, the
 * shape of the progress bar in the Liana application (`liana-ui`,
 * `theme/progress_bar.rs`), green, from the `--l-accent` token.
 *
 * The bar follows the clip on every animation frame while it plays, and only
 * then: a paused clip, or a clip that never starts because the reader asked
 * for reduced motion, costs nothing. Dragging pauses the clip and lets go
 * where the reader stops; the clip then plays on if it was playing, still
 * muted, still looping. No state is kept in React: the position is written
 * straight to the DOM, so a playing clip never re-renders the page.
 */
export function ClipProgress({
  video,
  caption,
}: {
  video: RefObject<HTMLVideoElement | null>;
  /** Names the slider, so a page with five clips does not list five "Position in the clip". */
  caption: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);
  // Set while a pointer drags the thumb: which pointer, whether to play again
  // on release, and where the clip was, in case the browser takes the gesture
  // back for a scroll.
  const scrub = useRef<{ pointer: number; resume: boolean; from: number } | null>(null);

  useEffect(() => {
    const clip = video.current;
    if (!clip) return;

    let frame = 0;
    const paint = () => {
      if (!scrub.current) show(root.current, thumb.current, clip.currentTime, clip.duration);
    };
    const follow = () => {
      paint();
      frame = requestAnimationFrame(follow);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(follow);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      paint();
    };

    const still = ['loadedmetadata', 'durationchange', 'seeked', 'timeupdate'] as const;
    clip.addEventListener('playing', start);
    clip.addEventListener('pause', stop);
    for (const name of still) clip.addEventListener(name, paint);
    if (clip.paused) paint();
    else start();

    return () => {
      cancelAnimationFrame(frame);
      clip.removeEventListener('playing', start);
      clip.removeEventListener('pause', stop);
      for (const name of still) clip.removeEventListener(name, paint);
    };
  }, [video]);

  const seek = (time: number) => {
    const clip = video.current;
    if (!clip || !Number.isFinite(clip.duration)) return;
    const target = clamp(time, 0, clip.duration);
    clip.currentTime = target;
    show(root.current, thumb.current, target, clip.duration);
  };

  const seekToPointer = (clientX: number) => {
    const clip = video.current;
    const box = root.current?.getBoundingClientRect();
    if (!clip || !box || box.width === 0) return;
    seek(clamp((clientX - box.left) / box.width, 0, 1) * clip.duration);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const clip = video.current;
    // One pointer at a time: a second finger would take the drag over and
    // forget that the clip was playing.
    if (!clip || event.button !== 0 || !event.isPrimary || scrub.current) return;
    // Without this, the mouse down that follows moves the focus to the page
    // and the arrow keys stop reaching the thumb (Radix does the same).
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.dataset.scrubbing = '';
    // Focus the thumb the way the shadcn slider does, so the arrow keys carry
    // on from where the pointer left it. A pointer focus draws no ring:
    // `focusVisible` says so to the browser, and TypeScript's DOM types do not
    // list it yet.
    thumb.current?.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
    scrub.current = { pointer: event.pointerId, resume: !clip.paused, from: clip.currentTime };
    clip.pause();
    seekToPointer(event.clientX);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (scrub.current?.pointer === event.pointerId) seekToPointer(event.clientX);
  };

  const endScrub = (event: PointerEvent<HTMLDivElement>) => {
    const state = scrub.current;
    if (state?.pointer !== event.pointerId) return;
    scrub.current = null;
    delete event.currentTarget.dataset.scrubbing;
    // A cancelled pointer is a finger that went on to scroll the page: the
    // touch was not meant for the clip, so it goes back where it was.
    if (event.type === 'pointercancel') seek(state.from);
    const clip = video.current;
    if (!clip || !state.resume) return;
    // The reader may have scrolled the clip away while holding it. The page
    // plays a clip only while it is on screen (video.tsx), so it stays paused
    // until it comes back.
    const box = clip.getBoundingClientRect();
    if (box.bottom > 0 && box.top < window.innerHeight) void clip.play().catch(() => {});
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const clip = video.current;
    if (!clip || !Number.isFinite(clip.duration)) return;
    const now = clip.currentTime;
    const page = clip.duration * PAGE_FRACTION;
    const target = {
      ArrowRight: now + STEP_SECONDS,
      ArrowUp: now + STEP_SECONDS,
      ArrowLeft: now - STEP_SECONDS,
      ArrowDown: now - STEP_SECONDS,
      PageUp: now + page,
      PageDown: now - page,
      Home: 0,
      End: clip.duration,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    seek(target);
  };

  return (
    // The root only widens the pointer target; the thumb inside it is the
    // slider, with its keys.
    <div
      ref={root}
      className="liana-clip__progress"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endScrub}
      onPointerCancel={endScrub}
      onLostPointerCapture={endScrub}
    >
      <div className="liana-clip__track">
        <div className="liana-clip__range" />
      </div>
      <div
        ref={thumb}
        className="liana-clip__thumb"
        role="slider"
        tabIndex={0}
        aria-label={`Position in the clip: ${caption}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        aria-valuetext={describePosition(0, Number.NaN)}
        onKeyDown={onKeyDown}
      />
    </div>
  );
}
