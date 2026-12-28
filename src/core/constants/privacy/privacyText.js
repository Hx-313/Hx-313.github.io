import { contactFormService, contactLinks, privacyLinks } from '../links.js';

const email = contactLinks.email.replace('mailto:', '');

// Every sentence here describes what the site does today. Change it when the site changes:
// a new tool, a new form or a new thing saved in the browser.
export const PRIVACY_TEXT = Object.freeze({
  updated: 'Last updated 28 December 2026',
  chapter: Object.freeze({ index: '§', label: 'Privacy' }),
  headline: Object.freeze({ lead: 'What this site knows', soft: 'about you.' }),
  intro: 'Very little. There are no accounts and no ads here, and analytics only run if you say yes.',
  sections: Object.freeze([
    Object.freeze({
      id: 'who',
      title: 'Who runs this site',
      paragraphs: Object.freeze([
        `Hafiz Ali Abdullah (Solithx), based in Rawalpindi, Pakistan. For anything about your data, write to ${email}.`,
      ]),
    }),
    Object.freeze({
      id: 'contact-data',
      title: 'When you contact me',
      paragraphs: Object.freeze([
        contactFormService.accessKey
          ? 'The contact form sends what you enter to my inbox through Web3Forms, a form delivery service.'
          : 'The contact form opens a draft in your own email app. This site does not send or save what you type; I only receive it if you press Send.',
        'If you email me, message me on WhatsApp or book a call, I get what you choose to share and use it to reply and to discuss your project.',
      ]),
    }),
    Object.freeze({
      id: 'analytics',
      title: 'Analytics, only if you accept',
      paragraphs: Object.freeze([
        'I use Plerdy to see which parts of the site work and which don’t. Until you accept, its code does not load and it receives nothing.',
        'If you accept, Plerdy processes this for me:',
      ]),
      list: Object.freeze([
        'the pages you open, and where you click, move and scroll',
        'a replay of your visit, with what you type into form fields hidden',
        'your IP address, browser and screen size, and the site or campaign that brought you here',
        'an ID worked out from your browser and device details and saved in your browser, so a return visit is recognised',
      ]),
      link: Object.freeze({ label: 'Plerdy’s privacy policy', href: privacyLinks.plerdy }),
    }),
    Object.freeze({
      id: 'browser',
      title: 'What is saved in your browser',
      list: Object.freeze([
        'Your analytics choice, so you are not asked on every page.',
        'Where you left off in the Welcome Center, until you close the tab.',
        'Plerdy’s own cookies and storage, only if you accepted. Turning analytics off removes them.',
      ]),
    }),
    Object.freeze({
      id: 'hosting',
      title: 'Hosting',
      paragraphs: Object.freeze([
        'Cloudflare delivers this site. Like any web host, it handles your IP address and basic request details to send you the pages and keep them secure.',
      ]),
      link: Object.freeze({ label: 'Cloudflare’s privacy policy', href: privacyLinks.cloudflare }),
    }),
    Object.freeze({
      id: 'links',
      title: 'Links to other sites',
      paragraphs: Object.freeze([
        'Booking a call opens Cal.com, and other links lead to WhatsApp, GitHub, LinkedIn, app stores and similar sites. Their own privacy policies apply there.',
      ]),
    }),
    Object.freeze({
      id: 'rights',
      title: 'Your data, your call',
      paragraphs: Object.freeze([
        `You can ask what I hold about you, and ask me to correct or delete it. Write to ${email}. Depending on where you live, you may also be able to complain to your data protection authority.`,
      ]),
    }),
  ]),
  choice: Object.freeze({ id: 'your-choice', title: 'Change your analytics choice' }),
  opensNewTab: 'opens in a new tab',
});
