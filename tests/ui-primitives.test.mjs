import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const read = (path) => readFileSync(resolve(path), 'utf8');
const css = read('src/shared/ui/ui.css');

test('primitives define every interaction state on tokens only', () => {
  assert.match(css, /\.ui-button\s*\{[\s\S]*?min-height:\s*44px/, 'default button meets the 44px target');
  assert.match(css, /\.ui-button:focus-visible\s*\{[\s\S]*?var\(--focus-ring\)/);
  assert.match(css, /\.ui-button:disabled/);
  assert.match(css, /--outline:not\(:disabled\):active[\s\S]*?var\(--lift-pressed\)/);
  assert.match(css, /\.ui-button--glossy\s*\{[\s\S]*?var\(--glossy-bg\)/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.doesNotMatch(css, /#[0-9a-fA-F]{3,8}\b/, 'no raw hex in primitives');
  assert.doesNotMatch(css, /var\(--ref-/, 'primitives use roles, not reference tokens');
});

test('each primitive is mounted by a live component', () => {
  const uses = {
    Button: ['src/modules/home/presentation/hero/HeroContent.jsx', 'src/modules/contact/presentation/ContactForm.jsx', 'src/pages/projects/ProjectsPage.jsx'],
    Pill: ['src/shared/theme/ThemeToggle.jsx', 'src/modules/home/presentation/header/SiteHeader.jsx'],
    ChapterHeader: ['src/modules/about/presentation/AboutSection.jsx', 'src/modules/home/presentation/work/WorkSection.jsx', 'src/modules/contact/presentation/ContactSection.jsx'],
    Card: ['src/modules/home/presentation/work/WorkSection.jsx', 'src/modules/home/presentation/how-i-build/HowIBuild.jsx', 'src/modules/contact/presentation/ContactChannels.jsx'],
    CopyEmail: ['src/modules/contact/presentation/ContactChannels.jsx', 'src/modules/home/presentation/header/SiteHeader.jsx'],
    Tag: ['src/pages/projects/ProjectsPage.jsx', 'src/modules/home/presentation/work/WorkSection.jsx'],
  };
  for (const [name, files] of Object.entries(uses)) {
    for (const file of files) assert.match(read(file), new RegExp(`<${name}[\\s>]`), `${file} renders <${name}>`);
  }
  assert.match(read('src/modules/home/presentation/hero/HeroContent.jsx'), /variant="glossy"/, 'hero primary action is the glossy pill');
});

test('primitive copy comes from constants', () => {
  const copy = read('src/shared/ui/CopyEmail.jsx');
  assert.match(copy, /UI_TEXT\.copyEmail\.copy\b/);
  assert.match(copy, /<CopyButton/, 'CopyEmail is the email flavour of the generic CopyButton');
  const copyButton = read('src/shared/ui/CopyButton.jsx');
  assert.match(copyButton, /role="status"/, 'copy result is announced');
  assert.match(copyButton, /labels\.copyAria/, 'labels come in from constants, never literals');
  assert.ok(!/'Copy'|'Copied/.test(copyButton), 'no literal copy in the primitive');
  assert.doesNotMatch(read('src/modules/contact/presentation/ContactChannels.jsx'), /'Copied ✓'|'Copy email address'/);
  assert.doesNotMatch(read('src/modules/home/presentation/work/WorkSection.jsx'), /Selected work|Built for the moment|View case study/);
});
