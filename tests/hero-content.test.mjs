import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { HERO_TEXT } from '../src/core/constants/hero/heroText.js';

const read = (p) => readFileSync(resolve(p), 'utf-8');

test('HeroContent presents the approved punchline and conversion paths, primary CTA first', () => {
  const content = read('src/modules/home/presentation/hero/HeroContent.jsx');

  assert.equal(HERO_TEXT.title.prefix, 'I build mobile apps and commerce software that hold up under');
  assert.equal(HERO_TEXT.title.highlight, 'real use.');
  assert.equal(HERO_TEXT.title.combined, `${HERO_TEXT.title.prefix} ${HERO_TEXT.title.highlight}`);
  assert.equal(HERO_TEXT.title.highlight.split(' ').length, 2, 'two words, so each gets its own colour');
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
  assert.match(hero, /hero-crew__button[\s\S]*?<Dash\s[^>]*pose="pointing"/, 'Dash, the primary mascot, leads and opens the Welcome Center');
  assert.match(hero, /<Aero\s[^>]*expression=\{crewMood\(chat, chatIndex, 'aero', 'happy'\)\}/, 'Aero is happy unless a line says otherwise');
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
  // Desktop: the headline spans the stage; the crew flank the description, buttons and numbers below it.
  const desktop = css.slice(css.indexOf('@media (min-width: 1024px)'));
  assert.match(desktop, /grid-template-areas:[\s\S]*?'title title title'[\s\S]*?'dash description aero'[\s\S]*?'dash actions aero'[\s\S]*?'dash kpis aero'/, 'Headline full width, crew flank the rows below');
  assert.match(desktop, /\.hero-content \{ display: contents; \}/, 'Content children sit on the stage grid');
  assert.match(desktop, /\.hero-title \{ grid-area: title; max-width: none; \}/, 'Headline is not capped to a narrow column');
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

test('the hero says who is speaking and backs the claim with key numbers', async () => {
  const { ABOUT_TEXT } = await import('../src/core/constants/about/aboutText.js');
  const content = read('src/modules/home/presentation/hero/HeroContent.jsx');
  const css = read('src/modules/home/presentation/hero/hero.css');

  assert.equal(HERO_TEXT.intro.name, ABOUT_TEXT.credit.name, 'one source for the name');
  assert.deepEqual(
    HERO_TEXT.kpis.slice(0, 3).map((kpi) => [kpi.id, kpi.label, kpi.value]),
    ABOUT_TEXT.stats.map((stat) => [stat.id, stat.label, stat.value]),
    'hero numbers are the About stats, so they cannot disagree',
  );
  const packageCount = (read('src/data/packages.js').match(/^\s+kind: 'package',/gm) || []).length;
  assert.equal(Number(HERO_TEXT.kpis.find((kpi) => kpi.id === 'packages').value), packageCount, 'package count matches packages.js');

  assert.ok(content.indexOf('hero-intro') < content.indexOf('hero-kicker'), 'name comes before the role and the claim');
  assert.match(content, /\{HERO_TEXT\.intro\.lead\} <strong>\{HERO_TEXT\.intro\.name\}<\/strong>/);
  assert.ok(content.indexOf('hero-actions') < content.indexOf('hero-kpis'), 'numbers sit right under the buttons');
  assert.match(content, /<dl className="hero-kpis" aria-label=\{HERO_TEXT\.aria\.kpis\}/);
  assert.match(content, /HERO_TEXT\.kpis\.map/);
  assert.match(css, /\.hero-kpis \{[^}]*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/, '2×2 on phones');
  assert.match(css, /@media \(min-width: 600px\) \{\s*\.hero-kpis \{\s*grid-template-columns: repeat\(4/, 'one row from 600px');
});

test('every hero number links to the work that proves it (owner, 2026-12-23)', async () => {
  const { siteLinks } = await import('../src/core/constants/links.js');
  const content = read('src/modules/home/presentation/hero/HeroContent.jsx');
  const css = read('src/modules/home/presentation/hero/hero.css');

  for (const kpi of HERO_TEXT.kpis) {
    assert.ok(kpi.href, `${kpi.id} carries a receipt link`);
    assert.ok(kpi.href.startsWith('/') || kpi.external, `${kpi.id} marks an off-site receipt as external`);
  }
  assert.equal(HERO_TEXT.kpis.find((kpi) => kpi.id === 'systems').href, '/projects/wos/');
  assert.equal(HERO_TEXT.kpis.find((kpi) => kpi.id === 'packages').href, siteLinks.github);

  assert.match(content, /className="hero-kpi__link"\s+href=\{kpi\.href\}/);
  assert.match(content, /target=\{kpi\.external \? '_blank' : undefined\}/);
  assert.match(content, /rel=\{kpi\.external \? 'noopener noreferrer' : undefined\}/);
  assert.match(content, /HERO_TEXT\.aria\.kpiEvidence/, 'the link says where it goes, from constants');

  assert.match(css, /\.hero-kpi \{\s*position: relative;/, 'the tile anchors the link');
  // The link's own box must be the tile, not an ::after overlay: the QA script measures the
  // element, so an overlay leaves it a 75×16 target and fails the 44px rule (2026-12-10).
  assert.match(css, /\.hero-kpi__link \{\s*position: absolute;\s*inset: 0;/, 'the link is the whole tile');
  assert.ok(!/\.hero-kpi__link::after/.test(css), 'no pseudo-element overlay');
  assert.match(css, /\.hero-kpi:has\(\.hero-kpi__link:focus-visible\) \{[\s\S]*?var\(--focus-ring\)/, 'visible focus');
});

test('Dash and Aero introduce the owner in speech bubbles, cheaply and accessibly', async () => {
  const { ABOUT_TEXT } = await import('../src/core/constants/about/aboutText.js');
  const { crewBubble, crewMood, holdFor, CREW_CHAT_STATIC } = await import('../src/modules/home/presentation/hero/useCrewChat.js');
  const hero = read('src/modules/home/presentation/hero/Hero.jsx');
  const hook = read('src/modules/home/presentation/hero/useCrewChat.js');
  const css = read('src/modules/home/presentation/hero/hero.css');
  const { chat } = HERO_TEXT.crew;

  // A squabble, not a ping-pong script: both speak, and each of them gets to go twice in a row somewhere.
  const faces = { dash: ['idle', 'happy', 'focused', 'executing', 'pointing'], aero: ['idle', 'happy', 'thinking', 'analyzing', 'pointing'] };
  const other = (who) => (who === 'dash' ? 'aero' : 'dash');
  for (const line of chat) {
    assert.ok(line.who in faces, 'spoken by Dash or Aero');
    assert.ok(line.text.length <= 42, `short enough for a bubble: ${line.text}`);
    assert.ok(faces[line.who].includes(line.mood), `${line.who} has a "${line.mood}" face`);
    assert.ok(faces[other(line.who)].includes(line.listener), `${other(line.who)} has a "${line.listener}" face`);
  }
  assert.equal(chat[0].who, 'dash', 'Dash opens');
  for (const who of ['dash', 'aero']) {
    assert.ok(chat.some((line, i) => i > 0 && line.who === who && chat[i - 1].who === who), `${who} speaks twice in a row somewhere`);
  }
  assert.ok(holdFor('Too slow.') < holdFor('He replies in about two hours.'), 'a jab clears faster than a sentence');
  assert.equal(crewMood(chat, 1, 'aero', 'happy'), chat[1].mood, 'the speaker wears the line\'s mood');
  assert.equal(crewMood(chat, 1, 'dash', 'pointing'), chat[1].listener, 'the other one reacts');
  assert.equal(crewMood(chat, -1, 'dash', 'pointing'), 'pointing', 'default face when nobody speaks');
  assert.equal(crewMood(chat, CREW_CHAT_STATIC, 'aero', 'happy'), 'happy', 'default face under reduced motion');
  assert.ok(chat[0].text.includes(ABOUT_TEXT.credit.name), 'the first line says the name');
  for (const stat of ABOUT_TEXT.stats.slice(0, 2)) {
    assert.ok(chat.some((line) => line.text.includes(stat.value)), `quotes the real ${stat.id} number`);
  }

  // Which bubble shows what, for each step of the conversation.
  assert.deepEqual(crewBubble(chat, -1, 'dash'), { text: '', visible: false }, 'nobody speaks before the first line');
  assert.deepEqual(crewBubble(chat, 0, 'dash'), { text: chat[0].text, visible: true });
  assert.deepEqual(crewBubble(chat, 1, 'dash'), { text: chat[0].text, visible: false }, 'keeps its text while fading out');
  assert.deepEqual(crewBubble(chat, 1, 'aero'), { text: chat[1].text, visible: true });
  assert.deepEqual(crewBubble(chat, CREW_CHAT_STATIC, 'aero'), { text: chat[1].text, visible: true }, 'reduced motion: opening lines, no cycling');

  assert.match(hero, /<span className=\{`hero-bubble hero-bubble--\$\{who\}`\} data-visible=\{visible\} aria-hidden="true">/, 'decorative: the facts are real text in the hero');
  assert.match(hero, /<span className="hero-bubble__line" key=\{text\}>/, 'a follow-up line from the same speaker pops in again');
  assert.match(hero, /useCrewChat\(stageRef, chat\)/);
  assert.match(css, /prefers-reduced-motion: reduce[\s\S]*\.hero-bubble__line \{ animation: none; \}/);
  assert.match(hook, /prefers-reduced-motion: reduce/);
  assert.match(hook, /new IntersectionObserver/, 'stops when the hero is off screen');
  assert.match(hook, /visibilitychange/, 'stops in a background tab');
  assert.ok(!/setInterval/.test(hook), 'no free-running interval');
  const outsideEffect = hook.slice(0, hook.indexOf('useEffect(() => {'));
  assert.ok(!/window\.|document\./.test(outsideEffect), 'browser APIs only inside the effect (SSR-safe)');
  const bubbleRule = css.match(/\.hero-bubble \{[^}]*\}/)[0];
  assert.match(bubbleRule, /transition:\s*opacity[^;]*,\s*transform[^;]*;/, 'only opacity and transform move');
  assert.match(css, /prefers-reduced-motion: reduce[\s\S]*\.hero-bubble \{ transition: none; \}/);
});

test('the hero headline arrives word by word at reading pace (hero only; owner, 2026-12-23)', async () => {
  const { wordDelays, readTime } = await import('../src/modules/home/presentation/hero/headlinePace.js');
  const content = read('src/modules/home/presentation/hero/HeroContent.jsx');
  const css = read('src/modules/home/presentation/hero/hero.css');

  const words = HERO_TEXT.title.combined.split(' ');
  const delays = wordDelays(words);
  assert.equal(delays.length, words.length, 'one delay per word');
  assert.ok(delays[0] <= 200, 'the first word shows almost at once');
  assert.ok(delays.every((delay, i) => i === 0 || delay > delays[i - 1]), 'words arrive in order');
  assert.ok(readTime('commerce') > readTime('I'), 'a long word holds longer than a short one');
  assert.ok(readTime('use.') > readTime('use'), 'a full stop adds a pause');
  const perWord = (delays.at(-1) - delays[0]) / (words.length - 1);
  assert.ok(perWord >= 200 && perWord <= 320, `about four words a second, got ${Math.round(perWord)}ms a word`);
  assert.ok(delays.at(-1) < 4000, 'the whole headline is up within four seconds');

  assert.match(content, /wordDelays\(\[\.\.\.prefixWords, \.\.\.highlightWords\]\)/, 'timed from the copy, not literals');
  assert.match(content, /<h1 id="hero-title" className="hero-title" aria-label=\{HERO_TEXT\.title\.combined\}>\s*<span aria-hidden="true">/, 'assistive tech reads the sentence whole');
  assert.match(content, /className="hero-title__word" style=\{revealAt\(index\)\}/);
  assert.match(content, /hero-title__mark--\$\{index \+ 1\} hero-title__word/, 'the highlights take part in the reveal');

  const word = css.slice(css.indexOf('.hero-title__word {'), css.indexOf('@keyframes hero-word'));
  assert.match(word, /animation: hero-word [^;]* backwards;/, 'hidden only while waiting, visible if animation is off');
  assert.match(word, /animation-delay: var\(--word-delay, 0ms\)/);
  assert.match(css, /@keyframes hero-word \{\s*from \{ opacity: 0; transform: translateY\([^)]+\); \}\s*\}/, 'opacity and transform only, no end state');
  const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
  assert.match(reduced, /\.hero-title__word \{ animation: none; \}/, 'reduced motion shows the headline at once');
  // Every other headline stays still: the reveal class lives in the hero only.
  assert.ok(!/hero-word|__word/.test(read('src/shared/ui/ui.css')), 'chapter titles are not animated');
});
