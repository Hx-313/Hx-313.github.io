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
    prompt: "Hi, I'm Dash. Aero and I can point you to the right part of this portfolio. Who's visiting?",
    options: Object.freeze([
      Object.freeze({ id: 'hiring', label: "I'm hiring" }),
      Object.freeze({ id: 'client', label: 'I have a project' }),
      Object.freeze({ id: 'exploring', label: 'Just exploring' }),
    ]),
  }),
  goal: Object.freeze({
    speaker: 'dash',
    prompts: Object.freeze({
      hiring: "Good to meet you. Here's the fastest route to the proof. What do you want to see?",
      client: 'Nice. Tell me where to take you and I will get you there.',
      exploring: 'Welcome aboard. Pick a stop and I will fly you over.',
    }),
    // Option order per visitor type; ids map to `routes` below.
    order: Object.freeze({
      hiring: Object.freeze(['credentials', 'mobile', 'backend', 'facts', 'project']),
      client: Object.freeze(['project', 'mobile', 'backend', 'facts', 'credentials']),
      exploring: Object.freeze(['mobile', 'backend', 'facts', 'credentials', 'project']),
    }),
    options: Object.freeze({
      mobile: 'See mobile apps',
      backend: 'See backend & systems',
      credentials: 'Check credentials',
      project: 'Start a project',
      facts: 'Who is Hafiz?',
    }),
  }),
  kind: Object.freeze({
    speaker: 'aero',
    prompt: 'What kind of project is it? I will fill that in on the contact form for you.',
  }),
  facts: Object.freeze({
    speaker: 'dash',
    prompt: 'The short version:',
    items: Object.freeze([
      'Mobile application developer: Flutter for Android and iOS, plus native Android in Java.',
      'Builds the Node.js services, APIs and dashboards behind the apps.',
      'Built OnlineOrder.pk / WOS, a restaurant ordering and POS system, for Webticians.',
      'Based in Rawalpindi, Pakistan (UTC+5). Works remotely with teams worldwide.',
      'Open to freelance projects and full-time roles.',
    ]),
  }),
  routes: Object.freeze({
    mobile: Object.freeze({ target: 'projects', note: 'Taking you to the selected work.' }),
    backend: Object.freeze({ target: 'services', note: 'Taking you to the services and systems.' }),
    credentials: Object.freeze({ target: 'certifications', note: 'Taking you to the certifications.' }),
    project: Object.freeze({ target: 'contact', note: 'Taking you to the contact form.' }),
  }),
});
