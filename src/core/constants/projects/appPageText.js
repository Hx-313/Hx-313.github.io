// Chrome copy for the app detail template (/projects/<slug> for records in src/data/appPages.js).
// Per-app content lives on the records; this file only names the sections and labels.
export const APP_PAGE_TEXT = Object.freeze({
  chapter: Object.freeze({ index: '02', label: 'Project' }),
  back: Object.freeze({ label: 'Back to projects', href: '/projects/' }),

  status: Object.freeze({
    shipped: 'Live',
    'in-development': 'In development',
  }),

  glance: Object.freeze({
    heading: 'At a glance',
    platforms: 'Platforms',
    languages: 'Languages',
    pricing: 'Pricing',
    status: 'Status',
    role: 'My role',
  }),

  sections: Object.freeze({
    overview: 'What it is',
    highlights: 'What you can do',
    audience: 'Who it’s for',
    trust: 'Why people can rely on it',
    spotlight: 'Meet the crew',
    screenshots: 'Screens',
    faq: 'Questions',
    related: 'More projects',
  }),

  screenshots: Object.freeze({
    aria: 'App screenshots',
    hint: 'Scroll sideways to see more screens.',
  }),

  related: Object.freeze({
    cta: 'View project',
  }),

  cta: Object.freeze({
    heading: 'Building something like this?',
    text: 'I design and ship mobile products end to end, from the first screen to the store listing. Tell me what you have in mind.',
    label: 'Start a project',
    href: '/contact/',
  }),

  store: Object.freeze({
    label: 'Get the app',
    aria: 'opens in a new tab',
  }),
});
