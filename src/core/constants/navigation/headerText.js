import { contactLinks } from '../links.js';

export const HEADER_TEXT = Object.freeze({
  aria: Object.freeze({
    header: 'Site header',
    brand: 'HX313 — back to the overview',
    mainNav: 'Primary',
    email: 'Email address',
    openMenu: 'Open menu',
    closeMenu: 'Close menu',
    menuPanel: 'Site menu',
    menuNav: 'Site menu navigation',
  }),
  brand: Object.freeze({
    badge: 'hx',
    wordmark: 'HX313',
  }),
  themeToggle: Object.freeze({
    aria: 'Color theme',
    options: Object.freeze([
      Object.freeze({ value: 'system', label: 'System' }),
      Object.freeze({ value: 'light', label: 'Light' }),
      Object.freeze({ value: 'dark', label: 'Dark' }),
    ]),
  }),
  menu: Object.freeze({
    open: 'Menu',
    close: 'Close',
  }),
  email: Object.freeze({
    address: 'aliabdullahva313@gmail.com',
    mailto: contactLinks.email,
  }),
  cta: Object.freeze({
    label: 'Start a project',
    href: '/contact',
  }),
  /**
   * One pill per item. `href` is the route; `section` is the home-page id the
   * scroll-spy watches, `routes` the pathname prefixes that mark it active.
   */
  navItems: Object.freeze([
    Object.freeze({ id: 'top', label: 'Overview', href: '/', section: 'top', routes: Object.freeze([]) }),
    Object.freeze({ id: 'about', label: 'About', href: '/about', section: 'about', routes: Object.freeze(['/about']) }),
    Object.freeze({ id: 'projects', label: 'Projects', href: '/projects', section: 'projects', routes: Object.freeze(['/projects']) }),
    Object.freeze({ id: 'capabilities', label: 'Capabilities', href: '/#services', section: 'services', routes: Object.freeze([]) }),
    Object.freeze({ id: 'contact', label: 'Contact', href: '/contact', section: 'contact', routes: Object.freeze(['/contact']) }),
  ]),
});
