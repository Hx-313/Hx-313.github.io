export const SOLUTIONS_TEXT = Object.freeze({
  chapter: Object.freeze({ index: '04', label: 'Services in domains' }),

  headline: Object.freeze({
    lead: 'Bring the workflow.',
    soft: 'I’ll build the system around it.',
  }),

  intro:
    'Three kinds of work, each one backed by something already running: a commerce platform in daily use, operational tools behind shipped apps, and codebases taken over mid-flight.',

  aria: Object.freeze({
    list: 'Domains I build for',
  }),

  // Trimmed from six to three (owner, 2026-12-23): events, university and civic work was listed
  // without shipped projects behind it. Every row here points at work on the site.
  items: Object.freeze([
    Object.freeze({
      number: '01',
      title: 'Restaurant & commerce',
      description:
        'Ordering, terminals, admin, and customer experiences connected into one practical operating system.',
      tags: 'POS · Mobile · SaaS',
    }),
    Object.freeze({
      number: '02',
      title: 'Business operations',
      description:
        'Internal apps, dashboards, and workflow automation that make a growing operation easier to run.',
      tags: 'Dashboards · APIs · Workflows',
    }),
    Object.freeze({
      number: '03',
      title: 'Codebase rescue',
      description:
        'Taking over stalled or messy apps: untangling architecture, fixing crashes and billing, and getting the release out.',
      tags: 'Flutter · Native · Release',
    }),
  ]),
});
