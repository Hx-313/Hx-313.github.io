import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { CERTIFICATION_RECORDS } from '../src/modules/home/presentation/certifications/certificationsData.js';
import { CERTIFICATIONS_TEXT } from '../src/core/constants/certifications/certificationsText.js';

const dir = 'src/modules/home/presentation/certifications';
const read = (p) => readFileSync(resolve(p), 'utf8');

test('certification records are immutable, complete, newest first, with achievements woven in', () => {
  assert.ok(Object.isFrozen(CERTIFICATION_RECORDS));
  assert.equal(CERTIFICATION_RECORDS.length, 12);
  assert.equal(new Set(CERTIFICATION_RECORDS.map((r) => r.id)).size, 12);
  assert.equal(CERTIFICATION_RECORDS[0].id, 'ibm-flutter-dart-mobile-apps');
  assert.equal(CERTIFICATION_RECORDS.at(-1).id, 'wifaq-ul-madaris-hifz');
  assert.equal(CERTIFICATION_RECORDS.filter((r) => r.category === 'professional').length, 5);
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

test('CertificationsSection renders one linked list from records and constants', () => {
  const jsx = read(`${dir}/CertificationsSection.jsx`);

  assert.match(jsx, /<section\s+id="certifications"\s+className="record"\s+aria-labelledby="certifications-heading"/);
  assert.match(jsx, /<ChapterHeader index=\{CERTIFICATIONS_TEXT\.chapter\.index\}/);
  assert.match(jsx, /<ol className="record-list" aria-label=\{CERTIFICATIONS_TEXT\.aria\.list\}>/);
  assert.match(jsx, /<a\s+className="record-row__link"\s+href=\{record\.document\.href\}\s+target="_blank"\s+rel="noreferrer"/);
  assert.match(jsx, /record-row__mark--\$\{record\.tone\}/);
  assert.match(jsx, /CERTIFICATIONS_TEXT\.status\[record\.status\]/);
  assert.ok(!existsSync(resolve(`${dir}/CertificationCard.jsx`)) && !existsSync(resolve(`${dir}/CertificationRail.jsx`)), 'card rail retired');
  assert.ok(!/<button|IntersectionObserver|Verified|Documented|View credential/.test(jsx), 'no controls, no literal copy');
});

test('certifications.css is an outlined list on tokens with row states', () => {
  const css = read(`${dir}/certifications.css`);

  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(css), 'no hex colors');
  assert.ok(!/var\(--(ref|color|ithx)-/.test(css), 'roles only');
  assert.ok(!/\b\d*\.?\d+rem\b/.test(css.replace(/font-size:[^;]+;/g, '').replace(/scroll-margin-top:[^;]+;/g, '')), 'spacing from the --space scale');
  assert.match(css, /\.record-list\s*\{[\s\S]*?background: var\(--surface-raised\)/);
  assert.match(css, /\.record-row__link::after\s*\{[\s\S]*?inset: 0/, 'whole row is the target');
  assert.match(css, /\.record-row:has\(\.record-row__link:focus-visible\)\s*\{[\s\S]*?var\(--focus-ring\)/);
  assert.match(css, /\.record-row:hover\s*\{[\s\S]*?background: var\(--surface-container\)/);
  assert.match(css, /@media \(min-width: 900px\)[\s\S]*'mark title issuer date action'/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.ok(!/overflow-x:\s*auto|scroll-snap/.test(css), 'no horizontal rail');
});
