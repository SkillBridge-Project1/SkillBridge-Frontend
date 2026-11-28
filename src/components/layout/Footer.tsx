import { Link } from 'react-router-dom';
import { BrandLogo } from '@/components/shared/BrandLogo';
import { FOOTER_QUICK_LINKS, FOOTER_SUPPORT_LINKS } from '@/constants/navigation';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-4 md:col-span-6">
            <BrandLogo tone="light" showTagline />
            <p className="max-w-md text-sm leading-relaxed text-slate-400">
              A peer-to-peer skill-sharing and collaborative learning platform where students,
              freelancers, professionals, and hobbyists exchange knowledge without monetary
              barriers.
            </p>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
              Learn Together, Grow Together.
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Quick Links
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {FOOTER_QUICK_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-slate-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">Support</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {FOOTER_SUPPORT_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-slate-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:underline"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>&copy; {currentYear} SkillBridge. All rights reserved.</p>
          <p>Peer-to-Peer Knowledge Exchange &middot; No Paid Courses</p>
        </div>
      </div>
    </footer>
  );
}
