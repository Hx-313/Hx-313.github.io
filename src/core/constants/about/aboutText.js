import { scheduleLink } from '../links.js';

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
    "I'm a mobile application developer specializing in Flutter for Android and iOS, alongside native Android (Kotlin & Java) and Node.js backends. I partner with startups and software agencies to ship production apps, APIs, and operational dashboards — or step in to stabilize and scale existing codebases.",
    // Commercial context, kept to two sentences and to this section only (owner, 2026-12-23):
    // it explains how I read operational problems, and it belongs nowhere else on the site.
    'Alongside engineering, I spent four years operating eight international e-commerce brands across the US, UK, Australia, and UAE, past $100K in revenue. Running real margins, conversion funnels, and day-to-day operations myself is why I design software around operational friction rather than feature checklists.',
  ]),

  featured: Object.freeze({
    product: 'OnlineOrder.pk / WOS',
    text: 'is a multi-branch restaurant ordering and POS platform I co-developed for Webticians, building the Flutter ePOS and its Node.js and MySQL backend end to end.',
    closing: 'Mobile, backend, and daily restaurant operations running as one system.',
    href: '/projects/wos/',
  }),

  credit: Object.freeze({
    name: 'Hafiz Ali Abdullah',
    title: 'Mobile Application Developer · Flutter (Android & iOS) · Node.js Backend',
  }),

  // See the capability profile online, or download it as a PDF.
  cv: Object.freeze({
    view: Object.freeze({ label: 'See Profile', aria: 'See my technical profile (opens in a new tab)' }),
    download: Object.freeze({ label: 'Download PDF', aria: 'Download my technical profile as a PDF' }),
  }),

  aria: Object.freeze({
    stats: 'Key numbers',
    cv: 'Technical profile',
  }),

  stats: Object.freeze([
    Object.freeze({ id: 'apps', label: 'Apps shipped', value: '15+' }),
    Object.freeze({ id: 'downloads', label: 'Downloads', value: '100k+' }),
    Object.freeze({ id: 'systems', label: 'Connected systems built', value: '03' }),
  ]),

  // /about/ only: the next step after reading who I am.
  pageCta: Object.freeze({
    heading: 'Planning an app or need sprint support?',
    text: 'Book a free 30-minute scoping call to walk through what needs to be built and how it connects. I usually reply within about two hours.',
    primary: Object.freeze({ label: 'Book a free 30-min call', href: scheduleLink }),
    secondary: Object.freeze({ label: 'How hiring me works', href: '/hire/' }),
  }),
});
