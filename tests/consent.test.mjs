import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { CONSENT_KEY, DENIED, GRANTED, browserOptsOut, readConsent, saveConsent } from '../src/modules/consent/domain/consent.js';
import { CONSENT_TEXT } from '../src/core/constants/privacy/consentText.js';
import { PRIVACY_TEXT } from '../src/core/constants/privacy/privacyText.js';
import { contactFormService } from '../src/core/constants/links.js';

const read = (p) => readFileSync(resolve(p), 'utf8');

function storage(initial = {}) {
  const data = { ...initial };
  for (const [name, fn] of Object.entries({
    getItem: (k) => (Object.hasOwn(data, k) ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
    removeItem: (k) => { delete data[k]; },
  })) Object.defineProperty(data, name, { value: fn, enumerable: false });
  return data;
}

function visitor({ local = {}, session = {}, running = false, nav = {} } = {}) {
  const seen = { events: [], reloads: 0, cookies: [] };
  globalThis.window = {
    __plerdyCode: running ? 1 : undefined,
    localStorage: storage(local),
    sessionStorage: storage(session),
    location: { hostname: 'solithx.com', pathname: '/hire/', reload: () => { seen.reloads += 1; } },
    dispatchEvent: (event) => seen.events.push(event.detail),
  };
  globalThis.document = { get cookie() { return 'plerdy_a=1; other=2'; }, set cookie(value) { seen.cookies.push(value); } };
  Object.defineProperty(globalThis, 'navigator', { value: nav, configurable: true });
  return seen;
}

test('an answer is remembered, and anything else counts as not asked yet', () => {
  visitor();
  assert.equal(readConsent(), null);
  saveConsent(GRANTED);
  assert.equal(readConsent(), GRANTED);
  visitor({ local: { [CONSENT_KEY]: 'yes?' } });
  assert.equal(readConsent(), null);
  globalThis.window = { get localStorage() { throw new Error('blocked'); } };
  assert.equal(readConsent(), null, 'blocked storage does not break the page');
});

test('taking a yes back removes what analytics stored, keeps the site\'s own two items, and reloads', () => {
  const seen = visitor({
    running: true,
    local: { [CONSENT_KEY]: GRANTED, plerdyVisitorId: 'x', 'p_pt:::/': '{}' },
    session: { 'hx-welcome': '{}', plerdy_s: '1' },
  });
  saveConsent(DENIED);
  assert.deepEqual({ ...window.localStorage }, { [CONSENT_KEY]: DENIED });
  assert.deepEqual({ ...window.sessionStorage }, { 'hx-welcome': '{}' });
  for (const name of ['plerdy_a', 'other']) assert.ok(seen.cookies.some((c) => c.startsWith(`${name}=; expires=Thu, 01 Jan 1970`)), `${name} expired`);
  assert.deepEqual(seen.events, [DENIED]);
  assert.equal(seen.reloads, 1);
});

test('what Plerdy saves while the page closes is cleared on the next load', () => {
  assert.match(read('src/modules/consent/application/useConsent.js'), /if \(saved === DENIED\) clearAnalyticsData\(\);/);
});

test('only the known files save anything in the browser, because an opt-out clears the rest', () => {
  const files = readdirSync(resolve('src'), { recursive: true }).map((f) => String(f).replaceAll('\\', '/')).filter((f) => /\.jsx?$/.test(f));
  const saving = files.filter((f) => /localStorage|sessionStorage|document\.cookie|indexedDB/.test(read(`src/${f}`))).sort();
  assert.deepEqual(saving, ['modules/consent/domain/consent.js', 'modules/welcome/presentation/WelcomeCenter.jsx']);
});

test('a first no does not reload the page', () => {
  const seen = visitor();
  saveConsent(DENIED);
  assert.equal(seen.reloads, 0);
});

test('a browser that already says no is not asked', () => {
  visitor({ nav: { globalPrivacyControl: true } });
  assert.equal(browserOptsOut(), true);
  visitor({ nav: { doNotTrack: '1' } });
  assert.equal(browserOptsOut(), true);
  visitor();
  assert.equal(browserOptsOut(), false);
  assert.match(read('src/modules/consent/presentation/ConsentNotice.jsx'), /const canAsk = ready && !answer && !optedOut;[\s\S]*if \(!canAsk \|\| !pastTop/);
});

test('the notice is on every page, says what is recorded, and gives both answers the same weight', () => {
  assert.match(read('src/app/Layout.jsx'), /<ConsentNotice \/>/);
  const notice = read('src/modules/consent/presentation/ConsentNotice.jsx');
  assert.match(notice, /<Button onClick=\{\(\) => saveConsent\(DENIED\)\}>\{decline\}<\/Button>\s*<Button onClick=\{\(\) => saveConsent\(GRANTED\)\}>\{accept\}<\/Button>/, 'same component, no variant on either');
  assert.doesNotMatch(notice, /role="dialog"|autoFocus/, 'it never blocks the page');
  assert.match(CONSENT_TEXT.notice.text, /analytics[\s\S]*recording of your visit[\s\S]*only starts if you accept/);
  assert.equal(CONSENT_TEXT.notice.link.href, '/privacy/');
  const css = read('src/modules/consent/presentation/consent.css') + read('src/pages/privacy/privacy.css');
  assert.doesNotMatch(css, /#[0-9a-fA-F]{3,8}\b|var\(--ref-/, 'roles only');
});

test('visitor-facing copy never names the analytics platform', () => {
  assert.doesNotMatch(JSON.stringify([CONSENT_TEXT, PRIVACY_TEXT]), /plerdy/i);
});

test('the privacy page matches what the site does', () => {
  assert.match(read('src/app/App.jsx'), /\{ path: 'privacy', lazy: page\(\(\) => import\('\.\.\/pages\/privacy\/PrivacyPage\.jsx'\)\) \}/);
  assert.match(read('src/pages/privacy/PrivacyPage.jsx'), /<ConsentControls \/>/, 'the choice can be changed there');
  const section = (id) => JSON.stringify(PRIVACY_TEXT.sections.find((s) => s.id === id));
  assert.match(section('contact-data'), contactFormService.accessKey ? /Web3Forms/ : /draft in your own email app/, 'follows how the form really sends');
  assert.match(section('analytics'), /Until you accept, its code does not load/);
  assert.match(section('analytics'), /IP address[\s\S]*worked out from your browser and device details/);
  assert.match(section('hosting'), /Cloudflare/);
  // A new outside service in the page shell has to be added to the privacy page too.
  const hosts = [...read('index.html').matchAll(/\.src\s*=\s*["']https:\/\/([^/"']+)/g)].map((m) => m[1]);
  assert.deepEqual(hosts, ['a.plerdy.com']);
});
