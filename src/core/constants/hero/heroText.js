import { ABOUT_TEXT } from '../about/aboutText.js';

const statValue = (id) => ABOUT_TEXT.stats.find((stat) => stat.id === id).value;

export const HERO_TEXT = Object.freeze({
  // Who is speaking, shown above the claim.
  intro: Object.freeze({
    lead: "Hi, I'm",
    name: ABOUT_TEXT.credit.name,
  }),

  kicker: 'Flutter & Node.js Developer · Mobile Apps & Backend Systems',

  title: Object.freeze({
    prefix: 'I build mobile apps that',
    highlight: 'hold together.',
    combined: 'I build mobile apps that hold together.',
  }),

  description:
    'Flutter developer and Node.js backend engineer. I build production mobile apps for Android and iOS — plus the backend services, integrations, and dashboards when the product needs them.',

  actions: Object.freeze({
    seeWork: 'See My Work',
    letPlan: "Let's Work Together",
  }),

  // Dash, the primary mascot, opens the Welcome Center; Aero keeps him company.
  crew: Object.freeze({
    aria: 'Ask Dash and Aero: a quick guide to this portfolio',
    note: 'ask the crew',
    // Speech bubbles: Dash and Aero take turns, in this order. Decorative (the same facts are in the
    // hero as real text), so keep each line short and use only numbers that exist elsewhere on the site.
    chat: Object.freeze([
      Object.freeze({ who: 'dash', text: `Psst. This is ${ABOUT_TEXT.credit.name}.` }),
      Object.freeze({ who: 'aero', text: 'He builds the apps. We supervise.' }),
      Object.freeze({ who: 'dash', text: `${statValue('apps')} apps shipped. I counted twice.` }),
      Object.freeze({ who: 'aero', text: `${statValue('downloads')} downloads. I helped. A bit.` }),
      Object.freeze({ who: 'dash', text: 'He usually replies in about two hours.' }),
      Object.freeze({ who: 'aero', text: 'Faster than Dash answers me.' }),
      Object.freeze({ who: 'dash', text: "Tap me. I'll show you around." }),
      Object.freeze({ who: 'aero', text: "Or scroll. We can't stop you." }),
    ]),
  }),

  // Numbers that back the claim, right under the buttons. The first three are the About stats,
  // so the two places can never disagree; the fourth is the count of pub.dev packages.
  kpis: Object.freeze([
    ...ABOUT_TEXT.stats,
    Object.freeze({ id: 'packages', label: 'Open-source packages', value: '03' }),
  ]),

  // Profile rows under the headline: the one-second facts.
  facts: Object.freeze([
    Object.freeze({ label: 'Role', value: 'Flutter & Node.js Developer' }),
    Object.freeze({ label: 'Base', value: 'Rawalpindi, Pakistan' }),
    Object.freeze({ label: 'Local time', value: 'PKT / UTC+5' }),
    Object.freeze({ label: 'Availability', value: 'Freelance & full-time · remote' }),
  ]),

  apps: Object.freeze({
    note: "apps I've built and shipped →",
    aria: 'Shipped apps',
  }),

  aria: Object.freeze({
    facts: 'Profile at a glance',
    kpis: 'Key numbers',
  }),
});
