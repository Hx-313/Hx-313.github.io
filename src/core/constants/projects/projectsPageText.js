export const PROJECTS_PAGE_TEXT = Object.freeze({
  chapter: Object.freeze({ index: '02', label: 'All projects' }),
  headline: Object.freeze({
    lead: 'Shipped products,',
    soft: 'in people’s hands.',
  }),
  lead: 'Mobile products built for everyday life, from money and language to faith, care and work, plus the restaurant system and the open-source Flutter packages behind them. Designed, engineered and shipped with a focus on useful details.',
  filter: Object.freeze({
    aria: 'Filter projects by kind',
    all: 'All',
    app: 'Apps',
    package: 'Packages',
    system: 'Systems',
  }),
  featured: Object.freeze({
    label: 'Featured',
    scope: 'Scope',
  }),
  archive: Object.freeze({
    heading: 'More from the portfolio',
    description: 'Products, platforms and packages, each shaped around a real workflow.',
    countSuffix: 'projects',
    aria: 'Project archive',
    position: (n, total) => `${String(n).padStart(2, '0')} / ${String(total).padStart(2, '0')}`,
  }),
  // Copy and screenshot guard: deterrents only. The watermark sits over every project image;
  // copied text carries the source line.
  guard: Object.freeze({
    watermark: '© Hafiz Ali Abdullah · solithx.com',
    notice: 'Source: https://solithx.com/projects. © 2026 Hafiz Ali Abdullah. Screens and descriptions may not be reused without permission.',
  }),
  card: Object.freeze({
    role: 'Role',
    builtWith: 'Built with',
    platforms: 'Platforms',
    tools: 'Tools',
    details: 'Project details',
    view: 'View project',
    viewPackage: 'View package',
    pub: 'pub.dev',
    inDevelopment: 'In development',
  }),
  store: Object.freeze({
    googlePlay: 'Google Play',
    appStore: 'App Store',
    prefix: 'Get it on',
    aria: 'opens in a new tab',
  }),
  contact: Object.freeze({
    kickerLabel: 'Project inquiries',
    titleAccent: 'Let’s build it.',
    lead: 'Tell me what you are working on. We can talk through the product, its constraints, and the right way to ship it.',
  }),
  detail: Object.freeze({
    back: 'Back to projects',
    backHref: '/projects',
    chapterLabel: 'Project',
    platforms: 'Built on',
    cta: Object.freeze({ label: 'Start a project like this', href: '/contact' }),
    store: Object.freeze({ label: 'Get the app' }),
  }),
});
