// Chrome copy for the developer guides: the /guides hub and every /guides/<slug> page.
// Per-guide content (titles, steps, code, tables, FAQ) lives on the records in src/data/guides.js.
export const GUIDES_TEXT = Object.freeze({
  chapter: Object.freeze({ index: '03', label: 'Guides' }),
  author: Object.freeze({ name: 'Hafiz Ali Abdullah', href: '/about/' }),

  seo: Object.freeze({
    hubTitle: 'Flutter guides: AdMob, in-app purchases and local notifications',
    hubDescription:
      'Step-by-step Flutter guides and honest comparisons for AdMob ads, subscriptions and local notifications, written by the author of three MIT packages on pub.dev.',
    crumbHome: 'Home',
    crumbGuides: 'Guides',
    listName: 'Flutter guides by Hafiz Ali Abdullah',
  }),

  hub: Object.freeze({
    title: Object.freeze({ lead: 'Flutter guides', soft: 'from the packages I maintain.' }),
    intro:
      'How-to guides and side-by-side comparisons for the three Flutter packages I publish on pub.dev. Every snippet uses only APIs from the package README or example, and each page says which version it was written against.',
    groupLabel: 'Guides for',
    packageLink: 'Package page',
    packageLinkAria: (name) => `${name} package page`,
    readGuide: 'Read',
  }),

  kinds: Object.freeze({
    guide: 'How-to',
    comparison: 'Comparison',
  }),

  meta: Object.freeze({
    label: 'About this page',
    author: 'Written by',
    updated: 'Last updated',
    writtenFor: 'Written against',
    official: 'Compared with',
    latest: (version) => `pub.dev now has ${version}; check the changelog for changes since.`,
  }),

  back: Object.freeze({ label: 'All guides', href: '/guides/' }),

  toc: Object.freeze({ heading: 'On this page' }),

  answer: Object.freeze({ label: 'Short answer' }),

  disclosure: Object.freeze({ label: 'Disclosure' }),

  code: Object.freeze({
    copy: 'Copy',
    copied: 'Copied ✓',
    copyAria: (label) => `Copy the ${label} snippet`,
    copiedAria: 'Snippet copied to clipboard',
    regionAria: (label) => `${label} code`,
    source: 'Source',
    external: 'opens in a new tab',
  }),

  comparison: Object.freeze({
    tableHeading: 'Side by side',
    tableCaption: (official, pkg) => `${official} compared with ${pkg}`,
    aspect: 'Aspect',
    chooseHeading: 'Which one should you use?',
    chooseOfficial: (name) => `Choose ${name} when`,
    choosePackage: (name) => `Choose ${name} when`,
  }),

  sections: Object.freeze({
    faq: 'Questions',
    sources: 'Sources',
    related: 'Keep going',
  }),

  related: Object.freeze({
    label: 'Guides',
    package: 'Package page',
    guide: 'How-to guide',
    comparison: 'Comparison',
    hub: 'All guides',
    hubText: 'Every how-to and comparison for the three packages.',
  }),

  cta: Object.freeze({
    heading: 'Need this wired into your app?',
    text: 'I build Flutter apps for clients and maintain these packages. If you would rather hand over the ads, billing or notification work, tell me about the app.',
    label: 'Hire me',
    href: '/hire/',
  }),
});
