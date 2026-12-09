import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (file) => readFileSync(resolve(file), 'utf8');

test('HomePage follows the approved post-hero portfolio sequence', () => {
  const homePage = read('src/modules/home/presentation/HomePage.jsx');

  const markers = [
    '<Hero',
    '<AboutSection',
    '<WorkSection',
    '<Services',
    '<SolutionsSection',
    '<CertificationsSection',
    '<HowIBuild',
    '<ContactSection',
  ];

  const positions = markers.map((marker) => homePage.indexOf(marker));
  assert.ok(positions.every((position) => position >= 0), 'every active portfolio section is mounted');
  assert.deepEqual([...positions].sort((a, b) => a - b), positions, 'sections remain in portfolio order');
  assert.doesNotMatch(homePage, /<ThesisSection/, 'the previous thesis section is not in the portfolio flow');
  assert.doesNotMatch(homePage, /<ClientStory/, 'the thesis story is not presented as a portfolio testimonial');
});

test('portfolio sections are honest, accessible, and motion-addressable', () => {
  const certifications = read('src/modules/home/presentation/certifications/CertificationsSection.jsx');

  assert.match(certifications, /<section/, 'certifications must be a semantic section');
  assert.match(certifications, /aria-labelledby=/, 'certifications must have an accessible heading relationship');
  assert.match(certifications, /data-section=/, 'certifications must expose a navigation section hook');
  assert.match(certifications, /CERTIFICATION_RECORDS/);
  assert.match(certifications, /CERTIFICATIONS_TEXT\.kinds\[record\.category\]/, 'achievements are woven into the one list, labelled by kind');
  assert.doesNotMatch(certifications, /Professional certifications|Personal excellence/, 'no separate achievements block');
  assert.doesNotMatch(certifications, /placeholder|coming soon/i, 'certifications should render real archive content');
  assert.match(certifications, /data-motion=/, 'certifications must declare its subject motion');

  assert.doesNotMatch(read('src/modules/home/presentation/HomePage.jsx'), /TestimonialsSection/);
});

test('section motion reveals each section once, on tokens, with a reduced-motion path', () => {
  const jsx = read('src/shared/motion/SectionReveal.jsx');
  const css = read('src/shared/motion/section-motion.css');

  assert.match(jsx, /IntersectionObserver/);
  assert.match(jsx, /observer\.disconnect\(\);\s*\}/, 'reveal happens once: the observer disconnects after the first entry');
  assert.match(jsx, /prefers-reduced-motion/);
  assert.match(jsx, /data-reveal=\{state\}/, 'state rides on a data attribute so the pre-rendered HTML stays visible');
  assert.doesNotMatch(jsx, /subject|SECTION_SUBJECTS/, 'per-subject choreography is gone');
  assert.match(css, /\.section-reveal\[data-reveal='visible'\] \{[\s\S]*?600ms var\(--ease-out-expo\)/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.doesNotMatch(css, /#[0-9a-fA-F]{3,8}|cubic-bezier|will-change/, 'tokens only');
});

test('the projects archive is static: no gallery scrubbing or wheel gestures', () => {
  const jsx = read('src/pages/projects/ProjectsPage.jsx');

  assert.doesNotMatch(jsx, /from 'animejs'/, 'no Anime.js gallery transition');
  assert.doesNotMatch(jsx, /WHEEL_GESTURE_GAP|DWELL|reveal: '/, 'no wheel-driven reveals');
  assert.match(jsx, /const archive = visible\.filter\(\(project\) => project !== featured\);/, 'the grid is every visible record except the featured one');
});

