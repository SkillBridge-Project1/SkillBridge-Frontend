import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { FOOTER_QUICK_LINKS, FOOTER_SUPPORT_LINKS, type NavItem } from '@/constants/navigation';

function FooterLinks({ title, links }: { title: string; links: NavItem[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="text-sm font-medium text-ink-strong">{title}</h2>
      <ul className="mt-4 space-y-3 text-sm">
        {links.map((link) => (
          <li key={link.to}>
            <Link
              to={link.to}
              className="rounded-sm text-ink-soft transition-colors ease-out-soft hover:text-ink-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-ink-strong/8 bg-paper">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-6">
            <BrandLogo />
            <p className="mt-4 max-w-sm text-sm leading-6 text-ink-soft">
              Students, freelancers and hobbyists trading what they know for what they want to
              learn. No money involved.
            </p>
          </div>
          <div className="md:col-span-3">
            <FooterLinks title="Quick links" links={FOOTER_QUICK_LINKS} />
          </div>
          <div className="md:col-span-3">
            <FooterLinks title="Support" links={FOOTER_SUPPORT_LINKS} />
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-ink-strong/8 pt-6 text-xs text-ink-faint sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {currentYear} SkillBridge</p>
          <p>Learn together, grow together</p>
        </div>
      </div>
    </footer>
  );
}
