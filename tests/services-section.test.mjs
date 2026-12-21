import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { SERVICES_TEXT } from '../src/core/constants/services/servicesText.js';

const read = (p) => readFileSync(resolve(p), 'utf8');

test('SERVICES_TEXT keeps three categories of named capabilities, without icon keys', () => {
  assert.equal(SERVICES_TEXT.chapter.index, '03');
  assert.deepEqual(SERVICES_TEXT.tabs.map((t) => t.label), ['Mobile apps', 'Node.js backend', 'Connected systems']);
  for (const tab of SERVICES_TEXT.tabs) {
    assert.match(tab.id, /^[a-z-]+$/, 'tab ids are slugs (they appear in the window path)');
    assert.ok(tab.items.length >= 2);
    for (const item of tab.items) {
      assert.ok(item.id && item.name && item.description, `${tab.id} item is complete`);
      assert.ok(!('icon' in item), 'icons left with the v1 grid');
    }
  }
  assert.ok(Object.isFrozen(SERVICES_TEXT.tabs[0].items[0]), 'deep frozen');
});

test('Services renders an accessible tablist, a process window and sticky notes from constants', () => {
  const jsx = read('src/modules/home/presentation/services/Services.jsx');

  assert.match(jsx, /<section id="services" className="capabilities" aria-labelledby="services-heading" data-section="services">/);
  assert.match(jsx, /<ChapterHeader index=\{SERVICES_TEXT\.chapter\.index\}/);
  assert.match(jsx, /<h2 id="services-heading" className="ui-chapter-title capabilities-title">/);
  assert.match(jsx, /role="tablist" aria-label=\{SERVICES_TEXT\.aria\.tablist\}/);
  assert.match(jsx, /role="tab"[\s\S]*?aria-selected=\{isActive\}[\s\S]*?aria-controls=\{`services-panel-\$\{tab\.id\}`\}/);
  assert.match(jsx, /event\.key === 'ArrowRight'/, 'arrow keys move between tabs');
  assert.match(jsx, /role="tabpanel"[\s\S]*?hidden=\{!isActive\}/, 'inactive panels are hidden, not just faded');
  assert.match(jsx, /\{SERVICES_TEXT\.window\.path\} \/ \{activeTab\.id\}/);
  assert.match(jsx, /capabilities-note--\$\{NOTE_TONES\[noteIndex % NOTE_TONES\.length\]\}/);
  assert.match(jsx, /'--note-tilt': NOTE_TILTS\[noteIndex % NOTE_TILTS\.length\]/);
  assert.ok(!/react-icons/.test(jsx), 'no icon library');
  assert.ok(!/>[A-Z][a-z]+ [a-z]+</.test(jsx), 'no literal copy in JSX');
});

test('services.css uses tokens and spacing only and defines the tab and panel states', () => {
  const css = read('src/modules/home/presentation/services/services.css');

  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(css), 'no hex colors');
  assert.ok(!/var\(--(ref|color|ithx)-/.test(css), 'roles only');
  assert.ok(!/\b\d*\.?\d+rem\b/.test(css.replace(/font-size:[^;]+;/g, '').replace(/scroll-margin-top:[^;]+;/g, '')), 'gaps and paddings come from the --space scale');
  assert.match(css, /scroll-margin-top: var\(--header-offset/);
  assert.match(css, /\.capabilities-tab\s*\{[\s\S]*?min-height: 44px/);
  assert.match(css, /\.capabilities-tab\[aria-selected='true'\]\s*\{[\s\S]*?background: var\(--surface-inverse\)/);
  assert.match(css, /\.capabilities-tab:focus-visible\s*\{[\s\S]*?var\(--focus-ring\)/);
  assert.match(css, /\.capabilities-panel\s*\{[\s\S]*?radial-gradient\(var\(--outline-variant\) 1px, transparent 1px\)/, 'dotted blueprint grid');
  for (const tone of ['lime', 'sky', 'pink', 'yellow', 'mint']) assert.match(css, new RegExp(`\\.capabilities-note--${tone} \\{ --note-bg: var\\(--pastel-${tone}\\); \\}`));
  assert.match(css, /\.capabilities-note\s*\{[\s\S]*?color: var\(--on-pastel\)[\s\S]*?transform: rotate\(var\(--note-tilt, 0deg\)\)/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
});

test('sticky notes react: hover lift for mouse, press for touch, staggered entrance per tab', () => {
  const jsx = read('src/modules/home/presentation/services/Services.jsx');
  const css = read('src/modules/home/presentation/services/services.css');
  assert.match(jsx, /'--note-index': noteIndex/, 'stagger index comes from the list position');
  assert.match(css, /@media \(hover: hover\) \{\s*\.capabilities-note:hover \{[^}]*transform: rotate\(0deg\) translateY/, 'hover is mouse-only, so it never sticks after a tap');
  assert.match(css, /\.capabilities-note:hover::after \{\s*opacity: 1/);
  assert.match(css, /\.capabilities-note::after \{[^}]*box-shadow: var\(--lift-card\)[^}]*opacity: 0/, 'shadow fades by opacity, not by animating box-shadow');
  assert.match(css, /\.capabilities-note:active \{[^}]*scale\(0\.97\)/, 'press feedback');
  assert.match(css, /animation: capabilities-note-in[^;]*backwards;\s*animation-delay: calc\(var\(--note-index, 0\) \* 60ms\)/);
  const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
  assert.match(reduced, /\.capabilities-note,\s*\.capabilities-note::after \{\s*transition: none;\s*animation: none;/);
});

test('each capability note links to the contact form with its service and a valid project type', async () => {
  const { CONTACT_TEXT } = await import('../src/core/constants/contact/contactText.js');
  const jsx = read('src/modules/home/presentation/services/Services.jsx');
  const css = read('src/modules/home/presentation/services/services.css');
  for (const tab of SERVICES_TEXT.tabs) {
    for (const item of tab.items) {
      assert.ok(CONTACT_TEXT.projectCategories.includes(item.contactCategory), `${item.id} maps to a real form option`);
    }
  }
  assert.equal(SERVICES_TEXT.note.ariaPrefix, 'Scope');
  assert.match(jsx, /href=\{`#\$\{CONTACT_FORM_ID\}`\}/, 'plain anchor: still reaches the form without JavaScript');
  assert.match(jsx, /aria-label=\{`\$\{SERVICES_TEXT\.note\.ariaPrefix\} \$\{service\.name\}`\}/, 'accessible name contains the visible service name');
  assert.match(jsx, /new CustomEvent\(CONTACT_PREFILL_EVENT, \{\s*detail: \{ category: service\.contactCategory, service: service\.name \}/);
  assert.match(jsx, /className="capabilities-note__cta" aria-hidden="true">\{SERVICES_TEXT\.note\.cta\}/);
  assert.match(css, /\.capabilities-note__link::before \{[^}]*inset: 0/, 'the whole note is one target');
  assert.match(css, /\.capabilities-note__link:focus-visible::before \{[^}]*var\(--focus-ring\)/);
});

test('mobile-app capability cards use phone proportions and hover previews, with Before/After revamping', () => {
  const jsx = read('src/modules/home/presentation/services/Services.jsx');
  const css = read('src/modules/home/presentation/services/services.css');
  const mobileTab = SERVICES_TEXT.tabs.find((tab) => tab.id === 'mobile-apps');
  const revamp = mobileTab.items.find((item) => item.id === 'app-revamping');

  assert.equal(revamp.preview.kind, 'compare');
  assert.ok(revamp.preview.before.includes('before-revamp.webp'));
  assert.ok(revamp.preview.after.includes('speak-and-translate/chat.webp'));
  for (const item of mobileTab.items) {
    assert.ok(item.preview, `${item.id} has a hover preview`);
  }
  assert.match(jsx, /capabilities-compare__before/);
  assert.match(css, /aspect-ratio:\s*9\s*\/\s*17/);
  assert.match(css, /capabilities-note--has-preview:hover \.capabilities-note__face/);
});
