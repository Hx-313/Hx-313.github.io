import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const read = (p) => fs.readFileSync(path.resolve(p), 'utf8');
const jsx = read('src/modules/home/presentation/header/SiteHeader.jsx');
const css = read('src/modules/home/presentation/header/header.css');
const homeCss = read('src/modules/home/presentation/home.css');

test('HEADER_TEXT carries the five pills, the email and the menu copy', async () => {
  const { HEADER_TEXT } = await import('../src/core/constants/navigation/headerText.js');
  const { contactLinks } = await import('../src/core/constants/links.js');

  assert.deepEqual(
    HEADER_TEXT.navItems.map((item) => [item.id, item.label, item.href]),
    [
      ['top', 'Overview', '/'],
      ['about', 'About', '/about/'],
      ['projects', 'Projects', '/projects/'],
      ['capabilities', 'Capabilities', '/#services'],
      ['contact', 'Contact', '/contact/'],
    ]
  );
  for (const item of HEADER_TEXT.navItems) {
    assert.equal(typeof item.section, 'string', `${item.id} names the home section it watches`);
    assert.ok(Array.isArray(item.routes), `${item.id} lists the routes that mark it active`);
  }
  assert.equal(HEADER_TEXT.email.mailto, contactLinks.email);
  assert.equal(`mailto:${HEADER_TEXT.email.address}`, contactLinks.email, 'the shown address matches the mailto link');
  assert.equal(HEADER_TEXT.cta.href, '/contact/');
  assert.match(HEADER_TEXT.aria.brand, /^ITHX/, 'the logo link is named for the ITHX brand');
  assert.ok(HEADER_TEXT.aria.openMenu && HEADER_TEXT.aria.closeMenu && HEADER_TEXT.aria.mainNav);
  assert.ok(Object.isFrozen(HEADER_TEXT.navItems));
});

test('SiteHeader renders the ITHX logo, pill nav, theme toggle and the copy-email pill from constants', () => {
  assert.match(jsx, /HEADER_TEXT\.navItems/);
  assert.match(jsx, /className="site-brand" aria-label=\{HEADER_TEXT\.aria\.brand\}[^\n]*\n\s*<BrandLogo size="sm" decorative \/>/, 'the brand link shows the ITHX logo');
  assert.match(jsx, /<Pill as="nav" className="site-nav" aria-label=\{HEADER_TEXT\.aria\.mainNav\}>/, 'the nav is an outlined Pill');
  assert.match(jsx, /<ThemeToggle theme=\{theme\} onChange=\{setTheme\} \/>/);
  assert.match(jsx, /<CopyEmail address=\{HEADER_TEXT\.email\.address\} mailto=\{HEADER_TEXT\.email\.mailto\} variant="ink"/, 'desktop copy button is the ink variant');
  assert.match(jsx, /aria-current=\{isActive \? 'page' : undefined\}/, 'active pill is announced');
  assert.match(jsx, /IntersectionObserver/, 'home scroll-spy uses IntersectionObserver');
  assert.match(jsx, /prefers-reduced-motion/, 'same-page scrolling honours reduced motion');
  assert.ok(!/ithx-logo|status-live-dot|sysTime|navGroups|mobile-nav-drawer/.test(jsx), 'logo image, beacon, clock, dropdown groups and drawer are gone');
  assert.ok(!/>[A-Z][a-z]+ [a-z]+</.test(jsx), 'no literal copy in JSX');
});

test('SiteHeader menu panel is a disclosure that closes on Escape, outside taps and navigation', () => {
  assert.match(jsx, /aria-expanded=\{isMenuOpen\}/);
  assert.match(jsx, /aria-controls="site-menu"/);
  assert.match(jsx, /id="site-menu" className="site-menu" hidden=\{!isMenuOpen\}/);
  assert.match(jsx, /event\.key === 'Escape'/);
  assert.match(jsx, /document\.addEventListener\('pointerdown'/);
  assert.match(jsx, /setIsMenuOpen\(false\);\s*\}, \[location\.pathname, location\.hash\]\)/, 'route change closes the menu');
  assert.match(jsx, /site-menu__cta/, 'the menu carries the Start a project CTA');
  assert.match(jsx, /to=\{HEADER_TEXT\.cta\.href\}/);
});

test('header.css is sticky, on tokens, and collapses to the menu button under 900px', () => {
  assert.match(css, /\.site-header \{[\s\S]*?position: sticky/);
  assert.match(css, /z-index: var\(--z-header\)/);
  assert.match(css, /--header-offset: 84px/, 'sections scroll under the header by this offset');
  assert.match(css, /\.site-nav__link\.is-active \{\s*background: var\(--surface-inverse\);\s*color: var\(--on-surface-inverse\);/);
  assert.match(read('src/shared/ui/ui.css'), /\.ui-brand \{[\s\S]*?background: var\(--brand-plate\)/, 'the logo sits on the brand plate');
  assert.match(css, /@media \(max-width: 899px\) \{[\s\S]*?\.site-nav,[\s\S]*?display: none;[\s\S]*?\.site-menu-toggle \{\s*display: inline-flex;/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.ok(!/#[0-9a-fA-F]{3,8}\b/.test(css), 'no raw hex');
  assert.ok(!/var\(--(ref|color|ithx)-/.test(css), 'no reference or legacy tokens');
  assert.ok(!/backdrop-filter|color-mix/.test(css), 'no frosted glass');
  const remOutsideType = css.split('\n').filter((line) => /\d(\.\d+)?rem/.test(line) && !/font-size|letter-spacing|gap: 0\.55rem/.test(line));
  assert.deepEqual(remOutsideType, [], 'spacing comes from --space-* tokens');
});

test('home.css no longer styles the header, the theme toggle or the intro shell', () => {
  assert.ok(!/\.theme-toggle/.test(homeCss), 'theme toggle styles live in header.css');
  assert.ok(!/heroContentAssemble|site-experience/.test(homeCss), 'the intro shell and its keyframe are gone');
  assert.match(homeCss, /\.home-page > main \{\s*position: relative;\s*\}/, 'page content paints above the fixed ambient background');
});

test('every standalone control is a full 44px target at every width (QA lists anything smaller)', () => {
  const rule = (source, selector) => {
    const at = source.indexOf(`${selector} {`);
    assert.ok(at >= 0, `${selector} has a rule`);
    return source.slice(at, source.indexOf('}', at));
  };
  const ui = read('src/shared/ui/ui.css');
  const targets = [
    [css, '.site-nav__link'],
    [css, '.site-header .theme-toggle button'],
    [ui, '.ui-button--sm'],
    [ui, '.ui-card__link'],
    [read('src/pages/projects/projects-page.css'), '.archive-filter__option'],
    [read('src/pages/hire/hire-page.css'), '.hire-build__proof'],
  ];
  for (const [source, selector] of targets) assert.match(rule(source, selector), /min-height: 44px;/, `${selector} is at least 44px tall`);
  assert.match(rule(targets[4][0], '.archive-filter__option'), /min-width: 44px;/, 'the shortest filter label is still 44px wide');
  assert.ok(!/min-height: 3\dpx/.test(css + ui), 'no control in the header or the shared kit is set below 44px');
  assert.match(read('scripts/qa.mjs'), /b\.width < 44 \|\| b\.height < 44/, 'QA still reports targets under 44px');
});
