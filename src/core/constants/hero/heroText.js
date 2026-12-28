import { ABOUT_TEXT } from '../about/aboutText.js';
import { siteLinks } from '../links.js';

const statValue = (id) => ABOUT_TEXT.stats.find((stat) => stat.id === id).value;

// Every hero number points at the work that proves it, so no figure sits on the page unsourced
// (owner, 2026-12-23). `external` opens off-site receipts in a new tab.
const KPI_EVIDENCE = Object.freeze({
  apps: Object.freeze({ href: '/projects/' }),
  downloads: Object.freeze({ href: '/projects/' }),
  systems: Object.freeze({ href: '/projects/wos/' }),
  packages: Object.freeze({ href: siteLinks.github, external: true }),
});

// One line of the crew's conversation: who says it, the speaker's face, and the other one's face.
const line = (who, text, mood, listener) => Object.freeze({ who, text, mood, listener });

export const HERO_TEXT = Object.freeze({
  // Who is speaking, shown above the claim.
  intro: Object.freeze({
    lead: "Hi, I'm",
    name: ABOUT_TEXT.credit.name,
  }),

  kicker: 'Flutter Developer · Android & iOS Apps · Commerce Software',

  title: Object.freeze({
    prefix: 'I build mobile apps and commerce software that hold up under',
    highlight: 'real use.',
    combined: 'I build mobile apps and commerce software that hold up under real use.',
  }),

  // The counts sit in the linked KPI strip right below, so they are deliberately not repeated here:
  // a longer paragraph pushed the home LCP past its 2 s budget at 375 px.
  description:
    'I ship production Android and iOS apps in Flutter, plus the Node.js backends and dashboards behind them. The restaurant ordering and ePOS system I co-developed runs in 30+ restaurants across three countries.',

  actions: Object.freeze({
    seeWork: 'See My Work',
    letPlan: "Let's Work Together",
  }),

  // Dash, the primary mascot, opens the Welcome Center; Aero keeps him company.
  crew: Object.freeze({
    aria: 'Ask Dash and Aero: a quick guide to this portfolio',
    note: 'ask the crew',
    // Speech bubbles: a squabble, not a script. Turns are uneven on purpose (interruptions, one of them
    // speaking twice), short jabs clear faster than full sentences, and `mood` / `listener` set the
    // speaker's and the other one's face. Decorative (the same facts are real text in the hero), so quote
    // only numbers that exist elsewhere on the site.
    chat: Object.freeze([
      line('dash', `Psst. This is ${ABOUT_TEXT.credit.name}.`, 'pointing', 'idle'),
      line('aero', 'Hey! I wanted to say that.', 'analyzing', 'happy'),
      line('dash', 'Too slow.', 'happy', 'thinking'),
      line('aero', 'Fine. He builds mobile apps.', 'pointing', 'idle'),
      line('aero', 'And the backends behind them.', 'pointing', 'focused'),
      line('dash', `${statValue('apps')} apps shipped. I counted.`, 'focused', 'idle'),
      line('aero', 'Twice. Out loud. All night.', 'thinking', 'focused'),
      line('dash', `${statValue('downloads')} downloads. Big number.`, 'happy', 'idle'),
      line('aero', "You can't even download.", 'analyzing', 'idle'),
      line('dash', '…Rude.', 'focused', 'happy'),
      line('dash', 'He replies in about two hours.', 'pointing', 'idle'),
      line('aero', 'Dash takes two days.', 'happy', 'focused'),
      line('dash', "Tap me. I'll show you around.", 'pointing', 'idle'),
      line('aero', "Or scroll. We can't stop you.", 'happy', 'pointing'),
      line('dash', 'We could try.', 'executing', 'thinking'),
      line('aero', "We really couldn't.", 'thinking', 'idle'),
    ]),
  }),

  // Numbers that back the claim, right under the buttons. The first three are the About stats,
  // so the two places can never disagree; the fourth is the count of pub.dev packages. Each one
  // carries the link to its receipt from KPI_EVIDENCE above.
  kpis: Object.freeze(
    [
      ...ABOUT_TEXT.stats,
      Object.freeze({ id: 'packages', label: 'Open-source packages', value: '03' }),
    ].map((kpi) => Object.freeze({ ...kpi, ...KPI_EVIDENCE[kpi.id] })),
  ),

  // Profile rows under the headline: the one-second facts.
  facts: Object.freeze([
    Object.freeze({ label: 'Role', value: 'Flutter / Mobile Application Developer' }),
    Object.freeze({ label: 'Base', value: 'Rawalpindi, Pakistan' }),
    Object.freeze({ label: 'Local time', value: 'PKT / UTC+5' }),
    Object.freeze({ label: 'Availability', value: 'Client builds & agency sprints · remote' }),
  ]),

  apps: Object.freeze({
    note: "apps I've built and shipped →",
    aria: 'Shipped apps',
  }),

  aria: Object.freeze({
    facts: 'Profile at a glance',
    kpis: 'Key numbers',
    // Appended to a linked number so a screen reader says where the link goes.
    kpiEvidence: 'see the work behind this number',
  }),
});
