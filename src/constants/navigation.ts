export interface NavItem {
  label: string;
  to: string;
}

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Explore skills', to: '/explore-skills' },
  { label: 'Learning videos', to: '/learning-videos' },
  { label: 'How it works', to: '/how-it-works' },
  { label: 'About us', to: '/about' },
];

export const AUTHENTICATED_NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Explore skills', to: '/explore-skills' },
  { label: 'Learning videos', to: '/learning-videos' },
  { label: 'Dashboard', to: '/dashboard' },
];

export const FOOTER_QUICK_LINKS: NavItem[] = PRIMARY_NAV_ITEMS;

export const FOOTER_SUPPORT_LINKS: NavItem[] = [
  { label: 'Contact', to: '/contact' },
  { label: 'FAQ', to: '/#faq' },
  { label: 'Privacy policy', to: '/privacy-policy' },
  { label: 'Terms and conditions', to: '/terms-and-conditions' },
];
