import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { HERO_TEXT } from '../src/core/constants/hero/heroText.js';

const read = (p) => readFileSync(resolve(p), 'utf-8');

test('HeroContent presents the approved punchline and conversion paths, primary CTA first', () => {
  const content = read('src/modules/home/presentation/hero/HeroContent.jsx');

  assert.equal(HERO_TEXT.title.prefix, 'I build mobile apps that');
  assert.equal(HERO_TEXT.title.highlight, 'hold together.');
  assert.equal(HERO_TEXT.actions.seeWork, 'See My Work');
  assert.equal(HERO_TEXT.actions.letPlan, "Let's Work Together");

  assert.ok(content.includes('HERO_TEXT.kicker'), 'References the kicker');
  assert.ok(content.includes('HERO_TEXT.title.prefix'), 'References hero punchline lead');
  assert.ok(content.includes('HERO_TEXT.title.highlight'), 'References hero punchline accent');
  assert.ok(content.includes('HERO_TEXT.description'), 'References the description');
  assert.ok(content.includes('HERO_TEXT.actions.seeWork'), 'References work CTA');
  assert.ok(content.includes('HERO_TEXT.actions.letPlan'), 'References planning CTA');
  assert.ok(content.includes('href="#projects"'), 'Work CTA targets the projects sequence');
  assert.ok(content.includes('href="#contact"'), 'Planning CTA targets contact');
  assert.ok(content.indexOf('variant="glossy"') < content.indexOf('variant="outline"'), 'Primary CTA comes first');
  assert.match(content, /<h1 id="hero-title"/, 'Heading keeps the id the section is labelled by');
  assert.ok(!/HERO_TEXT\.socials|react-icons/.test(content), 'Socials left the hero (header and footer carry them)');
});

test('Hero uses the mascot crew as its visual and routes Dash, the primary mascot, to the Welcome Center', () => {
  const hero = read('src/modules/home/presentation/hero/Hero.jsx');

  assert.match(hero, /from '\.\.\/\.\.\/\.\.\/\.\.\/shared\/mascots\/index\.js'/);
  assert.match(hero, /hero-crew__button[\s\S]*?<Dash\s[^>]*expression="pointing"/, 'Dash, the primary mascot, leads and opens the Welcome Center');
  assert.match(hero, /<Aero\s[^>]*expression="happy"/);
  assert.match(hero, /aria-labelledby="hero-title"/);
  assert.match(hero, /<button type="button" className="hero-crew__button" aria-label=\{HERO_TEXT\.crew\.aria\}/);
  assert.match(hero, /WELCOME_OPEN_EVENT/, 'Dash opens the Welcome Center through the shared event');
  assert.ok(!/HeroVisual|LoopVideo|HERO_GLOBE_VIDEO|marquee|orbitVisual/.test(hero), 'Globe, arcs and marquee are gone');
  assert.match(hero, /<section className="hero" aria-labelledby="hero-title">/, 'No intro hand-off states: the hero enters on load');
});

test('HeroProof renders the profile facts and the shipped-apps strip from data', () => {
  const proof = read('src/modules/home/presentation/hero/HeroProof.jsx');
  const data = read('src/data/shippedApps.js');

  assert.equal(HERO_TEXT.facts.length, 4);
  assert.deepEqual(HERO_TEXT.facts.map((f) => f.label), ['Role', 'Base', 'Local time', 'Availability']);
  const apps = [...data.matchAll(/name: '([^']+)', icon: assetPath\('(\/assets\/logos\/[a-z-]+\.webp)'\)/g)];
  assert.ok(apps.length >= 7, 'Seven shipped apps or more, each with a name and a webp icon through assetPath()');
  for (const [, , icon] of apps) assert.ok(existsSync(resolve(`public${icon}`)), `${icon} exists`);

  assert.match(proof, /<dl className="hero-facts" aria-label=\{HERO_TEXT\.aria\.facts\}/);
  assert.match(proof, /HERO_TEXT\.facts\.map/);
  assert.match(proof, /shippedApps\.map/);
  assert.match(proof, /alt=\{app\.name\}/, 'Icons are named for assistive tech');
  assert.match(proof, /loading="lazy"/);
  assert.ok(!/['"][A-Z][a-z]+ [a-z]+['"]/.test(proof.replace(/className="[^"]*"/g, '')), 'No literal copy in JSX');
});

test('hero.css follows the theme, uses tokens only, and animates transform/opacity', () => {
  const css = read('src/modules/home/presentation/hero/hero.css');

  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(css), 'No hex colors');
  assert.ok(!/color-scheme:\s*dark|data-theme/.test(css), 'No forced-dark stage');
  assert.ok(!/heroArcTextSweep|heroMarqueeSweep|hero-globe|mask-image|filter:\s*blur/.test(css), 'v1 hero effects removed');
  assert.match(css, /\.hero-title__mark\s*\{[\s\S]*?background:\s*var\(--pastel-lime\)/, 'Lime pill highlight');
  assert.match(css, /\.hero-crew__button:focus-visible\s*\{[\s\S]*?outline:/, 'Visible focus on the crew button');
  assert.match(css, /@media \(min-width: 1024px\)[\s\S]*grid-template-areas: 'dash content aero'/, 'Crew flanks the headline on desktop');
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  const keyframes = css.match(/@keyframes[\s\S]*?\}\s*\}/g) ?? [];
  for (const block of keyframes) {
    const props = [...block.matchAll(/^\s*([a-z-]+):/gm)].map((m) => m[1]);
    assert.ok(props.every((p) => ['opacity', 'transform'].includes(p)), `keyframes animate transform/opacity only: ${props}`);
  }
});

test('HomePage mounts the sections directly, with no intro state', () => {
  const homePage = read('src/modules/home/presentation/HomePage.jsx');

  assert.ok(!/OpeningExperience|experienceState|useState|isSiteReady/.test(homePage), 'No intro, no hand-off state');
  assert.match(homePage, /<Hero \/>/);
  assert.match(homePage, /<WelcomeCenter \/>/, 'The Welcome Center mounts with the page');
});

test('each punchline word is its own highlight: two colours, with a gap when the headline wraps', () => {
  const content = read('src/modules/home/presentation/hero/HeroContent.jsx');
  const css = read('src/modules/home/presentation/hero/hero.css');
  assert.match(content, /HERO_TEXT\.title\.highlight\.split\(' '\)/, 'words come from the constant, not literals');
  assert.match(content, /hero-title__mark hero-title__mark--\$\{index \+ 1\}/);
  const mark = css.slice(css.indexOf('.hero-title__mark {'), css.indexOf('.hero-title__mark--2'));
  assert.match(mark, /display:\s*inline-block/, 'separate boxes, so two highlights never fuse');
  assert.match(mark, /margin-block:\s*0\.\d+em/, 'visible gap between highlights on consecutive lines');
  assert.match(mark, /background:\s*var\(--pastel-lime\)/);
  assert.match(css, /\.hero-title__mark--2 \{[^}]*background:\s*var\(--pastel-pink\)/, 'second word has its own colour');
});
