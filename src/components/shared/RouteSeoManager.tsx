import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { env } from '@/config/env';

interface RouteMetaRule {
  match: (pathname: string) => boolean;
  title: string;
  description: string;
  noIndex?: boolean;
}

const ROUTE_META_RULES: RouteMetaRule[] = [
  {
    match: (p) => p === '/',
    title: 'SkillBridge — Share Your Skills. Learn Something New.',
    description:
      'SkillBridge is a peer-to-peer skill-sharing and collaborative learning platform. Exchange knowledge through reciprocal matching, scheduled sessions, and community learning credits.',
  },
  {
    match: (p) => p === '/explore-skills',
    title: 'Explore Community Skills | SkillBridge',
    description:
      'Browse shared and needed peer skills across technical, creative, language, and professional categories on SkillBridge.',
  },
  {
    match: (p) => p.startsWith('/skills/'),
    title: 'Skill Curriculum & Details | SkillBridge',
    description:
      'Inspect skill syllabus, learning objectives, prerequisites, peer reviews, and request to learn on SkillBridge.',
  },
  {
    match: (p) => p === '/learning-videos',
    title: 'Public Learning Videos | SkillBridge',
    description:
      'Watch community-shared educational videos published by verified SkillBridge members.',
  },
  {
    match: (p) => p.startsWith('/learning-videos/'),
    title: 'Watch Learning Video | SkillBridge',
    description: 'Watch a community learning video and explore related peer skills on SkillBridge.',
  },
  {
    match: (p) => p.startsWith('/users/'),
    title: 'Member Profile & Reputation | SkillBridge',
    description:
      'View verified skills, teaching reputation, badges, and peer reviews for a SkillBridge community member.',
  },
  {
    match: (p) => p === '/how-it-works',
    title: 'How SkillBridge Works | SkillBridge',
    description:
      'Learn how reciprocal skill matching, virtual learning credits, live sessions, and mutual completion confirmations work.',
  },
  {
    match: (p) => p === '/about',
    title: 'About SkillBridge | SkillBridge',
    description:
      'Discover the mission behind SkillBridge: accessible, reciprocal peer-to-peer education without monetary barriers.',
  },
  {
    match: (p) => p === '/contact',
    title: 'Support & Contact | SkillBridge',
    description: 'Reach the SkillBridge support and trust team for help, feedback, or platform inquiries.',
  },
  {
    match: (p) => p === '/privacy-policy',
    title: 'Privacy Policy | SkillBridge',
    description: 'Read how SkillBridge protects member privacy, accounts, and learning records.',
  },
  {
    match: (p) => p === '/terms-and-conditions',
    title: 'Terms and Conditions | SkillBridge',
    description: 'Review SkillBridge community guidelines, credit usage policy, and platform terms.',
  },
  {
    match: (p) => p === '/login',
    title: 'Sign In | SkillBridge',
    description: 'Sign in to your SkillBridge member account.',
    noIndex: true,
  },
  {
    match: (p) => p === '/register',
    title: 'Create Account | SkillBridge',
    description: 'Create your free SkillBridge account to start sharing and learning skills.',
    noIndex: true,
  },
  {
    match: (p) => p.startsWith('/admin'),
    title: 'Admin Console | SkillBridge',
    description: 'SkillBridge internal platform administration and moderation workspace.',
    noIndex: true,
  },
  {
    match: (p) => p.startsWith('/dashboard'),
    title: 'Member Dashboard | SkillBridge',
    description: 'Manage skills, matches, messages, sessions, videos, credits, and notifications on SkillBridge.',
    noIndex: true,
  },
];

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function RouteSeoManager() {
  const { pathname } = useLocation();

  useEffect(() => {
    const matched = ROUTE_META_RULES.find((rule) => rule.match(pathname)) ?? {
      title: 'Page Not Found | SkillBridge',
      description: 'Peer-to-peer skill-sharing and collaborative learning platform.',
      noIndex: true,
    };

    const baseSiteUrl = env.SITE_URL.replace(/\/+$/, '');
    const canonicalUrl = `${baseSiteUrl}${pathname === '/' ? '/' : pathname}`;

    document.title = matched.title;
    upsertMeta('name', 'description', matched.description);
    upsertMeta('name', 'robots', matched.noIndex ? 'noindex, nofollow' : 'index, follow');
    upsertMeta('property', 'og:title', matched.title);
    upsertMeta('property', 'og:description', matched.description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertCanonical(canonicalUrl);
  }, [pathname]);

  return null;
}
