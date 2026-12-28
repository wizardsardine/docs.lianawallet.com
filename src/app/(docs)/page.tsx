import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
} from 'fumadocs-ui/layouts/notebook/page';
import { LifeBuoy } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Card, Cards } from '@/components/mdx/card';
import { contentLicence, product, site, softwareLicence } from '@/lib/site';

export const metadata: Metadata = {
  // The root page carries the site title verbatim rather than "%s · …".
  title: { absolute: site.title },
  description: site.description,
  alternates: { canonical: '/' },
};

/**
 * The seven sections, in reading order rather than alphabetical order.
 *
 * The same order as `content/meta.json`, which is what drives the navbar tabs.
 * Two lists, one order: if they diverge, the site contradicts itself. Kept in
 * sync by hand today; deriving this from the page tree is the better fix.
 */
const sections = [
  {
    href: '/get-started/',
    title: 'Get started',
    description:
      'Install Liana, verify what you downloaded, create your first wallet and receive bitcoin.',
  },
  {
    href: '/guides/',
    title: 'Guides',
    description:
      'Everyday tasks: sending, coin control, refreshing coins before a timelock expires, recovery.',
  },
  {
    href: '/devices/',
    title: 'Signing devices',
    description:
      'Set up your signing device with Liana, brand by brand: check its firmware, register the descriptor, verify an address and sign.',
  },
  {
    href: '/services/',
    title: 'Services',
    description:
      'Liana Connect, the backend Wizardsardine runs, and Liana Business for organizations.',
  },
  {
    href: '/learn/',
    title: 'Learn',
    description:
      'How Liana works underneath: spending paths, timelocks, descriptors, Miniscript, privacy.',
  },
  {
    href: '/developers/',
    title: 'Developers',
    description:
      'Build from source, reproduce a release, run lianad, and drive it over the JSON-RPC API.',
  },
  {
    href: '/changelog/',
    title: 'Changelog',
    description: 'What changed in each release, and what you need to do about it.',
  },
];

/** The "On this page" outline. The ids are the ones on the headings below. */
const toc = [
  { title: 'Browse by section', url: '#browse-by-section', depth: 2 },
  { title: 'More information', url: '#more-information', depth: 2 },
];

/**
 * The documentation home.
 *
 * It is built from the same parts as every other page: the same page container,
 * title, lead, prose body, cards and outline. A home page with its own type
 * scale, column and sidebar reads as a different site, and the reader has to
 * cross a seam to start reading.
 */
export default function DocsHomePage() {
  return (
    <DocsPage
      toc={toc}
      tabIndex={-1}
      tableOfContent={{ style: 'clerk' }}
      breadcrumb={{ enabled: false }}
      footer={{ enabled: false }}
    >
      <DocsTitle>Liana documentation</DocsTitle>
      <DocsDescription className="mb-0" data-lead="">
        Liana is a self-custodial Bitcoin wallet with timelocked recovery. Your primary spending
        path can always spend. Your recovery paths can spend only after a period of inactivity,
        and Bitcoin Script enforces that delay on-chain.
      </DocsDescription>

      <DocsBody>
        {/* For the reader who comes to recover bitcoin in a hurry, before the
            sections. The words and the button are the ones of the 404. */}
        <div className="not-prose">
          <Link href="/guides/recovery/" className="liana-btn liana-btn-secondary">
            <LifeBuoy aria-hidden className="size-4" />
            Recover a wallet
          </Link>
        </div>

        <h2 id="browse-by-section">Browse by section</h2>
        <Cards>
          {sections.map((section, index) => (
            <Card
              key={section.href}
              {...section}
              // The way in for a new reader, so the one card that stands out.
              className={index === 0 ? 'liana-card--accent' : undefined}
            />
          ))}
        </Cards>

        <h2 id="more-information">More information</h2>
        <p>
          Liana is developed by <a href={product.vendor.website}>{product.vendor.name}</a>. For
          more information, visit <a href={product.website}>{new URL(product.website).host}</a>.
          The source code is on <a href={product.repository}>GitHub</a>.
        </p>
        <p>
          Liana is free and open-source software, released under the{' '}
          <a href={softwareLicence.url}>{softwareLicence.name} licence</a>. The text, images and
          videos of this documentation are released under{' '}
          <a href={contentLicence.url}>{contentLicence.name}</a>, except the photos of signing
          devices, which belong to their manufacturers.
        </p>
      </DocsBody>
    </DocsPage>
  );
}
