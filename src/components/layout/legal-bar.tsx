import { DiscordIcon, GitHubIcon, TelegramIcon } from '@/components/social-icons';
import { contentLicence, product } from '@/lib/site';

/**
 * The legal bar (DESIGN.md).
 *
 * lianawallet.com ends on a solid green 75 px band with a green rectangle
 * bleeding over it. That is unmanageable in a three-column documentation layout,
 * so the design system keeps only the site's `.footer__legalbar`: 12 px, subtle,
 * one hairline above it.
 *
 * Every URL here was checked against lianawallet.com's sitemap. Nothing is
 * guessed: a footer link that 404s is worse than a missing one, so legal pages
 * are absent until their exact slugs are confirmed.
 *
 * The community links open the bar. They used to sit in the header, where three
 * icons cost the section tabs their room between 1024 and 1279 px; here they
 * stay on screen at every width, in the desktop sidebar and in the drawer.
 */
const community = [
  { label: 'Telegram', href: product.telegram, Icon: TelegramIcon },
  { label: 'Discord', href: product.discord, Icon: DiscordIcon },
  { label: 'GitHub', href: product.repository, Icon: GitHubIcon },
];

const links = [
  { label: product.name, href: product.website },
  { label: 'Security', href: `${product.website}/security/` },
  { label: product.vendor.name, href: product.vendor.website },
];

export function LegalBar({ className }: { className?: string }) {
  return (
    <footer className={`liana-legalbar ${className ?? ''}`}>
      <nav aria-label="Community" className="liana-community">
        {community.map(({ label, href, Icon }) => (
          <a key={href} href={href} aria-label={label} title={label}>
            <Icon width={16} height={16} />
          </a>
        ))}
      </nav>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
        <span>
          Documentation for {product.name}, by {product.vendor.name}. Text and images under{' '}
          <a href={contentLicence.url} rel="license">
            {contentLicence.name}
          </a>
          .
        </span>
        <nav aria-label="Footer" className="flex flex-wrap items-center gap-x-5 gap-y-1">
          {links.map((link) => (
            <a key={link.href} href={link.href}>
              {link.label}
            </a>
          ))}
        </nav>
        {/* No link: the repository of the documentation is private. */}
        <span className="font-mono">
          <span className="sr-only">Commit </span>
          {process.env.SHORT_COMMIT}
        </span>
      </div>
    </footer>
  );
}
