export const UI_TEXT = Object.freeze({
  skipLink: 'Skip to content',
  brandLogo: Object.freeze({
    alt: 'ITHX: act ethically',
  }),
  // Phone-only quick contact actions that follow the visitor down the page.
  phoneCta: Object.freeze({
    aria: 'Quick contact',
    start: 'Start a project',
    whatsappAria: 'Chat on WhatsApp (opens in a new tab)',
  }),
  // Phones: long sections open short, and these buttons show the rest.
  phoneFold: Object.freeze({
    less: 'Show less',
    about: 'Read more about me',
    projects: (count) => `Show ${count} more projects`,
    packages: (count) => `Show ${count} more packages`,
    services: (count) => `Show ${count} more services`,
    tools: (count) => `Show all ${count} tools`,
    failures: (count) => `Show ${count} more failures`,
    threats: (count) => `Show ${count} more, with what is still open`,
    routes: (count) => `Show ${count} more ways to reach me`,
  }),
  copyEmail: Object.freeze({
    copy: 'Copy',
    copied: 'Copied ✓',
    copyAria: 'Copy email address',
    copiedAria: 'Email copied to clipboard',
  }),
});
