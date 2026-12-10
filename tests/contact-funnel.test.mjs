import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  CONTACT_CHANNELS,
  PROJECT_CATEGORIES,
  TELEMETRY_DATA,
} from '../src/modules/contact/domain/contactData.js';
import {
  validateContactForm,
  buildMailtoUrl,
} from '../src/modules/contact/application/useContactForm.js';

test('contactData exports immutable channels, categories, and operational telemetry', () => {
  assert.ok(CONTACT_CHANNELS.meeting.link.includes('cal.com'), 'Meeting channel contains cal.com booking link');
  assert.equal(CONTACT_CHANNELS.meeting.duration, '30 mins');
  assert.ok(CONTACT_CHANNELS.whatsapp.link.startsWith('https://wa.me/'), 'WhatsApp channel contains wa.me link');
  assert.equal(CONTACT_CHANNELS.phone.link, 'tel:+923475662750');
  assert.equal(CONTACT_CHANNELS.email.address, 'aliabdullahva313@gmail.com');
  assert.equal(CONTACT_CHANNELS.email.mailto, 'mailto:aliabdullahva313@gmail.com');
  assert.ok(CONTACT_CHANNELS.socials.some((social) => social.url.includes('instagram.com/ithx313')), 'Includes Instagram profile');

  assert.ok(Array.isArray(PROJECT_CATEGORIES), 'Project categories is an array');
  assert.ok(PROJECT_CATEGORIES.includes('Mobile app'));
  assert.ok(PROJECT_CATEGORIES.includes('Website or store'));
  assert.ok(PROJECT_CATEGORIES.includes('Business tool'));
  assert.ok(PROJECT_CATEGORIES.includes('Connect existing tools'));

  assert.equal(TELEMETRY_DATA.timezone, 'PKT / UTC+5 (Rawalpindi)');
  assert.equal(TELEMETRY_DATA.responseTime, '< 2 hours');
  assert.ok(TELEMETRY_DATA.status.includes('Available'));
});

test('validateContactForm checks required fields and formats', () => {
  const emptyResult = validateContactForm({ name: '', email: '', message: '' });
  assert.equal(emptyResult.isValid, false);
  assert.ok(emptyResult.errors.email, 'Email is required');
  assert.equal(emptyResult.errors.name, undefined, 'Name is optional');
  assert.equal(emptyResult.errors.message, undefined, 'Message is optional');

  const invalidEmailResult = validateContactForm({
    name: 'Ada Lovelace',
    email: 'not-an-email',
    message: 'We would love to discuss a project with you.',
  });
  assert.equal(invalidEmailResult.isValid, false);
  assert.ok(invalidEmailResult.errors.email, 'Invalid email format is detected');

  const validResult = validateContactForm({
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    category: 'Business tool',
    message: 'We are building a distributed POS platform and need technical leadership.',
  });
  assert.equal(validResult.isValid, true);
  assert.deepEqual(validResult.errors, {});
});

test('buildMailtoUrl constructs prefilled inquiry email', () => {
  const url = buildMailtoUrl({
    name: 'Grace Hopper',
    email: 'grace@navy.mil',
    category: 'POS & Systems Architecture',
    message: 'Let us build a compiler architecture.',
  });

  assert.ok(url.startsWith('mailto:aliabdullahva313@gmail.com?'));
  assert.ok(url.includes('POS%20%26%20Systems%20Architecture') || url.includes('POS'), 'Subject contains category');
  assert.ok(url.includes('Grace%20Hopper') || url.includes('Grace+Hopper'), 'Body contains client name');
});

test('ContactSection, ContactChannels and ContactForm render the v2 funnel from constants', () => {
  const sectionJsx = fs.readFileSync(path.resolve('src/modules/contact/presentation/ContactSection.jsx'), 'utf8');
  const channelsJsx = fs.readFileSync(path.resolve('src/modules/contact/presentation/ContactChannels.jsx'), 'utf8');
  const formJsx = fs.readFileSync(path.resolve('src/modules/contact/presentation/ContactForm.jsx'), 'utf8');
  const contactCss = fs.readFileSync(path.resolve('src/modules/contact/presentation/contact.css'), 'utf8');

  // Section: chapter, pill headline, form then routes
  assert.match(sectionJsx, /<section id="contact" className=\{`contact \$\{className\}`\.trim\(\)\} aria-labelledby="contact-heading" data-section="contact">/);
  assert.match(sectionJsx, /<ChapterHeader index=\{kickerIndex\} label=\{kickerLabel\} \/>/);
  assert.match(sectionJsx, /<span className="contact-title__pill">\{titleAccent\}<\/span>/);
  assert.match(sectionJsx, /<ContactForm headingTag=\{headingTag\} \/>\s*<ContactChannels headingTag=\{headingTag\} \/>/, 'children take the heading level below the chapter title');

  // Routes column
  assert.match(channelsJsx, /<Card variant="filled" tone="lime" interactive className="contact-fast">/, 'the fast-track call is the one card');
  assert.match(channelsJsx, /href=\{meeting\.link\}/);
  assert.match(channelsJsx, /href=\{whatsapp\.link\}/);
  assert.match(channelsJsx, /href=\{phone\.link\}/);
  assert.match(channelsJsx, /\{email\.address\}/);
  assert.match(channelsJsx, /<CopyEmail address=\{email\.address\}/);
  assert.match(channelsJsx, /socials\.map/);
  assert.match(channelsJsx, /TELEMETRY_DATA\.responseTime/);
  assert.match(channelsJsx, /TELEMETRY_DATA\.timezone/);
  assert.ok(!/status-beacon|telemetry-grid|<svg/.test(channelsJsx), 'no telemetry console, no inline icons');

  // Form accessibility
  assert.match(formJsx, /htmlFor="contact-name"/);
  assert.match(formJsx, /htmlFor="contact-email"/);
  assert.match(formJsx, /htmlFor="contact-message"/);
  assert.match(formJsx, /aria-invalid=\{Boolean\(errors\.email\)\}/);
  assert.match(formJsx, /role="alert"/);
  assert.match(formJsx, /<Button variant="ink" type="submit"/);
  assert.match(formJsx, /PROJECT_CATEGORIES\.map/);
  assert.match(formJsx, /aria-pressed=\{isSelected\}/, 'categories are filter chips');
  assert.match(formJsx, /role="status" aria-live="polite"/);

  // CSS: tokens, spacing scale, states
  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(contactCss), 'no hex colors');
  assert.ok(!/var\(--(ref|color|ithx)-/.test(contactCss), 'roles only');
  assert.ok(!/\b\d*\.?\d+rem\b/.test(contactCss.replace(/font-size:[^;]+;/g, '').replace(/scroll-margin-top:[^;]+;/g, '')), 'spacing from the --space scale');
  assert.match(contactCss, /\.contact-form\s*\{[\s\S]*?border: var\(--stroke\) solid var\(--outline\)/);
  assert.match(contactCss, /\.contact-field__input\s*\{[\s\S]*?min-height: 48px/);
  assert.match(contactCss, /\.contact-field__input:focus-visible\s*\{[\s\S]*?var\(--focus-ring\)/);
  assert.match(contactCss, /\.contact-field\.has-error \.contact-field__input\s*\{[\s\S]*?var\(--danger\)/);
  assert.match(contactCss, /\.contact-chip\s*\{[\s\S]*?min-height: 44px/);
  assert.match(contactCss, /\.contact-chip\[aria-pressed='true'\]/);
  assert.match(contactCss, /\.contact-title__pill\s*\{[\s\S]*?var\(--pastel-pink\)/);
  assert.match(contactCss, /@media \(prefers-reduced-motion: reduce\)/);
  assert.ok(!/data-theme|@keyframes/.test(contactCss), 'no per-theme overrides, no keyframes');
});

test('the form accepts a prefilled service, shows it, and carries it into the email draft', () => {
  const hook = fs.readFileSync(path.resolve('src/modules/contact/application/useContactForm.js'), 'utf8');
  const form = fs.readFileSync(path.resolve('src/modules/contact/presentation/ContactForm.jsx'), 'utf8');
  const data = fs.readFileSync(path.resolve('src/modules/contact/domain/contactData.js'), 'utf8');

  assert.match(data, /export const CONTACT_PREFILL_EVENT = 'hx:contact-prefill';/);
  assert.match(data, /export const CONTACT_FORM_ID = 'contact-form';/);
  assert.match(hook, /addEventListener\(CONTACT_PREFILL_EVENT, prefill\)/);
  assert.match(hook, /PROJECT_CATEGORIES\.includes\(category\) \? category : previous\.category/, 'unknown categories are ignored');
  assert.match(hook, /service\.trim\(\)\.slice\(0, 80\)/, 'service text is bounded');
  assert.match(form, /<div className="contact-form" id=\{CONTACT_FORM_ID\}>/);
  assert.match(form, /className="contact-form__service" role="status"/, 'announced when filled in');
  assert.match(form, /aria-label=\{`\$\{form\.serviceRemove\} \$\{formData\.service\}`\}/);
  assert.match(form, /handleChange\('service', ''\)/, 'the visitor can remove it');

  const url = decodeURIComponent(buildMailtoUrl({ email: 'a@b.co', category: 'Mobile app', service: 'App Revamping' }));
  assert.match(url, /subject=Project conversation — App Revamping/);
  assert.match(url, /Project type: Mobile app\nService: App Revamping/);
  assert.doesNotMatch(decodeURIComponent(buildMailtoUrl({ email: 'a@b.co' })), /Service:/, 'no service line unless one was picked');
});

test('the contact form can send directly and falls back to an email draft', async () => {
  const { contactFormService } = await import('../src/core/constants/links.js');
  const { buildFormPayload, sendContactForm, canSendDirectly } = await import('../src/modules/contact/application/useContactForm.js');
  const hook = fs.readFileSync(path.resolve('src/modules/contact/application/useContactForm.js'), 'utf8');
  const form = fs.readFileSync(path.resolve('src/modules/contact/presentation/ContactForm.jsx'), 'utf8');

  assert.equal(contactFormService.endpoint, 'https://api.web3forms.com/submit');
  assert.equal(canSendDirectly, Boolean(contactFormService.accessKey), 'direct sending is on only when a key is set');

  const data = { name: ' Grace ', email: 'grace@example.com', category: 'Mobile app', service: 'App Revamping', message: '' };
  const payload = buildFormPayload(data);
  assert.equal(payload.email, 'grace@example.com');
  assert.equal(payload.name, 'Grace');
  assert.equal(payload.project_type, 'Mobile app');
  assert.equal(payload.service, 'App Revamping');
  assert.match(payload.subject, /App Revamping — Grace$/, 'the subject names the service');
  assert.ok(payload.message.length > 0, 'an empty message still sends a readable line');
  assert.ok(!('service' in buildFormPayload({ email: 'a@b.co' })), 'empty optional fields are left out');

  let request;
  const ok = async (url, init) => { request = { url, init }; return { ok: true, json: async () => ({ success: true }) }; };
  assert.equal(await sendContactForm(data, { fetchImpl: ok }), true);
  assert.equal(request.url, contactFormService.endpoint);
  assert.equal(request.init.method, 'POST');
  assert.equal(JSON.parse(request.init.body).email, 'grace@example.com');
  assert.equal(await sendContactForm(data, { fetchImpl: async () => ({ ok: true, json: async () => ({ success: false }) }) }), false, 'the service must confirm');
  assert.equal(await sendContactForm(data, { fetchImpl: async () => ({ ok: false, json: async () => ({}) }) }), false);
  assert.equal(await sendContactForm(data, { fetchImpl: async () => { throw new Error('offline'); } }), false, 'a network error never throws');

  assert.match(hook, /if \(!canSendDirectly\) \{\s*setStatus\('draft'\);\s*window\.location\.href = buildMailtoUrl\(formData\);/, 'no key: the email draft opens, as before');
  assert.match(hook, /if \(formData\.website\) \{\s*setStatus\('sent'\);/, 'a filled honeypot sends nothing');
  assert.match(hook, /draftUrl = status === 'failed' \? buildMailtoUrl\(formData\) : ''/, 'a failed send offers the same message as a draft');
  assert.match(form, /disabled=\{isSending\} aria-busy=\{isSending\}/, 'no double submit');
  assert.match(form, /className="contact-form__status" role="status" aria-live="polite" data-state=\{status\}/, 'the result is announced');
  assert.match(form, /<a href=\{draftUrl\}>\{form\.failedAction\}<\/a>/);
  assert.match(form, /<div hidden>\s*<label htmlFor="contact-website">[\s\S]*?name="website"[\s\S]*?tabIndex=\{-1\}/, 'honeypot is never shown or focusable');
});

test('client reviews are data-driven and stay hidden until there are real ones', async () => {
  const { reviews } = await import('../src/data/reviews.js');
  const data = fs.readFileSync(path.resolve('src/data/reviews.js'), 'utf8');
  const jsx = fs.readFileSync(path.resolve('src/modules/contact/presentation/ContactReviews.jsx'), 'utf8');
  const section = fs.readFileSync(path.resolve('src/modules/contact/presentation/ContactSection.jsx'), 'utf8');

  assert.ok(Object.isFrozen(reviews));
  assert.match(data, /REAL REVIEWS ONLY/, 'the data file says what may go in it');
  for (const review of reviews) {
    assert.ok(review.id && review.quote && review.name && review.source, `${review.id} has a quote, a name and a source`);
    if (review.rating !== undefined) assert.ok(Number.isInteger(review.rating) && review.rating >= 1 && review.rating <= 5);
    if (review.sourceUrl) assert.match(review.sourceUrl, /^https:\/\//);
  }
  assert.equal(new Set(reviews.map((review) => review.id)).size, reviews.length, 'ids are unique');

  assert.match(jsx, /if \(reviews\.length === 0\) return null;/, 'nothing renders while the list is empty');
  assert.match(jsx, /<blockquote className="contact-review__quote">\{review\.quote\}<\/blockquote>/);
  assert.match(jsx, /role="img" aria-label=\{text\.ratingAria\(rating\)\}/, 'stars have a text equivalent');
  const { CONTACT_TEXT: text } = await import('../src/core/constants/contact/contactText.js');
  assert.equal(text.reviews.ratingAria(5), 'Rated 5 out of 5');
  assert.ok(section.indexOf('<ContactReviews') < section.indexOf('<ContactForm'), 'reviews sit right above the form');
});
