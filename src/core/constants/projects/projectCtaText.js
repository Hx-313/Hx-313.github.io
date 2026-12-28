import { scheduleLink } from '../links.js';

// Calls to action shared by every /projects/<slug> page: the hero button, the band partway down and
// the closing panel. `request` is what the contact form opens with ("Asking about …"), so it must
// name a category from CONTACT_TEXT.projectCategories. Tone: open with something the reader feels, back it
// with a fact from the project, then invite a conversation. Per-app lines are `hook` and `pitch` in appPages.js.
export const PROJECT_CTA_TEXT = Object.freeze({
  start: Object.freeze({ label: 'Tell me about your idea', href: '/contact/' }),
  call: Object.freeze({ label: 'Talk it through on a free call', href: scheduleLink, aria: 'opens in a new tab' }),
  hire: Object.freeze({ label: 'See how we would work', href: '/hire/' }),
  reassurance: 'It is only a conversation, with no commitment. I usually reply within about two hours.',

  app: Object.freeze({
    hero: 'I have an idea like this',
    heading: 'How long has your idea been waiting?',
    text: 'You don’t need a plan or the right words yet. Tell me what keeps bringing you back to it. I have taken apps from first screen to store listing, and I will tell you honestly what yours would take.',
    request: (name) => Object.freeze({ category: 'Mobile app', service: `An app like ${name}` }),
  }),

  package: Object.freeze({
    hero: 'Stuck? I can help',
    start: 'Tell me where you are stuck',
    bandHeading: 'Lost another evening to setup?',
    bandText: 'I wrote this package, so you can ask the person who knows it best. Tell me what is going wrong, and I can set it up in your app.',
    heading: 'Miss working on the part you love?',
    text: 'Ads, billing and notifications can swallow the time you meant for your product. I ship the apps these packages came from, so you can hand that part to me.',
    request: (name) => Object.freeze({ category: 'Mobile app', service: `Adding ${name} to an app` }),
  }),

  system: Object.freeze({
    hero: 'I want this for my business',
    start: 'Tell me about your business',
    bandHeading: 'Does it hurt to give away part of every order?',
    bandText: 'WOS runs in 30+ restaurants across three countries, taking direct orders at 0% commission. Tell me how orders reach you today, and we can plan a better way.',
    request: Object.freeze({ category: 'Business tool', service: 'A system like WOS' }),
  }),

  // Where the closing panel sends people who are not ready to write yet.
  routes: Object.freeze({
    heading: 'Where are you right now?',
    items: Object.freeze({
      mobile: Object.freeze({
        name: 'I have an idea and no app yet',
        text: 'Android and iOS together, with everything behind them, through to release.',
        href: '/hire/#build-mobile',
      }),
      rescue: Object.freeze({
        name: 'My app is letting people down',
        text: 'Crashes, slow screens or a build that stalled: I take over existing Flutter apps.',
        href: '/hire/#build-rescue',
      }),
      wos: Object.freeze({
        name: 'I am tired of paying commission',
        text: 'See the restaurant system running in 30+ restaurants.',
        href: '/projects/wos/',
      }),
      systems: Object.freeze({
        name: 'My team is drowning in paper and chat',
        text: 'Ordering, point of sale and admin tools that keep your staff and customers in step.',
        href: '/hire/#build-systems',
      }),
    }),
  }),
});
