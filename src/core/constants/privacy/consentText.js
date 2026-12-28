// Visitor-facing copy never names the analytics platform (owner, 2026-12-28).
export const CONSENT_TEXT = Object.freeze({
  notice: Object.freeze({
    aria: 'Analytics choice',
    text: 'May I use analytics to see how this site is used? This includes a recording of your visit, and only starts if you accept.',
    link: Object.freeze({ label: 'Privacy details', href: '/privacy/' }),
    accept: 'Accept',
    decline: 'Decline',
  }),
  controls: Object.freeze({
    status: Object.freeze({
      granted: 'Analytics are on, because you accepted them.',
      denied: 'Analytics are off, because you declined them.',
      optedOut: 'Analytics are off, because your browser asks sites not to track you.',
      unanswered: 'Analytics are off. You have not chosen yet.',
    }),
    turnOn: 'Analytics on',
    turnOff: 'Analytics off',
  }),
});
