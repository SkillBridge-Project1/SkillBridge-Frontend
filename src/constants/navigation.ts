export interface NavItem {
  label: string;
  to: string;
}

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Explore Skills', to: '/explore-skills' },
  { label: 'Learning Videos', to: '/learning-videos' },
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'About Us', to: '/about' },
];

export const FOOTER_QUICK_LINKS: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Explore Skills', to: '/explore-skills' },
  { label: 'Learning Videos', to: '/learning-videos' },
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'About Us', to: '/about' },
];

export const FOOTER_SUPPORT_LINKS: NavItem[] = [
  { label: 'Contact', to: '/contact' },
  { label: 'FAQ', to: '/#faq' },
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms & Conditions', to: '/terms-and-conditions' },
];
