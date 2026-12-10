import { contactLinks, scheduleLink, siteLinks } from '../links.js';

export const CONTACT_TEXT = Object.freeze({
  aria: Object.freeze({
    section: 'Contact',
    routes: 'Direct routes',
    opensNewTab: 'opens in a new tab',
  }),
  kicker: Object.freeze({
    index: '07',
    label: 'Start here',
  }),
  title: Object.freeze({
    prefix: 'Have a project in mind? ',
    accent: 'Let’s scope it.',
  }),
  lead: 'A rough idea is enough. Tell me what you know, and I’ll help you work out a clear next step — no obligation.',
  form: Object.freeze({
    title: 'Start with the essentials',
    subtitle: 'Your email is all I need to reply.',
    serviceLabel: 'Asking about',
    serviceRemove: 'Remove',
    categoryLabel: 'What are you hoping to make?',
    categoryHelp: 'Pick one if you know. You can skip this for now.',
    optionalBadge: 'optional',
    requiredBadge: 'required',
    nameLabel: 'Your name',
    namePlaceholder: 'e.g. Alex',
    emailLabel: 'Your email address',
    emailPlaceholder: 'you@example.com',
    messageLabel: 'Anything else I should know?',
    messagePlaceholder: 'A rough idea, a question, or a link…',
    messageHelp: 'A sentence is enough. You can leave this blank.',
    submitIdle: 'Open email draft',
    footerNote: 'Your email app opens a draft for you to review. Nothing is sent until you press Send.',
    // Used when the form can send directly (an access key is set in links.js).
    submitSend: 'Send message',
    submitSending: 'Sending…',
    sendNote: 'Goes straight to my inbox. I usually reply within about two hours.',
    sent: 'Message sent. Thank you.',
    sentNext: 'I usually reply within about two hours, at the email address you gave.',
    failed: 'That didn’t send, but your message is still here.',
    failedAction: 'Open an email draft instead',
    honeypotLabel: 'Leave this field empty',
    draftReady: 'Your draft should open in your email app. Review it and press Send when you’re ready.',
    draftFallback: 'If it doesn’t open,',
    emailMeDirectly: 'email me directly.',
    validation: Object.freeze({
      emailRequired: 'Add an email address so I can reply.',
      emailInvalid: 'That email looks incomplete. Check it and try again.',
    }),
  }),
  // Client reviews above the form (shown only when src/data/reviews.js has real entries).
  reviews: Object.freeze({
    title: 'What clients say',
    sourcePrefix: 'via',
    ratingAria: (rating) => `Rated ${rating} out of 5`,
  }),
  routesIntro: Object.freeze({
    eyebrow: 'Prefer a direct route?',
    description: 'Skip the form and choose one of these.',
  }),
  telemetryLabels: Object.freeze({
    latency: 'Typical reply',
    timezone: 'Local time',
  }),
  projectCategories: Object.freeze([
    'Mobile app',
    'Website or store',
    'Business tool',
    'Connect existing tools',
    'Automate a task',
    'Not sure yet',
  ]),
  telemetry: Object.freeze({
    timezone: 'PKT / UTC+5 (Rawalpindi)',
    responseTime: '< 2 hours',
    status: 'Available for project conversations & selected roles',
  }),
  channels: Object.freeze({
    meeting: Object.freeze({
      title: 'Schedule Discovery Call',
      duration: '30 mins',
      badge: 'Fast track · 30 min',
      link: scheduleLink,
      description: 'A direct technical discovery session: project scoping, architecture review, and contract alignment.',
    }),
    whatsapp: Object.freeze({
      title: 'WhatsApp',
      link: contactLinks.whatsapp,
      label: '+92 347 5662750',
    }),
    phone: Object.freeze({
      title: 'Phone',
      link: contactLinks.phone,
      label: '+92 347 5662750',
    }),
    email: Object.freeze({
      title: 'Email',
      address: 'aliabdullahva313@gmail.com',
      mailto: contactLinks.email,
      label: 'aliabdullahva313@gmail.com',
    }),
    socials: Object.freeze([
      Object.freeze({
        id: 'linkedin',
        name: 'LinkedIn',
        handle: 'Hafiz Ali Abdullah',
        url: siteLinks.linkedin,
      }),
      Object.freeze({
        id: 'upwork',
        name: 'Upwork',
        handle: 'Hafiz Ali Abdullah',
        url: siteLinks.upwork,
      }),
      Object.freeze({
        id: 'github',
        name: 'GitHub',
        handle: 'Hx-313',
        url: siteLinks.github,
      }),
      Object.freeze({
        id: 'instagram',
        name: 'Instagram',
        handle: '@ithx313',
        url: siteLinks.instagram,
      }),
    ]),
  }),
});
