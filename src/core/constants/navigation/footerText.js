import { siteLinks } from '../links.js';

export const FOOTER_TEXT = Object.freeze({
  aria: Object.freeze({
    footer: 'Site footer',
    sitemap: 'Site navigation',
    socials: 'Social profiles',
    backToTop: 'Back to top of page',
    opensNewTab: 'opens in a new tab',
  }),
  wordmark: 'HX313',
  backToTop: 'Back to top',
  navigation: Object.freeze([
    Object.freeze({ label: 'Overview', href: '/' }),
    Object.freeze({ label: 'About', href: '/about' }),
    Object.freeze({ label: 'Projects', href: '/projects' }),
    Object.freeze({ label: 'Services', href: '/#services' }),
    Object.freeze({ label: 'Industries', href: '/#domains' }),
    Object.freeze({ label: 'Certifications', href: '/#certifications' }),
    Object.freeze({ label: 'How I Build', href: '/#tools' }),
    Object.freeze({ label: 'Contact', href: '/contact' }),
  ]),
  socials: Object.freeze([
    Object.freeze({ id: 'github', name: 'GitHub', handle: 'Hx-313', url: siteLinks.github }),
    Object.freeze({ id: 'linkedin', name: 'LinkedIn', handle: 'Hafiz Ali Abdullah', url: siteLinks.linkedin }),
    Object.freeze({ id: 'instagram', name: 'Instagram', handle: '@ithx313', url: siteLinks.instagram }),
  ]),
  colophon: Object.freeze({
    author: 'Hafiz Ali Abdullah',
    title: 'Flutter & Node.js Developer',
    studio: 'Solithx by ITHX — with ethics.',
    timezone: 'PKT / UTC+5 (Rawalpindi)',
    copyright: '© 2026 Hafiz Ali Abdullah. All rights reserved.',
  }),
});
