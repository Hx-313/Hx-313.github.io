export const siteLinks = Object.freeze({
  github: 'https://github.com/Hx-313',
  linkedin: 'https://www.linkedin.com/in/hafiz-ali-abdullah-660429207',
  instagram: 'https://www.instagram.com/ithx313/',
  upwork: 'https://www.upwork.com/freelancers/~0179945c6161e50e59',
});

export const contactLinks = Object.freeze({
  email: 'mailto:aliabdullahva313@gmail.com',
  whatsapp: 'https://wa.me/923475662750',
  phone: 'tel:+923475662750',
});

// Direct sending for the contact form, through Web3Forms (https://web3forms.com).
// The access key is public by design: all it allows is posting a message to the owner's inbox.
// While it is empty the form opens an email draft instead, as it did before.
export const contactFormService = Object.freeze({
  endpoint: 'https://api.web3forms.com/submit',
  accessKey: '',
});

export const wosLinks = Object.freeze({
  adminPanel: 'https://onlineorder.pk/wos/admin',
  epos: 'https://onlineorder.pk/epos',
  customerWebsite: 'https://westcoastcoffee.pk/',
  liveSystem: 'https://onlineorder.pk',
  clientSite: 'https://webticians.com',
});

// CV: the live CV site, and a PDF of it served from public/ (regenerate with `npm run cv:pdf`).
export const cvLinks = Object.freeze({
  view: 'https://cv-github-io-nine.vercel.app/',
  download: '/cv/hafiz-ali-abdullah-cv.pdf',
  downloadName: 'Hafiz-Ali-Abdullah-CV.pdf',
});

export const scheduleLink = 'https://cal.com/hafiz-ali-abdullah-wb7fqf';

// Open-source Flutter packages: pub.dev listing and GitHub source, keyed by pub name.
export const pubDevUrl = (pubName) => `https://pub.dev/packages/${pubName}`;

export const packageLinks = Object.freeze({
  smart_google_ads: Object.freeze({
    pub: pubDevUrl('smart_google_ads'),
    repo: 'https://github.com/Hx-313/smart-google-ads',
    issues: 'https://github.com/Hx-313/smart-google-ads/issues',
  }),
  smart_inapp_purchase: Object.freeze({
    pub: pubDevUrl('smart_inapp_purchase'),
    repo: 'https://github.com/Hx-313/flutter_in_app_purchase',
    issues: 'https://github.com/Hx-313/flutter_in_app_purchase/issues',
  }),
  flutter_local_smart_notifications: Object.freeze({
    pub: pubDevUrl('flutter_local_smart_notifications'),
    repo: 'https://github.com/Hx-313/flutter_local_smart_notifications',
    issues: 'https://github.com/Hx-313/flutter_local_smart_notifications/issues',
  }),
});

// Privacy policies of the services named on /privacy/.
export const privacyLinks = Object.freeze({
  plerdy: 'https://www.plerdy.com/privacy-policy/',
  cloudflare: 'https://www.cloudflare.com/privacypolicy/',
});

export const siteUrl = 'https://solithx.com';
