// Run locally after `npm run build`: `npm run og:images`, then commit public/og/ and the manifest.
// Renders one 1200×630 share card per pre-rendered page from the page itself: its h1, its chapter
// label, its main image (or Dash), on the brand plate with the ITHX logo. The home page keeps
// public/og-image.png. Needs Playwright with Microsoft Edge or Chrome installed (not run in CI).
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';
import { chromium } from 'playwright';

const DIST = 'dist';
const OUT_DIR = 'public/og';
const MANIFEST = 'src/data/ogImages.json';
const ORIGIN = 'http://og.local';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json', '.ico': 'image/x-icon' };

function* pages(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (name !== 'assets') yield* pages(full);
    } else if (name === 'index.html') yield full;
  }
}

const paths = [...pages(DIST)]
  .filter((file) => !/name="robots"[^>]+noindex/.test(readFileSync(file, 'utf8')))
  .map((file) => {
    const dir = relative(DIST, file).split(sep).slice(0, -1).join('/');
    return dir ? `/${dir}/` : '/';
  })
  .filter((path) => path !== '/');

const browser = await chromium.launch({ channel: process.env.OG_BROWSER ?? 'msedge' });
const context = await browser.newContext({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await context.addInitScript(() => localStorage.setItem('portfolio-theme', 'dark'));
// Serve dist/ from disk; let Google Fonts through so the card uses the site's typefaces.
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
await page.goto(`${ORIGIN}/`, { waitUntil: 'networkidle' });
const dash = await page.evaluate(() => document.querySelector('.hero-crew--dash svg')?.outerHTML ?? '');

rmSync(OUT_DIR, { recursive: true, force: true });
mkdirSync(OUT_DIR, { recursive: true });
const manifest = {};

for (const path of paths) {
  await page.goto(`${ORIGIN}${path}`, { waitUntil: 'networkidle' });
  const file = `${path.slice(1, -1).replace(/\//g, '-')}.jpg`;
  await page.evaluate(async ({ dash }) => {
    const text = (el) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
    const main = document.querySelector('main');
    const title = text(main.querySelector('h1'));
    const kind = location.pathname.startsWith('/guides/') ? 'Guide' : location.pathname.startsWith('/projects/') ? 'Project' : 'Hafiz Ali Abdullah';
    const label = text(main.querySelector('.ui-chapter__label')) || kind;
    const description = document.querySelector('meta[name="description"]')?.content ?? '';
    const art = [...main.querySelectorAll('img')]
      .filter((img) => img.naturalWidth >= 400 && !/logo|mascot|thumbs/.test(img.currentSrc))
      .sort((a, b) => b.naturalWidth * b.naturalHeight - a.naturalWidth * a.naturalHeight)[0];
    const size = title.length > 60 ? 50 : title.length > 36 ? 60 : 72;

    document.body.innerHTML = `
      <div class="og">
        <div class="og__dots" aria-hidden="true"></div>
        <div class="og__copy">
          <img class="og__logo" src="/brand/ithx-logo-720.webp" alt="">
          <p class="og__label"></p>
          <h1 class="og__title" style="font-size:${size}px"></h1>
          <p class="og__desc"></p>
          <p class="og__by"><strong>Hafiz Ali Abdullah</strong><span>solithx.com</span></p>
        </div>
        <div class="og__art">${art ? `<img src="${art.currentSrc}" alt="">` : dash}</div>
      </div>`;
    document.querySelector('.og__label').textContent = label;
    // Break snake_case package names at the underscores, never mid-word.
    const escaped = title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    document.querySelector('.og__title').innerHTML = escaped.replace(/_/g, '_<wbr>');
    document.querySelector('.og__desc').textContent = description;
    const style = document.createElement('style');
    style.textContent = `
      html, body { margin: 0; width: 1200px; height: 630px; overflow: hidden; background: var(--brand-plate); }
      body::before, body::after { display: none !important; }
      .og { position: relative; width: 1200px; height: 630px; box-sizing: border-box; padding: 56px 60px;
        display: grid; grid-template-columns: 1fr 440px; align-items: center; gap: 40px;
        background: radial-gradient(ellipse at 80% 50%, var(--brand-plate-line) 0%, transparent 62%), var(--brand-plate);
        color: var(--on-brand-plate); font-family: var(--font-body); border-bottom: 10px solid var(--brand-plate-accent); }
      .og__dots { position: absolute; inset: 0; opacity: .35;
        background-image: radial-gradient(var(--brand-plate-line) 1.2px, transparent 1.2px); background-size: 22px 22px; }
      .og__copy { position: relative; display: flex; flex-direction: column; gap: 20px; min-width: 0; }
      .og__logo { width: 210px; height: auto; margin-left: -6px; }
      .og__label { margin: 0; font-family: var(--font-mono); font-size: 18px; letter-spacing: .08em; text-transform: uppercase; color: var(--brand-plate-accent); }
      .og__title { margin: 0; font-family: var(--font-display); font-weight: 800; line-height: 1.04; letter-spacing: -0.03em;
        color: var(--on-brand-plate); overflow-wrap: break-word; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; text-wrap: balance; }
      .og__desc { margin: 0; font-size: 22px; line-height: 1.4; color: var(--on-brand-plate-muted);
        display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
      .og__by { margin: 6px 0 0; display: flex; gap: 16px; align-items: baseline; font-size: 21px; color: var(--on-brand-plate-muted); }
      .og__by strong { color: var(--on-brand-plate); }
      .og__by span { font-family: var(--font-mono); font-size: 18px; }
      .og__art { position: relative; height: 100%; display: grid; place-items: center; }
      .og__art > img { display: block; width: auto; height: auto; max-width: 100%; max-height: 470px; border-radius: 24px; border: 2px solid var(--brand-plate-line); } /* whole image, its own proportions: banners keep their text */
      .og__art svg { width: 300px; height: auto; }
      .og__art * { animation: none !important; }`;
    document.head.appendChild(style);
    await document.fonts.ready;
    await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
  }, { dash });
  await page.waitForTimeout(150);
  await page.screenshot({ path: join(OUT_DIR, file), type: 'jpeg', quality: 82 });
  manifest[path] = `/og/${file}`;
  console.log(`${path} -> /og/${file}`);
}

writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
await browser.close();
console.log(`${paths.length} share cards written; manifest at ${MANIFEST}`);
