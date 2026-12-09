// Phase 8 QA: `npm run build && npm run qa`. Loads every pre-rendered page from dist/ in a real
// browser at 375 and 1440 px, light and dark, and checks what a person (and a crawler) meets:
// one h1, no skipped heading levels, alt text, named links and buttons, 24 px minimum targets
// (44 px reported as advice), no sideways scroll, WCAG AA text contrast, layout shift and LCP.
// Needs Playwright with Microsoft Edge or Chrome (OG_BROWSER=chrome to switch). Exit code 1 on errors.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';
import { chromium } from 'playwright';

const DIST = 'dist';
// A .localhost name resolves at once. The old `qa.local` took about 2 s to resolve on Windows (mDNS),
// which was added to every page's first LCP reading and made all of them look over budget.
const ORIGIN = 'http://qa.localhost';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.ico': 'image/x-icon' };

function* pages(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (name !== 'assets') yield* pages(full);
    } else if (name === 'index.html') yield full;
  }
}
const paths = [...pages(DIST)].map((file) => {
  const dir = relative(DIST, file).split(sep).slice(0, -1).join('/');
  return dir ? `/${dir}/` : '/';
});

const browser = await chromium.launch({ channel: process.env.OG_BROWSER ?? 'msedge' });
const errors = [];
const advice = new Map();

for (const theme of ['light', 'dark']) {
  for (const width of [375, 1440]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    await context.addInitScript((t) => localStorage.setItem('portfolio-theme', t), theme);
    await context.route(`${ORIGIN}/**`, async (route) => {
      let path = decodeURIComponent(new URL(route.request().url()).pathname);
      if (path.endsWith('/')) path += 'index.html';
      try {
        await route.fulfill({ body: readFileSync(join(DIST, path)), contentType: TYPES[extname(path)] ?? 'application/octet-stream' });
      } catch {
        await route.fulfill({ status: 404, body: '' });
      }
    });
    const page = await context.newPage();
    const consoleErrors = [];
    page.on('pageerror', (e) => consoleErrors.push(e.message));
    // Network drops on this machine are not site errors (Google Fonts is the only outside request).
    page.on('console', (m) => m.type() === 'error' && !/ERR_(INTERNET_DISCONNECTED|NETWORK_CHANGED|NAME_NOT_RESOLVED)/.test(m.text()) && consoleErrors.push(m.text()));

    // Once per context: one observer pair per page load (adding it per path stacked observers and multiplied CLS).
    await page.addInitScript(() => {
      window.__cls = 0;
      window.__lcp = 0;
      new PerformanceObserver((list) => list.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver((list) => { const last = list.getEntries().at(-1); if (last) window.__lcp = last.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
    });

    for (const path of paths) {
      consoleErrors.length = 0;
      try {
        await page.goto(`${ORIGIN}${path}`, { waitUntil: 'load', timeout: 30000 });
      } catch (error) {
        errors.push(`${path} @${width} ${theme}: did not load: ${error.message.split('\n')[0]}`);
        continue;
      }
      // Web fonts from Google can be slow here; give them 3 s, then measure whatever is on screen.
      await Promise.race([page.evaluate(() => document.fonts.ready), page.waitForTimeout(3000)]);
      await page.waitForTimeout(600);
      const r = await page.evaluate(() => {
        const out = { errors: [], advice: [] };
        const visible = (el) => { const s = getComputedStyle(el); const b = el.getBoundingClientRect(); return s.visibility !== 'hidden' && s.display !== 'none' && b.width > 0 && b.height > 0; };
        const label = (el) => (el.getAttribute('aria-label') || el.textContent || el.getAttribute('title') || el.querySelector('img[alt]')?.alt || '').trim();
        const id = (el) => `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/)[0] : ''} "${label(el).slice(0, 40)}"`;

        // Headings: one h1, no skipped levels inside main.
        const h1s = [...document.querySelectorAll('h1')];
        if (h1s.length !== 1) out.errors.push(`${h1s.length} h1 elements`);
        let prev = 1;
        for (const h of document.querySelectorAll('main h1, main h2, main h3, main h4, main h5, main h6')) {
          const level = Number(h.tagName[1]);
          if (level > prev + 1) out.errors.push(`heading jumps h${prev} -> h${level}: "${h.textContent.trim().slice(0, 50)}"`);
          prev = level;
        }
        // Images need alt (empty is fine for decoration).
        for (const img of document.querySelectorAll('img:not([alt])')) out.errors.push(`img without alt: ${img.getAttribute('src')}`);
        // Interactive elements need a name and a usable size.
        for (const el of document.querySelectorAll('a[href], button, [role="button"], input, select, textarea')) {
          if (!visible(el)) continue;
          if (!label(el) && !el.labels?.length && !el.getAttribute('aria-labelledby') && el.type !== 'hidden') out.errors.push(`no accessible name: ${el.outerHTML.slice(0, 80)}`);
          const b = el.getBoundingClientRect();
          const inline = el.tagName === 'A' && getComputedStyle(el).display === 'inline' && el.closest('p, li, dd, td');
          if (inline) continue; // links inside running text are exempt (WCAG 2.5.8)
          if (b.width < 24 || b.height < 24) out.errors.push(`target under 24px (${Math.round(b.width)}×${Math.round(b.height)}): ${id(el)}`);
          else if (b.width < 44 || b.height < 44) out.advice.push(`target under 44px: ${id(el)}`);
        }
        // Sideways scroll.
        if (document.documentElement.scrollWidth > innerWidth + 1) out.errors.push(`page scrolls sideways (${document.documentElement.scrollWidth}px > ${innerWidth}px)`);

        // Contrast: text against the nearest opaque background (skipped over images and gradients).
        const parse = (c) => { const m = c.match(/[\d.]+/g); return m ? m.map(Number) : null; };
        const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
        const bgOf = (el) => {
          for (let n = el; n; n = n.parentElement) {
            const s = getComputedStyle(n);
            if (s.backgroundImage !== 'none' && !s.backgroundImage.startsWith('linear-gradient(rgba(0, 0, 0, 0)')) return null;
            const c = parse(s.backgroundColor);
            if (c && (c[3] ?? 1) >= 0.95) return c;
          }
          return parse(getComputedStyle(document.body).backgroundColor) ?? [255, 255, 255];
        };
        const seen = new Set();
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: (t) => (t.textContent.trim().length > 1 ? 1 : 2) });
        for (let t = walker.nextNode(); t; t = walker.nextNode()) {
          const el = t.parentElement;
          if (!el || seen.has(el) || !visible(el) || el.closest('[aria-hidden="true"], svg, .ui-skip-link, .ui-visually-hidden')) continue;
          seen.add(el);
          const s = getComputedStyle(el);
          if (Number(s.opacity) < 1) continue;
          const fg = parse(s.color); const bg = bgOf(el);
          if (!fg || !bg || (fg[3] ?? 1) < 0.95) continue;
          const [hi, lo] = [lum(fg), lum(bg)].sort((a, b) => b - a);
          const ratio = (hi + 0.05) / (lo + 0.05);
          const large = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && Number(s.fontWeight) >= 700);
          if (ratio < (large ? 3 : 4.5)) out.errors.push(`contrast ${ratio.toFixed(2)}:1 on ${id(el)}`);
        }
        out.cls = window.__cls;
        out.lcp = window.__lcp;
        return out;
      });
      const where = `${path} @${width} ${theme}`;
      for (const e of new Set(r.errors)) errors.push(`${where}: ${e}`);
      for (const e of consoleErrors) errors.push(`${where}: console: ${e.slice(0, 120)}`);
      if (r.cls > 0.05) errors.push(`${where}: CLS ${r.cls.toFixed(3)} (budget 0.05)`);
      if (r.lcp > 2000) advice.set(`${where}: LCP ${Math.round(r.lcp)} ms from disk (budget 2000)`, 1);
      for (const a of r.advice) advice.set(`${path}: ${a}`, 1);
    }
    await context.close();
  }
}
await browser.close();

// JS budget for the home page: everything index.html loads up front, gzipped.
const { gzipSync } = await import('node:zlib');
const home = readFileSync(join(DIST, 'index.html'), 'utf8');
const scripts = [...new Set([...home.matchAll(/(?:src|href)="(\/assets\/[^"]+\.js)"/g)].map((m) => m[1]))];
const homeJs = scripts.reduce((sum, src) => sum + gzipSync(readFileSync(join(DIST, src))).length, 0);
const kb = (homeJs / 1024).toFixed(1);
if (homeJs > 120 * 1024) errors.push(`home JS ${kb} KB gzipped (budget 120 KB)`);

console.log(`QA: ${paths.length} pages × 2 widths × 2 themes. Home JS ${kb} KB gz.`);
console.log(`\nAdvice (${advice.size}):\n${[...advice.keys()].slice(0, 40).join('\n')}`);
console.log(`\nErrors (${errors.length}):\n${errors.join('\n')}`);
if (errors.length) process.exitCode = 1;
