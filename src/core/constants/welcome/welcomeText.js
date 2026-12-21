// Welcome Center (Phase 5): scripted, mascot-guided questionnaire. No backend, no AI.
// Facts are limited to what the site already states; unproven stats stay out.
export const WELCOME_TEXT = Object.freeze({
  launcher: Object.freeze({
    label: 'Ask the crew',
    aria: 'Open the Welcome Center: a quick guide to this portfolio',
  }),
  dialog: Object.freeze({
    title: 'Welcome Center',
    closeIcon: '×',
    closeAria: 'Close the Welcome Center',
    back: 'Back',
    restart: 'Start over',
    progress: (step, total) => `Step ${step} of ${total}`,
    aeroLabel: 'Aero',
    dashLabel: 'Dash',
  }),
  // Dash is the primary mascot and leads the conversation; Aero fills in the contact form.
  who: Object.freeze({
    speaker: 'dash',
    prompt: "Hi, I'm Dash. Aero and I can get you straight to what you need. What brings you here?",
    options: Object.freeze([
      Object.freeze({ id: 'client', label: 'I need an app or system built' }),
      Object.freeze({ id: 'hiring', label: 'Agency / team sprint support' }),
      Object.freeze({ id: 'exploring', label: 'Just exploring' }),
    ]),
  }),
  goal: Object.freeze({
    speaker: 'dash',
    prompts: Object.freeze({
      hiring: "Good to meet you. Here's the fastest route to shipped work and systems. Where should we start?",
      client: 'Nice. Pick what you want to see first — or we can jump straight into scoping your project.',
      exploring: 'Welcome aboard. Pick a stop and I will fly you over.',
    }),
    // Option order per visitor type; ids map to `routes` below.
    order: Object.freeze({
      hiring: Object.freeze(['mobile', 'backend', 'project', 'facts', 'credentials']),
      client: Object.freeze(['project', 'mobile', 'backend', 'facts', 'credentials']),
      exploring: Object.freeze(['mobile', 'backend', 'facts', 'credentials', 'project']),
    }),
    options: Object.freeze({
      mobile: 'See shipped mobile apps',
      backend: 'See backends & connected systems',
      credentials: 'Check credentials',
      project: 'Scope a project or sprint',
      facts: 'Quick facts about Hafiz',
    }),
  }),
  kind: Object.freeze({
    speaker: 'aero',
    prompt: 'What are we building or fixing? Pick one and I will pre-fill the scoping form for you.',
  }),
  facts: Object.freeze({
    speaker: 'dash',
    prompt: 'The short version:',
    items: Object.freeze([
      'Mobile application developer: Flutter for Android and iOS, plus native Android (Kotlin & Java).',
      'Builds the Node.js services, APIs, and admin dashboards behind the apps.',
      'Co-developed OnlineOrder.pk / WOS for Webticians, building its Flutter ePOS and Node.js backend end to end.',
      'Based in Rawalpindi, Pakistan (UTC+5). Works remotely with startups and agencies worldwide, replying in about two hours.',
      'Available for client builds, app rescues, and white-label agency sprints — starting with a free 30-min call.',
    ]),
  }),
  routes: Object.freeze({
    mobile: Object.freeze({ target: 'projects', note: 'Taking you to the shipped work.' }),
    backend: Object.freeze({ target: 'services', note: 'Taking you to capabilities and systems.' }),
    credentials: Object.freeze({ target: 'certifications', note: 'Taking you to the certifications.' }),
    project: Object.freeze({ target: 'contact', note: 'Taking you to the project scoping form.' }),
  }),
});
