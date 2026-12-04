import { notFound } from 'next/navigation';
import { renderDeviceComponents } from '@/lib/devices-markdown';
import { renderReleaseComponents } from '@/lib/releases-markdown';
import { site } from '@/lib/site';
import { source } from '@/lib/source';

/**
 * The Markdown twin of every page, at `/md/<path>.md`.
 *
 * This is what makes "Copy page" work, and it is the more valuable half of the
 * feature: an assistant handed `/md/learn/timelocks.md` reads the real source
 * instead of inferring structure from scraped HTML. `/llms.txt` is a directory;
 * this is the content.
 *
 * WHY THE EXTENSION IS IN THE SLUG
 * Fumadocs' own recipe routes `/docs/x.md` through a `next.config` rewrite,
 * which `output: 'export'` does not support. Putting `.md` on the last slug
 * segment instead makes Next emit a genuine `out/md/learn/timelocks.md`, a real
 * file, with a real extension, so every host serves it as `text/markdown`
 * without configuration and `trailingSlash` leaves it alone.
 */
export const dynamic = 'force-static';
export const revalidate = false;

type Params = { slug: string[] };

export async function generateStaticParams(): Promise<Params[]> {
  return source
    .getPages()
    .filter((page) => page.slugs.length > 0)
    .map((page) => {
      const slug = [...page.slugs];
      slug[slug.length - 1] = `${slug[slug.length - 1]}.md`;
      return { slug };
    });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<Params> },
): Promise<Response> {
  const { slug } = await params;

  const withoutExtension = [...slug];
  const last = withoutExtension[withoutExtension.length - 1];
  if (!last?.endsWith('.md')) notFound();
  withoutExtension[withoutExtension.length - 1] = last.slice(0, -'.md'.length);

  const page = source.getPage(withoutExtension);
  if (!page) notFound();

  // Requires `postprocess.includeProcessedMarkdown` in source.config.ts.
  // The processed text has the frontmatter stripped, so the page arrives with no
  // title and no context. A reader who pastes it into a conversation, or a model
  // that fetches it, gets both back here, and the canonical URL, so whatever
  // reads it can cite where it came from.
  const body = [
    `# ${page.data.title}`,
    '',
    ...(page.data.description ? [`> ${page.data.description}`, ''] : []),
    `Source: ${site.url}${page.url.endsWith('/') ? page.url : `${page.url}/`}`,
    '',
    // The device and release components stay as JSX in the processed text:
    // render them.
    await renderReleaseComponents(
      renderDeviceComponents((await page.data.getText('processed')).trimStart()),
    ),
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
}
