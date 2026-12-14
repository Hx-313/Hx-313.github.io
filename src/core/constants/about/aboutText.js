export const ABOUT_TEXT = Object.freeze({
  chapter: Object.freeze({ index: '01', label: 'About me' }),

  headline: Object.freeze({
    lead: 'Mobile first, systems included,',
    soft: 'built to last.',
    combined: 'Mobile first, systems included, built to last.',
  }),

  // The pill sentence. Parts render in order; a `tone` turns the part into a pastel pill, and
  // `after` is the punctuation that stays glued to that pill.
  spans: Object.freeze([
    Object.freeze({ text: 'My work spans ' }),
    Object.freeze({ text: 'customer-facing apps', tone: 'sky', after: ',' }),
    Object.freeze({ text: ' ' }),
    Object.freeze({ text: 'internal workflows', tone: 'yellow', after: ',' }),
    Object.freeze({ text: ' ' }),
    Object.freeze({ text: 'dashboards', tone: 'pink', after: ', and' }),
    Object.freeze({ text: ' ' }),
    Object.freeze({ text: 'connected systems', tone: 'lime', after: ' —' }),
    Object.freeze({ text: ' always shaped around the way people actually use them.' }),
  ]),

  paragraphs: Object.freeze([
    "I'm a mobile application developer specializing in Flutter, with Android native (Java) and iOS development via Flutter. I build mobile applications and connect them to the Node.js services, APIs, and operational tools they need to work in production.",
  ]),

  featured: Object.freeze({
    product: 'OnlineOrder.pk / WOS',
    text: 'is a restaurant ordering and POS system I co-developed for Webticians, building its ePOS end to end.',
    closing: 'The work connected mobile, backend, and operations.',
    href: '/projects/wos/',
  }),

  credit: Object.freeze({
    name: 'Hafiz Ali Abdullah',
    title: 'Mobile Application Developer · Flutter (Android & iOS) · Node.js Backend',
  }),

  // See the CV online, or download it as a PDF.
  cv: Object.freeze({
    view: Object.freeze({ label: 'See CV', aria: 'See my CV (opens in a new tab)' }),
    download: Object.freeze({ label: 'Download CV', aria: 'Download my CV as a PDF' }),
  }),

  aria: Object.freeze({
    stats: 'Key numbers',
    cv: 'CV',
  }),

  stats: Object.freeze([
    Object.freeze({ id: 'apps', label: 'Apps shipped', value: '15+' }),
    Object.freeze({ id: 'downloads', label: 'Downloads', value: '100k+' }),
    Object.freeze({ id: 'systems', label: 'Connected systems built', value: '03' }),
  ]),

  // /about/ only: the next step after reading who I am.
  pageCta: Object.freeze({
    heading: 'Planning an app or a system?',
    text: 'Tell me what it has to do. I usually reply within about two hours, and the first 30-minute scoping call is free.',
    primary: Object.freeze({ label: 'Start a project', href: '/contact/' }),
    secondary: Object.freeze({ label: 'How hiring me works', href: '/hire/' }),
  }),
});
