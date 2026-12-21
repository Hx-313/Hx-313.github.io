import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ABOUT_TEXT } from '../src/core/constants/about/aboutText.js';

const read = (p) => readFileSync(resolve(p), 'utf8');

test('ABOUT_TEXT keeps the approved headline, the pill sentence and the three stats', () => {
  assert.equal(ABOUT_TEXT.headline.lead, 'Mobile first, systems included,');
  assert.equal(ABOUT_TEXT.headline.soft, 'built to last.');
  assert.equal(ABOUT_TEXT.headline.combined, `${ABOUT_TEXT.headline.lead} ${ABOUT_TEXT.headline.soft}`);

  const pills = ABOUT_TEXT.spans.filter((part) => part.tone);
  assert.deepEqual(pills.map((p) => p.text), ['customer-facing apps', 'internal workflows', 'dashboards', 'connected systems']);
  assert.ok(pills.every((p) => ['lime', 'yellow', 'pink', 'sky', 'mint'].includes(p.tone)), 'pill tones are pastel roles');
  assert.equal(ABOUT_TEXT.spans.map((p) => p.text + (p.after ?? '')).join(''),
    'My work spans customer-facing apps, internal workflows, dashboards, and connected systems — always shaped around the way people actually use them.');

  assert.deepEqual(ABOUT_TEXT.stats.map((s) => [s.label, s.value]),
    [['Apps shipped', '15+'], ['Downloads', '100k+'], ['Connected systems built', '03']]);
  assert.match(ABOUT_TEXT.featured.product, /OnlineOrder\.pk \/ WOS/);
  assert.equal(ABOUT_TEXT.featured.href, '/projects/wos/');
  assert.equal(ABOUT_TEXT.chapter.index, '01');
});

test('AboutSection renders chapter, headline, pill sentence, copy, credit and stats from constants', () => {
  const jsx = read('src/modules/about/presentation/AboutSection.jsx');

  assert.match(jsx, /<section id="about" className="about" aria-labelledby="about-heading"/);
  assert.match(jsx, /<ChapterHeader index=\{ABOUT_TEXT\.chapter\.index\} label=\{ABOUT_TEXT\.chapter\.label\}/);
  assert.match(jsx, /<Heading id="about-heading" className="ui-chapter-title">/, 'heading tag is configurable for /about');
  assert.match(jsx, /ABOUT_TEXT\.headline\.lead/);
  assert.match(jsx, /ABOUT_TEXT\.spans\.map/);
  assert.match(jsx, /about-pill--\$\{part\.tone\}/);
  assert.match(jsx, /className="about-pill-group"[\s\S]*?\{part\.after\}/, 'punctuation stays glued to its pill');
  assert.match(jsx, /ABOUT_TEXT\.paragraphs\.map/);
  assert.match(jsx, /<Link to=\{ABOUT_TEXT\.featured\.href\} className="about-signal-closing">/);
  assert.match(jsx, /ABOUT_TEXT\.credit\.name/);
  assert.match(jsx, /ABOUT_TEXT\.credit\.title/);
  assert.match(jsx, /<dl className="about-stats" aria-label=\{ABOUT_TEXT\.aria\.stats\}>/);
  assert.ok(!/IntersectionObserver|requestAnimationFrame|useState/.test(jsx), 'no count-up script; the numbers are static');
  assert.ok(!/>[A-Z][a-z]+ [a-z]+</.test(jsx), 'no literal copy in JSX');
});

test('about.css uses tokens only and reads in both themes', () => {
  const css = read('src/modules/about/presentation/about.css');

  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(css), 'no hex colors');
  assert.ok(!/var\(--(ref|color|ithx)-/.test(css), 'roles only, no reference or v1 tokens');
  assert.match(css, /scroll-margin-top:\s*var\(--header-offset/);
  for (const tone of ['sky', 'yellow', 'pink', 'lime']) {
    assert.match(css, new RegExp(`\\.about-pill--${tone} \\{ background: var\\(--pastel-${tone}\\); \\}`));
  }
  assert.match(css, /\.about-pill\s*\{[\s\S]*?color: var\(--on-pastel\)/, 'pill text uses the on-pastel role');
  assert.match(css, /\.about-stats\s*\{[\s\S]*?background: var\(--surface-raised\)/);
  assert.match(css, /\.about-signal-closing:focus-visible/);
  assert.match(css, /@media \(min-width: 768px\)[\s\S]*\.about-grid\s*\{[\s\S]*grid-template-columns: minmax\(0, 1\.2fr\)/, 'copy and stats sit side by side from 768px');
  assert.ok(!/@keyframes/.test(css), 'no animation in the section itself (SectionReveal handles entry)');
});

test('About offers the CV: See CV opens the CV site, Download CV serves the PDF from public/cv', async () => {
  const { cvLinks } = await import('../src/core/constants/links.js');
  const { ABOUT_TEXT } = await import('../src/core/constants/about/aboutText.js');
  const { existsSync } = await import('node:fs');
  const section = readFileSync('src/modules/about/presentation/AboutSection.jsx', 'utf8');

  assert.equal(cvLinks.view, 'https://cv-github-io-nine.vercel.app/');
  assert.match(cvLinks.download, /^\/cv\/.+\.pdf$/);
  assert.ok(existsSync(`public${cvLinks.download}`), 'run npm run cv:pdf to create the PDF');
  assert.equal(ABOUT_TEXT.cv.view.label, 'See Profile');
  assert.equal(ABOUT_TEXT.cv.download.label, 'Download PDF');
  assert.match(section, /href=\{cvLinks\.view\} external/);
  assert.match(section, /href=\{assetPath\(cvLinks\.download\)\}/);
  assert.match(section, /download=\{cvLinks\.downloadName\}/);
  assert.match(section, /aria-label=\{ABOUT_TEXT\.cv\.view\.aria\}/);
});
