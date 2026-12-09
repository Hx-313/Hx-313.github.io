// Chrome copy for the open-source package pages (/projects/<pub-name>) and the package cards.
// Per-package content (summaries, features, FAQ) lives on the records in src/data/packages.js.
export const PACKAGES_TEXT = Object.freeze({
  chapter: Object.freeze({ index: '02', label: 'Open source' }),
  kind: 'Flutter package',
  back: Object.freeze({ label: 'Back to projects', href: '/projects/' }),

  install: Object.freeze({
    label: 'Install',
    command: (pubName) => `flutter pub add ${pubName}`,
    copy: 'Copy',
    copied: 'Copied ✓',
    copyAria: 'Copy the install command',
    copiedAria: 'Install command copied to clipboard',
  }),

  links: Object.freeze({
    pub: 'View on pub.dev',
    repo: 'Source on GitHub',
    issues: 'Report an issue',
    external: 'opens in a new tab',
  }),

  stats: Object.freeze({
    heading: 'Live from pub.dev',
    version: 'Latest version',
    points: 'Pub points',
    likes: 'Likes',
    downloads: 'Downloads · 30 days',
    published: 'Published',
    note: 'Numbers come from the pub.dev API at build time, not from this page.',
    fetched: 'Fetched',
  }),

  facts: Object.freeze({
    license: 'License',
    requires: 'Requires',
    platforms: 'Runs on',
  }),

  sections: Object.freeze({
    problem: 'Why it exists',
    features: 'What it does',
    quickStart: 'Quick start',
    guides: 'Step-by-step guides',
    useCases: 'Where it fits',
    platforms: 'Platform support',
    faq: 'Questions',
    related: 'More open source',
  }),

  platformsTable: Object.freeze({
    caption: 'Platform support by target',
    platform: 'Platform',
    support: 'Support',
    notes: 'Notes',
  }),

  quickStart: Object.freeze({
    stepLabel: 'Step',
  }),

  related: Object.freeze({
    cta: 'View package',
  }),

  guides: Object.freeze({
    guide: 'How-to',
    comparison: 'Comparison',
    cta: 'Read the guide',
  }),

  cta: Object.freeze({
    heading: 'Need this wired into your app?',
    text: 'I ship the apps these packages came from. Bring the product and I will handle the monetisation, billing and notification plumbing.',
    label: 'Start a project',
    href: '/contact/',
  }),
});
