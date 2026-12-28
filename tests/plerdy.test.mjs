import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { CONSENT_EVENT, CONSENT_KEY } from '../src/modules/consent/domain/consent.js';

const html = readFileSync(resolve('index.html'), 'utf8');
const inline = html.match(/<script data-plerdy_code='1'>([\s\S]*?)<\/script>/)?.[1] ?? '';

// Runs the inline snippet with a stand-in page and returns the scripts it adds.
function load(hostname, saved = 'granted') {
  const added = [];
  const listeners = [];
  const w = {
    location: { hostname, protocol: 'https:' },
    localStorage: { getItem: (key) => (key === CONSENT_KEY ? saved : null) },
    addEventListener: (type, fn) => type === CONSENT_EVENT && listeners.push(fn),
  };
  const d = { createElement: () => ({}), head: { appendChild: (el) => added.push(el) } };
  const run = new Function('window', 'document', inline);
  run(w, d);
  run(w, d);
  const say = (detail) => listeners.forEach((fn) => fn({ detail }));
  return { added, w, say };
}

test('after a yes, Plerdy loads once on the live site, without blocking the page', () => {
  assert.equal((html.match(/data-plerdy_code/g) || []).length, 1, 'one copy, in the shell every page is built from');
  assert.ok(html.indexOf('data-plerdy_code') > html.indexOf('<div id="root">'), 'after the page content');
  for (const host of ['solithx.com', 'www.solithx.com']) {
    const { added, w } = load(host);
    assert.equal(added.length, 1, `${host}: added once even if the snippet runs twice`);
    assert.equal(added[0].async, true);
    assert.match(added[0].src, /^https:\/\/a\.plerdy\.com\/public\/js\/click\/main\.js\?v=\d+$/);
    assert.equal(w._suid, 85609);
  }
});

test('without a yes, nothing is loaded; accepting starts it on the same page', () => {
  for (const saved of [null, 'denied', 'anything else']) assert.equal(load('solithx.com', saved).added.length, 0, `saved: ${saved}`);
  const page = load('solithx.com', null);
  page.say('denied');
  assert.equal(page.added.length, 0, 'declining loads nothing');
  page.say('granted');
  page.say('granted');
  assert.equal(page.added.length, 1, 'accepting loads it once');
  assert.equal((html.match(/plerdy\.com/g) || []).length, 1, 'no other way in');
});

test('local work, previews and QA runs are not sent to Plerdy', () => {
  for (const host of ['localhost', 'qa.localhost', 'hx-313.github.io', 'x.workers.dev', 'notsolithx.com', 'solithx.com.example.org']) {
    assert.equal(load(host).added.length, 0, host);
  }
});
