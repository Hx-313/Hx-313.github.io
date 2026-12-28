import { scheduleLink } from '../links.js';

// Calls to action shared by every /projects/<slug> page: the hero button, the band partway down and
// the closing panel. `request` is what the contact form opens with ("Asking about …"), so it must
// name a category from CONTACT_TEXT.projectCategories. The per-app line is `pitch` in appPages.js.
export const PROJECT_CTA_TEXT = Object.freeze({
  start: Object.freeze({ label: 'Start a project', href: '/contact/' }),
  call: Object.freeze({ label: 'Book a free 30-min call', href: scheduleLink, aria: 'opens in a new tab' }),
  hire: Object.freeze({ label: 'How hiring me works', href: '/hire/' }),
  reassurance: 'A rough idea is enough. I usually reply within about two hours.',

  app: Object.freeze({
    hero: 'Build an app like this',
    bandHeading: (name) => `Want an app like ${name}?`,
    heading: 'Building something like this?',
    text: 'I design and ship mobile products end to end, from the first screen to the store listing. Tell me what you have in mind.',
    request: (name) => Object.freeze({ category: 'Mobile app', service: `An app like ${name}` }),
  }),

  package: Object.freeze({
    hero: 'Have me set it up',
    bandHeading: 'Rather have it done for you?',
    bandText: 'I wrote this package, and I can add it to your app: set up, tested on real devices and ready for release.',
    heading: 'Need this wired into your app?',
    text: 'I ship the apps these packages came from. Bring the product and I will handle the monetisation, billing and notification plumbing.',
    request: (name) => Object.freeze({ category: 'Mobile app', service: `Adding ${name} to an app` }),
  }),

  system: Object.freeze({
    hero: 'Build a system like this',
    bandHeading: 'Need ordering, POS or a dashboard of your own?',
    bandText: 'Tell me how orders reach your team today. I can build the customer app, the counter screen and the dashboard that connect them.',
    request: Object.freeze({ category: 'Business tool', service: 'A system like WOS' }),
  }),

  // Where the closing panel sends people who are not ready to write yet.
  routes: Object.freeze({
    heading: 'What I can take on',
    items: Object.freeze({
      mobile: Object.freeze({
        name: 'A new app, start to store',
        text: 'Android and iOS together, with everything behind them, through to release.',
        href: '/hire/#build-mobile',
      }),
      rescue: Object.freeze({
        name: 'An app that needs rescuing',
        text: 'Crashes, slow screens or a build that stalled: I take over existing Flutter apps.',
        href: '/hire/#build-rescue',
      }),
      wos: Object.freeze({
        name: 'Ordering and POS systems',
        text: 'See the restaurant system running in 30+ restaurants.',
        href: '/projects/wos/',
      }),
      systems: Object.freeze({
        name: 'Business systems and dashboards',
        text: 'Ordering, point of sale and admin tools that keep your staff and customers in step.',
        href: '/hire/#build-systems',
      }),
    }),
  }),
});
