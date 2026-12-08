import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  INITIAL_WELCOME_STATE, backWelcomeStep, chooseWelcomeOption, goalOptions, restoreWelcomeState,
} from '../src/modules/welcome/domain/welcomeFlow.js';
import { WELCOME_TEXT } from '../src/core/constants/welcome/welcomeText.js';

const read = (path) => readFileSync(resolve(path), 'utf8');
const jsx = read('src/modules/welcome/presentation/WelcomeCenter.jsx');
const css = read('src/modules/welcome/presentation/welcome.css');

test('decision tree routes every visitor to a real section', () => {
  for (const who of ['hiring', 'client', 'exploring']) {
    const goal = chooseWelcomeOption(INITIAL_WELCOME_STATE, who).state;
    assert.deepEqual(goal, { step: 'goal', who });
    const ids = goalOptions(who).map((o) => o.id);
    assert.deepEqual([...ids].sort(), ['backend', 'credentials', 'facts', 'mobile', 'project']);
    for (const id of ['mobile', 'backend', 'credentials']) {
      assert.ok(chooseWelcomeOption(goal, id).route.target, `${who} → ${id} has a target`);
    }
    const facts = chooseWelcomeOption(goal, 'facts').state;
    assert.equal(facts.step, 'facts');
    assert.equal(chooseWelcomeOption(facts, 'project').state.step, 'kind', 'options on the facts step work');
    assert.ok(chooseWelcomeOption(facts, 'mobile').route, 'facts step can route');
    const kind = chooseWelcomeOption(goal, 'project').state;
    assert.equal(kind.step, 'kind');
    assert.deepEqual(chooseWelcomeOption(kind, 'Mobile app').route, { ...WELCOME_TEXT.routes.project, category: 'Mobile app' });
    assert.deepEqual(backWelcomeStep(kind), goal);
    assert.deepEqual(backWelcomeStep(goal), INITIAL_WELCOME_STATE);
  }
  assert.equal(goalOptions('hiring')[0].id, 'credentials', 'recruiters see credentials first');
  assert.equal(goalOptions('client')[0].id, 'project', 'clients see "start a project" first');
});

test('route targets match section ids on the home page', () => {
  const sources = ['src/modules/home/presentation/HomePage.jsx', 'src/modules/home/presentation/services/Services.jsx',
    'src/modules/home/presentation/certifications/CertificationsSection.jsx', 'src/modules/contact/presentation/ContactSection.jsx']
    .map(read).join('\n');
  for (const { target } of Object.values(WELCOME_TEXT.routes)) assert.match(sources, new RegExp(`id="${target}"`));
});

test('saved progress is validated before it is restored', () => {
  assert.deepEqual(restoreWelcomeState('{"step":"kind","who":"client"}'), { step: 'kind', who: 'client' });
  assert.deepEqual(restoreWelcomeState('{"step":"goal","who":"hacker"}'), INITIAL_WELCOME_STATE);
  assert.deepEqual(restoreWelcomeState('not json'), INITIAL_WELCOME_STATE);
  assert.deepEqual(restoreWelcomeState(null), INITIAL_WELCOME_STATE);
});

test('Welcome Center is an accessible modal that never opens itself', () => {
  assert.match(jsx, /<dialog[^>]*aria-labelledby="welcome-title"/);
  assert.match(jsx, /showModal\(\)/, 'modal dialog: Esc closes, focus stays inside');
  assert.match(jsx, /launcherRef\.current\?\.focus\(\)/, 'focus returns to the launcher');
  assert.match(jsx, /aria-live="polite"/);
  assert.match(jsx, /sessionStorage/);
  assert.equal((jsx.match(/showModal\(\)/g) || []).length, 1, 'only the launcher opens the dialog');
  assert.doesNotMatch(jsx, /useEffect\(\(\) => \{[^}]*showModal/, 'never auto-opens');
  assert.match(read('src/modules/home/presentation/HomePage.jsx'), /\{isSiteReady && <WelcomeCenter \/>\}/);
});

test('Welcome Center copy and colors come from constants and tokens', () => {
  assert.doesNotMatch(jsx, />\s*[A-Z][a-z]+[^<{]*</, 'no literal copy in JSX');
  assert.doesNotMatch(css, /#[0-9a-fA-F]{3,8}\b|rgb\(/, 'tokens only');
  assert.match(css, /min-height:\s*48px/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
  assert.match(read('src/modules/contact/application/useContactForm.js'), /WELCOME_CATEGORY_EVENT/, 'contact form accepts the prefill');
});
