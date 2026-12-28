import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (p) => readFileSync(resolve(p), 'utf8');
const size = (p) => statSync(resolve(p)).size;
// Everything a stylesheet sets inside its phone blocks.
const phoneCss = (p) => read(p).replaceAll('\r\n', '\n').split('@media (max-width: 767px) {').slice(1).map((part) => part.split('\n}\n')[0]).join('\n');

test('phones get a smaller copy of every wide cover', () => {
  const covers = JSON.parse(read('src/data/phoneImages.json'));
  assert.ok(covers.length >= 10);
  for (const src of covers) {
    const small = `public${src.replace('.webp', '-720.webp')}`;
    assert.ok(size(small) < size(`public${src}`) * 0.8, `${small} is worth having`);
    assert.ok(size(small) < 130 * 1024, `${small} stays under 130 KB`);
  }
  for (const page of ['src/pages/projects/AppDetailPage.jsx', 'src/pages/projects/ProjectsPage.jsx', 'src/pages/projects/wos.jsx', 'src/modules/home/presentation/work/WorkSection.jsx']) {
    assert.match(read(page), /\{\.\.\.phoneSrcSet\(/, `${page} offers it`);
  }
});

test('the tab icon is small and the footer logo waits until it is needed', () => {
  const icons = [...read('index.html').matchAll(/<link rel="icon"[^>]+href="%BASE_URL%([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(icons, ['favicon-48.png', 'favicon.png']);
  for (const icon of icons) assert.ok(size(`public/${icon}`) < 40 * 1024, `${icon} under 40 KB`);
  assert.match(read('src/shared/ui/BrandLogo.jsx'), /loading=\{size === 'lg' \? 'lazy' : undefined\}/);
});

test('on phones the claim and the first button come before anything else', () => {
  const hero = phoneCss('src/modules/home/presentation/hero/hero.css');
  assert.match(hero, /\.hero-description \{ order: 1;/);
  assert.match(hero, /\.hero-kpis \{ order: 2; \}/);
  assert.match(phoneCss('src/shared/ui/ui.css'), /\.ui-page \{ padding-top: 0; \}/);
  assert.match(phoneCss('src/pages/projects/app-detail.css'), /\.app-hero__actions \{ order: -1;/, 'store button ahead of the picture');
});

test('long home sections open short on phones and lose nothing', () => {
  const fold = read('src/shared/ui/PhoneFold.jsx');
  assert.match(fold, /aria-expanded=\{open\} aria-controls=\{controls\}/);
  assert.match(fold, /open \? UI_TEXT\.phoneFold\.less : more/);

  // Hiding is CSS for small screens with scripts on, so desktop, search engines and no-script visitors get it all.
  const media = '@media (max-width: 767px) and (scripting: enabled) {';
  const rules = {
    'src/shared/ui/phone-fold.css': "[data-fold='2'][data-open='false']",
    'src/modules/about/presentation/about.css': ".about-grid[data-open='false'] .about-copy__more",
    'src/modules/home/presentation/how-i-build/how-i-build.css': ".build-inner[data-open='false'] .build-layer__tools",
  };
  for (const [file, rule] of Object.entries(rules)) {
    const [before, inside] = read(file).replaceAll('\r\n', '\n').split(media);
    assert.ok(inside?.includes(rule), `${file} folds on phones`);
    assert.ok(!before.includes("[data-open='false']"), `${file} folds nowhere else`);
  }

  for (const file of ['home/presentation/work/WorkSection', 'home/presentation/services/Services', 'home/presentation/how-i-build/HowIBuild', 'about/presentation/AboutSection', 'contact/presentation/ContactChannels']) {
    const jsx = read(`src/modules/${file}.jsx`);
    assert.match(jsx, /usePhoneFold\('/, file);
    assert.match(jsx, /<PhoneFoldButton [^>]*more=\{UI_TEXT\.phoneFold\./, `${file}: label from constants`);
  }
  assert.match(read('src/modules/about/presentation/AboutSection.jsx'), /headingTag !== 'h1'/, '/about/ shows everything');
  assert.match(read('src/modules/contact/presentation/ContactChannels.jsx'), /Heading === 'h3'/, '/contact/ shows every route');
});
