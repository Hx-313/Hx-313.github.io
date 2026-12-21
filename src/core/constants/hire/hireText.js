import { scheduleLink } from '../links.js';

// The /hire page. It answers what a founder or agency CTO asks first, in plain words that a
// search engine or AI assistant can quote on its own. Facts and transparent starting ranges only.
export const HIRE_TEXT = Object.freeze({
  chapter: Object.freeze({ index: '00', label: 'Hire me' }),
  title: Object.freeze({
    lead: 'Planning an app?',
    soft: 'I can build it with you.',
  }),
  // The self-contained answer: who, what, where, how to start.
  answer:
    'Hafiz Ali Abdullah is a freelance Flutter developer who builds production mobile apps for Android and iOS, based in Rawalpindi, Pakistan, and working with startups and software agencies worldwide. He delivers the app together with everything behind it: the Node.js backend and API, the admin dashboard, and the release on Google Play and the App Store — or joins teams for white-label sprint overflow and app rescues. He works remotely on Pakistan time (UTC+5), replies to new messages within about two hours, and starts every project with a free 30-minute scoping call.',
  ctas: Object.freeze({
    primary: Object.freeze({ label: 'Start a project', href: '/contact/' }),
    secondary: Object.freeze({ label: 'Book a free 30-min call', href: scheduleLink }),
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
        text: 'One Flutter codebase for both stores, or a native Android app in Kotlin and Jetpack Compose. Offline support, subscriptions, ads, notifications, and AI features included when the product needs them.',
        proof: Object.freeze({ label: 'See ReadMate', href: '/projects/readmate/' }),
      }),
      Object.freeze({
        id: 'backend',
        tone: 'sky',
        name: 'The backend and API behind it',
        text: 'Node.js and Express services with PostgreSQL, MongoDB, MySQL, or Firebase: accounts, payments, orders, and the data your app depends on.',
        proof: Object.freeze({ label: 'See WOS', href: '/projects/wos/' }),
      }),
      Object.freeze({
        id: 'systems',
        tone: 'yellow',
        name: 'Business systems and dashboards',
        text: 'Ordering, point-of-sale, admin panels, and internal tools that connect your staff, your customers, and your app in one system.',
        proof: Object.freeze({ label: 'See WOS', href: '/projects/wos/' }),
      }),
      Object.freeze({
        id: 'rescue',
        tone: 'peach',
        name: 'App rescues & white-label agency sprints',
        text: 'Taking over stuck Flutter codebases, fixing crashes and slow performance, or plugging into software agencies white-label when client deadlines stack up.',
        proof: Object.freeze({ label: 'See all projects', href: '/projects/' }),
      }),
    ]),
  }),

  steps: Object.freeze({
    heading: 'How does a project work?',
    items: Object.freeze([
      Object.freeze({
        id: 'tell',
        name: 'Tell me the idea',
        text: 'A rough idea, Figma link, or existing repo is enough. Send it through the contact page, WhatsApp, or email.',
      }),
      Object.freeze({
        id: 'call',
        name: 'Free scoping call',
        text: 'In 30 minutes we go through what the app must do, who uses it, and what it connects to.',
      }),
      Object.freeze({
        id: 'scope',
        name: 'Clear scope & milestones',
        text: 'You get a fixed scope, timeline, and milestone breakdown before any work starts.',
      }),
      Object.freeze({
        id: 'build',
        name: 'Weekly testable builds',
        text: 'The app, backend, and dashboard are built together with weekly test builds on your phone and full GitHub visibility.',
      }),
      Object.freeze({
        id: 'ship',
        name: 'Release and support',
        text: 'Published on Google Play and the App Store, handed over cleanly, and kept stable after launch.',
      }),
    ]),
  }),

  faq: Object.freeze({
    heading: 'Questions people ask before hiring',
    items: Object.freeze([
      Object.freeze({
        question: 'Can you build both the mobile app and the backend?',
        answer:
          'Yes. Hafiz Ali Abdullah builds the Flutter app, the Node.js backend, and the admin dashboard as one project. On WOS, a restaurant ordering and POS system for Webticians, he co-developed the platform and built the ePOS end to end: the Flutter app and its Node.js and MySQL backend.',
      }),
      Object.freeze({
        question: 'How much does it cost to build an app or book a sprint?',
        answer:
          'Focused bug-fix, performance, or feature sprints typically start from $800 to $1,500. Full production MVPs (Android, iOS, and backend) generally range from $3,000 to $8,000+ depending on screens and integrations, and white-label agency overflow is available on weekly or monthly retainers. The first 30-minute scoping call is free, and the exact scope is agreed before any work starts.',
      }),
      Object.freeze({
        question: 'How do payments, code ownership, and progress tracking work?',
        answer:
          'Fixed-scope builds are split into clear milestones, and agency sprints are billed weekly or monthly. You own 100% of the code and GitHub repository from day one, with direct commits and weekly testable builds delivered via TestFlight and Firebase App Distribution so you never wait weeks in the dark.',
      }),
      Object.freeze({
        question: 'Can you take over an existing app or work white-label for our agency?',
        answer:
          'Yes. Codebase rescues, crash and performance fixes, native platform-channel work, and white-label feature sprints for US, UK, and UAE agencies are a core part of his work—with clean commits, direct Slack or Linear updates, and zero hand-holding.',
      }),
      Object.freeze({
        question: 'Do you work with clients outside Pakistan?',
        answer:
          'Yes. He works remotely with clients across the US, UK, UAE, and Europe on Pakistan time (UTC+5), with daily overlap for UK and US Eastern mornings, and replies to new messages within about two hours.',
      }),
      Object.freeze({
        question: 'Will my app be published on Google Play and the App Store?',
        answer:
          'Yes. Store preparation, testing, signing, and release on Google Play and the App Store are included as part of delivery.',
      }),
      Object.freeze({
        question: 'Which technologies do you use?',
        answer:
          'Flutter and Dart for Android and iOS, Kotlin and Jetpack Compose for native Android, Node.js and Express for backends, with Firebase, PostgreSQL, MongoDB, MySQL, or SQLite for data, and Docker, Cloudflare, and GitHub Actions for delivery.',
      }),
    ]),
  }),

  closing: Object.freeze({
    heading: 'Tell me what you are planning.',
    text: 'A sentence is enough to start. No obligation.',
  }),
});
