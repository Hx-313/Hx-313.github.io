import { contactLinks, siteLinks } from '../links.js';

// Footer v2.1: brand block with a short pitch and CTA, three link columns plus Connect,
// then the lower bar (copyright, studio line, time zone, back to top).
export const FOOTER_TEXT = Object.freeze({
  aria: Object.freeze({
    footer: 'Site footer',
    home: 'ITHX: back to the overview',
    sitemap: 'Footer navigation',
    socials: 'Social profiles',
    backToTop: 'Back to top of page',
    opensNewTab: 'opens in a new tab',
  }),
  pitch: 'Flutter and mobile app developer. I build apps for Android and iOS, and the Node.js backends behind them, for products that have to hold together in real use.',
  cta: Object.freeze({ label: 'Start a project', href: '/contact/' }),
  columns: Object.freeze([
    Object.freeze({
      id: 'explore',
      heading: 'Explore',
      links: Object.freeze([
        Object.freeze({ label: 'Overview', href: '/' }),
        Object.freeze({ label: 'About', href: '/about/' }),
        Object.freeze({ label: 'Projects', href: '/projects/' }),
        Object.freeze({ label: 'Guides', href: '/guides/' }),
        Object.freeze({ label: 'Engineering lab', href: '/labs/two-tills/' }),
        Object.freeze({ label: 'Hire me', href: '/hire/' }),
        Object.freeze({ label: 'Contact', href: '/contact/' }),
      ]),
    }),
    Object.freeze({
      id: 'capabilities',
      heading: 'Capabilities',
      links: Object.freeze([
        Object.freeze({ label: 'Services', href: '/#services' }),
        Object.freeze({ label: 'Industries', href: '/#domains' }),
        Object.freeze({ label: 'Certifications', href: '/#certifications' }),
        Object.freeze({ label: 'How I Build', href: '/#tools' }),
      ]),
    }),
    Object.freeze({
      id: 'work',
      heading: 'Selected work',
      links: Object.freeze([
        Object.freeze({ label: 'WOS', href: '/projects/wos/' }),
        Object.freeze({ label: 'ReadMate', href: '/projects/readmate/' }),
        Object.freeze({ label: 'Habit Tracker', href: '/projects/habit-tracker/' }),
        Object.freeze({ label: 'Nextep VPN', href: '/projects/nextep-vpn/' }),
      ]),
    }),
  ]),
  connect: Object.freeze({
    heading: 'Connect',
    email: Object.freeze({ label: contactLinks.email.replace('mailto:', ''), href: contactLinks.email }),
  }),
  socials: Object.freeze([
    Object.freeze({ id: 'github', name: 'GitHub', handle: 'Hx-313', url: siteLinks.github }),
    Object.freeze({ id: 'linkedin', name: 'LinkedIn', handle: 'Hafiz Ali Abdullah', url: siteLinks.linkedin }),
    Object.freeze({ id: 'upwork', name: 'Upwork', handle: 'Hafiz Ali Abdullah', url: siteLinks.upwork }),
    Object.freeze({ id: 'instagram', name: 'Instagram', handle: '@ithx313', url: siteLinks.instagram }),
  ]),
  backToTop: 'Back to top',
  colophon: Object.freeze({
    copyright: '© 2026 Hafiz Ali Abdullah. All rights reserved.',
    privacy: Object.freeze({ label: 'Privacy', href: '/privacy/' }),
    studio: 'Solithx by ITHX, with ethics.',
    timezone: 'PKT / UTC+5 (Rawalpindi)',
  }),
});
