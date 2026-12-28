import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (path) => readFileSync(resolve(path), 'utf8');
const perch = read('src/shared/mascots/CrewPerch.jsx');
const css = read('src/shared/mascots/crew-perch.css');
const mascotCss = read('src/shared/mascots/mascots.css');
const work = read('src/modules/home/presentation/work/WorkSection.jsx');
const workCss = read('src/modules/home/presentation/work/work.css');
const contact = read('src/modules/contact/presentation/ContactSection.jsx');
const contactCss = read('src/modules/contact/presentation/contact.css');

test('the crew has a set place in two chapters: Aero at Projects, Dash at Contact (trial, 2026-12-28)', () => {
  assert.match(work, /<CrewPerch who="aero" expression="analyzing" className="work-crew" \/>/);
  assert.match(contact, /\{crew && <CrewPerch who="dash" expression="pointing" className="contact-crew" \/>\}/);
  assert.match(contact, /crew = false,/, 'other pages that reuse the contact chapter stay as they were');
  assert.match(read('src/modules/home/presentation/HomePage.jsx'), /<ContactSection crew \/>/);
  for (const page of ['src/pages/contact/ContactPage.jsx', 'src/pages/projects/ProjectsPage.jsx']) {
    assert.doesNotMatch(read(page), /<ContactSection[^>]*\bcrew\b/, `${page} has no perch`);
  }
});

test('a perch is decoration: silent, unclickable, out of the flow and only where there is room', () => {
  assert.match(perch, /aria-hidden="true"/);
  assert.doesNotMatch(perch, /onClick|<button|tabIndex/);
  assert.match(css, /^\.crew-perch \{ display: none; \}/m, 'absent on phones and tablets');
  const desktop = css.slice(css.indexOf('@media (min-width: 1024px)'), css.indexOf('.crew-perch__body {'));
  assert.match(desktop, /position: absolute;/);
  assert.match(desktop, /pointer-events: none;/);
  assert.match(workCss, /\.work-crew \{[^}]*bottom: 0;/, 'Aero stays above the chapter line');
  assert.match(workCss, /\.work-chapter \.ui-chapter__rule \{ position: relative; flex: 0 0 6rem; \}/, 'the line is as wide as he is, so he never stands on the label');
  assert.match(contactCss, /\.contact-crew \{[^}]*bottom: 100%;/, 'Dash stands on the form card');
  assert.match(contactCss, /\.contact-reviews \+ \.contact-grid \.contact-crew \{ display: none; \}/, 'client reviews take the space first');
});

test('a perch arrives once, moves opacity and transform only, and stands still under reduced motion', () => {
  assert.match(perch, /useState\('static'\)/, 'visible in the pre-rendered HTML');
  assert.match(perch, /prefers-reduced-motion: reduce/);
  assert.doesNotMatch(css, /animation|infinite|@keyframes/, 'no loop of its own');
  const moving = css.slice(css.indexOf("[data-arrival='here']"), css.indexOf('@media (prefers-reduced-motion'));
  for (const [, prop] of moving.matchAll(/^\s+([a-z-]+) var\(--dur|^\s+([a-z-]+) \d+ms/gm)) if (prop) assert.ok(['opacity', 'transform'].includes(prop));
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{\s*\.crew-perch \.crew-perch__body \{ opacity: 1; transform: none; transition: none; \}/);
});

test('eyes follow a mouse only, only while the perch is on screen, and never leave the face screen', () => {
  assert.match(perch, /\(hover: hover\) and \(pointer: fine\)/);
  assert.match(perch, /if \(canFollow\) window\.addEventListener\('pointermove', onMove, \{ passive: true \}\)/);
  assert.match(perch, /\} else \{\s*stopFollowing\(\);/, 'the listener goes when the perch leaves the screen');
  assert.match(perch, /requestAnimationFrame\(look\)/, 'at most one update a frame');
  assert.match(perch, /GAZE_X = 9;[\s\S]*GAZE_Y = 7;/);
  assert.match(mascotCss, /\.mascot-gaze \{\s*transform: translate\(var\(--look-x, 0\), var\(--look-y, 0\)\);/, 'centred unless a perch sets it, so the hero crew is unchanged');
  for (const file of ['Dash', 'Aero']) assert.match(read(`src/shared/mascots/${file}.jsx`), /<g className="mascot-gaze"><Eyes /);
});
