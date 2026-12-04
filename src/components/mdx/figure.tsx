import type { ImgHTMLAttributes, ReactNode } from 'react';
import { ZoomableImage } from '@/components/mdx/zoomable-image';

/**
 * `<Figure>`: an image with a caption, sized so it never shifts the layout.
 *
 * `width` and `height` are required, not optional. DESIGN.md asks for a
 * declared `aspect-ratio` so the space is reserved before the file arrives; the
 * site still uses the old `padding-bottom: 56.25%` hack and we are not carrying
 * that forward. Making the two props mandatory is what turns "no cumulative
 * layout shift" from a guideline into something the type checker enforces.
 *
 * Screenshots of the Liana app should be taken in the dark theme: a light
 * screenshot on a black page is a glaring rectangle, and the frame this adds
 * only softens it.
 *
 * The frame always carries a line of text under the image. `caption` when the
 * page gives one, the `alt` text otherwise, so a reader who can see the image
 * is told what to look at in it. In that second case the visible line is hidden
 * from assistive technology, which already gets the same words from `alt`.
 */
export function Figure({
  src,
  alt,
  width,
  height,
  caption,
  priority = false,
}: {
  src: string;
  /** Descriptive, or `""` if the image carries no information of its own. */
  alt: string;
  width: number;
  height: number;
  caption?: ReactNode;
  /** Set on the one image above the fold, if any. */
  priority?: boolean;
}) {
  const loading: ImgHTMLAttributes<HTMLImageElement>['loading'] = priority ? 'eager' : 'lazy';

  return (
    <figure className="liana-figure">
      {/* A plain <img>, not next/image: `output: 'export'` has no image server,
          so `images.unoptimized` is on and next/image would add a wrapper around
          this same tag for nothing. Width and height are required props here,
          which is what that rule is actually protecting against. */}
      <ZoomableImage
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={loading}
        decoding={priority ? 'sync' : 'async'}
        data-portrait={height > width ? '' : undefined}
        style={{ aspectRatio: `${width} / ${height}`, height: 'auto', maxWidth: '100%' }}
      />
      {caption ? (
        <figcaption>{caption}</figcaption>
      ) : alt ? (
        <figcaption aria-hidden="true">{alt}</figcaption>
      ) : null}
    </figure>
  );
}
