import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { appPages } from '../src/data/appPages.js';
import { packages } from '../src/data/packages.js';
import { HIRE_TEXT } from '../src/core/constants/hire/hireText.js';
import { PROJECT_CTA_TEXT } from '../src/core/constants/projects/projectCtaText.js';
import { PROJECT_CATEGORIES } from '../src/modules/contact/domain/contactData.js';

const read = (p) => readFileSync(resolve(p), 'utf8');
const { app, package: pkg, system, routes } = PROJECT_CTA_TEXT;

test('every project page offers the work three times: hero, partway down, and at the end', () => {
  for (const page of ['AppDetailPage', 'PackageDetailPage', 'wos']) {
    const jsx = read(`src/pages/projects/${page}.jsx`);
    const order = ['<StartLink ', '<ProjectCtaBand ', '<ProjectCtaPanel '].map((tag) => jsx.indexOf(tag));
    assert.ok(order.every((at) => at > 0), `${page} has all three`);
    assert.deepEqual(order, [...order].sort((a, b) => a - b), `${page} keeps them in order`);
  }
  const appJsx = read('src/pages/projects/AppDetailPage.jsx');
  assert.ok(appJsx.indexOf('storeLinks.map') < appJsx.indexOf('<StartLink '), 'people who came for the app still get the store button first');
});

test('each request fits the contact form: a real category and a service name it will not cut', () => {
  const requests = [...appPages.map(({ name }) => app.request(name)), ...packages.map(({ name }) => pkg.request(name)), system.request];
  for (const { category, service } of requests) {
    assert.ok(PROJECT_CATEGORIES.includes(category), `${category} is a form category`);
    assert.ok(service.length <= 80, `${service} fits`);
  }
  const hook = read('src/modules/contact/application/useContactForm.js');
  assert.match(hook, /useLocation\(\)\.state\?\.contactPrefill/);
  assert.match(read('src/pages/projects/ProjectCta.jsx'), /state=\{\{ contactPrefill: request \}\}/);
});

test('every app opens with its own feeling and backs it with its own facts, and the offer cards land on real sections', () => {
  const pitches = appPages.map(({ pitch }) => pitch);
  assert.ok(pitches.every((pitch) => pitch?.length >= 60 && pitch.length <= 170));
  assert.equal(new Set(pitches).size, pitches.length, 'no two apps share a pitch');
  const hooks = appPages.map(({ hook }) => hook);
  assert.ok(hooks.every((hook) => hook?.length >= 30 && hook.length <= 70));
  assert.equal(new Set(hooks).size, hooks.length, 'no two apps share a hook');
  const buildIds = HIRE_TEXT.builds.items.map(({ id }) => `/hire/#build-${id}`);
  for (const { href } of Object.values(routes.items)) assert.ok(href === '/projects/wos/' || buildIds.includes(href), `${href} exists`);
  assert.match(read('src/pages/hire/HirePage.jsx'), /id=\{`build-\$\{item\.id\}`\}/);
});

test('project CTA styles use tokens only and copy comes from constants', () => {
  const css = read('src/pages/projects/project-cta.css');
  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(css) && !/var\(--(ref|color|ithx)-/.test(css));
  assert.ok(!/>[A-Z][a-z]+ [a-z]+</.test(read('src/pages/projects/ProjectCta.jsx')));
});

test('the mid-page invitation asks for one thing only', () => {
  const jsx = read('src/pages/projects/ProjectCta.jsx');
  const band = jsx.slice(jsx.indexOf('function ProjectCtaBand'), jsx.indexOf('/** Closes a project page'));
  assert.equal(band.match(/<StartLink /g)?.length, 1);
  assert.ok(!band.includes('<CallButton'));
});
