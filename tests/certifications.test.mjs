import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { CERTIFICATION_RECORDS } from '../src/modules/home/presentation/certifications/certificationsData.js';
import { CERTIFICATIONS_TEXT } from '../src/core/constants/certifications/certificationsText.js';

const dir = 'src/modules/home/presentation/certifications';
const read = (p) => readFileSync(resolve(p), 'utf8');

test('certification records are immutable, complete, newest first, and professional only', () => {
  assert.ok(Object.isFrozen(CERTIFICATION_RECORDS));
  // Pruned from twelve (owner, 2026-12-23): the school-era achievements and the Google Cloud lab
  // are gone; the kind labels stay so an achievement can be woven back into the same list.
  assert.equal(CERTIFICATION_RECORDS.length, 4);
  assert.equal(new Set(CERTIFICATION_RECORDS.map((r) => r.id)).size, 4);
  assert.equal(CERTIFICATION_RECORDS[0].id, 'ibm-flutter-dart-mobile-apps');
  assert.equal(CERTIFICATION_RECORDS.at(-1).id, 'navttc-android-java-database');
  assert.equal(CERTIFICATION_RECORDS.filter((r) => r.category === 'professional').length, 4);
  assert.equal(CERTIFICATION_RECORDS.filter((r) => r.category === 'personal').length, 0, 'no school-era records');
  for (const record of CERTIFICATION_RECORDS) {
    assert.ok(record.title && record.issuer && record.date && record.issuerMark, `${record.id} is complete`);
    assert.ok(['verified', 'documented'].includes(record.status));
    assert.ok(record.category in CERTIFICATIONS_TEXT.kinds, `${record.id} category has a kind label`);
    assert.match(record.tone, /^(lime|yellow|pink|sky|mint|peach|periwinkle|aqua|coral)$/, `${record.id} mark tone`);
    assert.ok(record.document?.href.startsWith('/assets/certifications/'));
    assert.ok(existsSync(resolve(`public${record.document.href}`)), `${record.id} credential file exists`);
    assert.ok(!record.title.includes('/') && !record.issuer.includes('/'));
  }
});

test('every record has a thumbnail on disk for its card', () => {
  for (const record of CERTIFICATION_RECORDS) {
    assert.ok(record.preview.thumb.startsWith('/assets/certifications/thumbs/'), record.id + ' thumb path');
    assert.ok(existsSync(resolve('public' + record.preview.thumb)), record.id + ' thumbnail exists');
    assert.ok(record.preview.alt, record.id + ' preview alt');
  }
});

test('CertificationsSection renders one wall of credential cards from records and constants', () => {
  const jsx = read(dir + '/CertificationsSection.jsx');

  assert.match(jsx, /<section\s+id="certifications"\s+className="record"\s+aria-labelledby="certifications-heading"/);
  assert.match(jsx, /<ChapterHeader index=\{CERTIFICATIONS_TEXT\.chapter\.index\}/);
  assert.match(jsx, /<ol id=\{LIST_ID\} className="record-list" aria-label=\{CERTIFICATIONS_TEXT\.aria\.list\}/);
  assert.match(jsx, /src=\{assetPath\(record\.preview\.thumb\)\}[\s\S]*?alt=\{record\.preview\.alt\}[\s\S]*?loading="lazy"/, 'each card shows its certificate, lazily');
  assert.match(jsx, /<a\s+className="record-card__link"\s+href=\{record\.document\.href\}\s+target="_blank"\s+rel="noreferrer"/);
  assert.match(jsx, /record-card__mark--\$\{record\.tone\}/);
  assert.match(jsx, /CERTIFICATIONS_TEXT\.status\[record\.status\]/);
  assert.match(jsx, /CERTIFICATIONS_TEXT\.tally\(/);
  assert.ok(!existsSync(resolve(dir + '/CertificationCard.jsx')) && !existsSync(resolve(dir + '/CertificationRail.jsx')), 'card rail retired');
  assert.ok(!/IntersectionObserver|Verified|Documented|View credential/.test(jsx), 'no rail logic, no literal copy');
  assert.deepEqual(jsx.match(/<button[^>]*className="([^"]+)"/g)?.length, 1, 'one control only');
  assert.match(jsx, /<button type="button" className="record-more"/, 'the only control is the phone "show all" button (owner, 2026-12-09)');
});

test('certifications.css is a card wall on tokens with card states', () => {
  const css = read(dir + '/certifications.css');

  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(css), 'no hex colors');
  assert.ok(!/var\(--(ref|color|ithx)-/.test(css), 'roles only');
  assert.ok(!/\b\d*\.?\d+rem\b/.test(css.replace(/font-size:[^;]+;/g, '').replace(/scroll-margin-top:[^;]+;/g, '')), 'spacing from the --space scale');
  assert.match(css, /\.record-list\s*\{[\s\S]*?repeat\(auto-fill, minmax\(min\(280px, 100%\), 1fr\)\)/);
  assert.match(css, /\.record-card\s*\{[\s\S]*?background: var\(--surface-raised\)/);
  assert.match(css, /\.record-card__link::after\s*\{[\s\S]*?inset: 0/, 'whole card is the target');
  assert.match(css, /\.record-card:has\(\.record-card__link:focus-visible\)\s*\{[\s\S]*?var\(--focus-ring\)/);
  assert.match(css, /\.record-card__media img\s*\{[\s\S]*?object-fit: contain/, 'the whole certificate stays visible');
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.ok(!/overflow-x:\s*auto|scroll-snap/.test(css), 'no horizontal rail');
});

test('phones open with the newest four credentials and a button shows the rest', () => {
  const jsx = readFileSync(resolve('src/modules/home/presentation/certifications/CertificationsSection.jsx'), 'utf8');
  const css = readFileSync(resolve('src/modules/home/presentation/certifications/certifications.css'), 'utf8');

  // The button is dormant at four records (it renders only past PHONE_PREVIEW_COUNT) but the
  // collapse must keep working, because records get added back.
  assert.equal(CERTIFICATIONS_TEXT.showAll(12), 'Show all 12');
  assert.equal(CERTIFICATIONS_TEXT.tally(4, 0), '4 certifications', 'no "0 achievements" clause');
  assert.equal(CERTIFICATIONS_TEXT.tally(4, 2), '4 certifications · 2 achievements');
  assert.match(jsx, /export const PHONE_PREVIEW_COUNT = 4;/);
  assert.match(jsx, /<ol id=\{LIST_ID\} className="record-list"[^>]*data-expanded=\{expanded\}>/);
  assert.match(jsx, /className="record-more" aria-expanded="false" aria-controls=\{LIST_ID\} onClick=\{\(\) => setExpanded\(true\)\}>/);
  assert.match(jsx, /CERTIFICATIONS_TEXT\.showAll\(CERTIFICATION_RECORDS\.length\)/, 'the count comes from the records');
  assert.match(jsx, /li:nth-child\(\$\{PHONE_PREVIEW_COUNT \+ 1\}\) a`\)\?\.focus\(\)/, 'focus moves to the first newly shown credential');
  assert.match(css, /\.record-more \{\s*display: none;\s*\}/, 'no button from tablet up: every card shows');
  assert.match(css, /@media \(max-width: 767px\) \{\s*\.record-list\[data-expanded='false'\] > li:nth-child\(n \+ 5\) \{\s*display: none;/, 'only phones collapse the list');
});
