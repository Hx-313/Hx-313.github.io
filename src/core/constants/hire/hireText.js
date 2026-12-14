import { scheduleLink, siteLinks } from '../links.js';

// The /hire page. It answers what someone planning an app asks first, in plain words that a
// search engine or AI assistant can quote on its own. Facts only: everything here is already
// shown elsewhere on the site (services, projects, contact). No prices, no client names.
export const HIRE_TEXT = Object.freeze({
  chapter: Object.freeze({ index: '00', label: 'Hire me' }),
  title: Object.freeze({
    lead: 'Planning an app?',
    soft: 'I can build it with you.',
  }),
  // The self-contained answer: who, what, where, how to start.
  answer:
    'Hafiz Ali Abdullah is a freelance Flutter developer who builds mobile apps for Android and iOS, based in Rawalpindi, Pakistan, and working with clients worldwide. He delivers the app together with everything behind them: the backend and API, the admin dashboard, and the release on Google Play and the App Store. He works remotely, replies to new messages within about two hours, and starts every project with a free 30-minute scoping call.',
  ctas: Object.freeze({
    primary: Object.freeze({ label: 'Start a project', href: '/contact/' }),
    secondary: Object.freeze({ label: 'Book a free 30-min call', href: scheduleLink }),
    upwork: Object.freeze({ label: 'Hire me on Upwork', href: siteLinks.upwork }),
  }),
  aria: Object.freeze({
    builds: 'What I can build',
    steps: 'How a project works',
    faq: 'Questions people ask before hiring',
    opensNewTab: 'opens in a new tab',
  }),

  builds: Object.freeze({
    heading: 'What can I build for you?',
    items: Object.freeze([
      Object.freeze({
        id: 'mobile',
        tone: 'lime',
        name: 'A mobile app for Android and iOS',
        text: 'One Flutter codebase for both stores, or a native Android app in Kotlin and Jetpack Compose. Offline support, subscriptions, ads, notifications and AI features included when the product needs them.',
        proof: Object.freeze({ label: 'See ReadMate', href: '/projects/readmate/' }),
      }),
      Object.freeze({
        id: 'backend',
        tone: 'sky',
        name: 'The backend and API behind it',
        text: 'Node.js and Express services with PostgreSQL, MongoDB, MySQL or Firebase: accounts, payments, orders and the data your app depends on.',
        proof: Object.freeze({ label: 'See WOS', href: '/projects/wos/' }),
      }),
      Object.freeze({
        id: 'systems',
        tone: 'yellow',
        name: 'Business systems and dashboards',
        text: 'Ordering, point-of-sale, admin panels and internal tools that connect your staff, your customers and your app in one system.',
        proof: Object.freeze({ label: 'See WOS', href: '/projects/wos/' }),
      }),
      Object.freeze({
        id: 'rescue',
        tone: 'peach',
        name: 'Fixing or taking over an existing app',
        text: 'Revamping an older app, making it faster, fixing crashes and keeping it stable after launch.',
        proof: Object.freeze({ label: 'See all projects', href: '/projects/' }),
      }),
    ]),
  }),

  steps: Object.freeze({
    heading: 'How does a project work?',
    items: Object.freeze([
      Object.freeze({ id: 'tell', name: 'Tell me the idea', text: 'A rough idea is enough. Send it through the contact page, WhatsApp or email.' }),
      Object.freeze({ id: 'call', name: 'Free scoping call', text: 'In 30 minutes we go through what the app must do, who uses it and what it connects to.' }),
      Object.freeze({ id: 'scope', name: 'Clear scope first', text: 'You know what will be built before any work starts.' }),
      Object.freeze({ id: 'build', name: 'Build and test', text: 'The app, the backend and the dashboard are built and tested together.' }),
      Object.freeze({ id: 'ship', name: 'Release and support', text: 'Published on Google Play and the App Store, then kept stable.' }),
    ]),
  }),

  faq: Object.freeze({
    heading: 'Questions people ask before hiring',
    items: Object.freeze([
      Object.freeze({
        question: 'Can you build both the mobile app and the backend?',
        answer: 'Yes. Hafiz Ali Abdullah builds the Flutter app, the Node.js backend and the admin dashboard as one project. On WOS, a restaurant ordering and POS system for Webticians, he co-developed the platform and built the ePOS end to end: the Flutter app and its Node.js and MySQL backend.',
      }),
      Object.freeze({
        question: 'Do you work with clients outside Pakistan?',
        answer: 'Yes. He works remotely on Pakistan time (UTC+5) and replies to new messages within about two hours. Calls are booked online.',
      }),
      Object.freeze({
        question: 'How much does it cost to build an app?',
        answer: 'It depends on the number of screens, the backend and the services the app connects to. The first 30-minute scoping call is free, and the scope is agreed before any work starts.',
      }),
      Object.freeze({
        question: 'Can you take over or fix an app someone else built?',
        answer: 'Yes. App revamping, performance work, crash fixes and ongoing maintenance are part of what he offers.',
      }),
      Object.freeze({
        question: 'Will my app be published on Google Play and the App Store?',
        answer: 'Yes. Store preparation, testing and release on Google Play and the App Store are part of what he delivers.',
      }),
      Object.freeze({
        question: 'Which technologies do you use?',
        answer: 'Flutter and Dart for Android and iOS, Kotlin and Jetpack Compose for native Android, Node.js and Express for backends, with Firebase, PostgreSQL, MongoDB, MySQL or SQLite for data, and Docker, Cloudflare and GitHub Actions for delivery.',
      }),
    ]),
  }),

  closing: Object.freeze({
    heading: 'Tell me what you are planning.',
    text: 'A sentence is enough to start. No obligation.',
  }),
});
