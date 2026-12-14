// Regenerates public/cv/hafiz-ali-abdullah-cv.pdf from the live CV site (cvLinks.view), so the
// portfolio's "Download CV" button serves a real PDF. The CV site has no PDF of its own: its
// "Print / PDF" button opens the browser print dialog. Run after editing the CV: `npm run cv:pdf`.
// Needs a local Chrome or Edge; set CHROME_PATH to use another Chromium browser.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { cvLinks } from '../src/core/constants/links.js';

const candidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);
const browser = candidates.find((path) => existsSync(path));
if (!browser) {
  console.error('[cv-pdf] No Chrome or Edge found. Set CHROME_PATH.');
  process.exit(1);
}

const out = resolve('public', cvLinks.download.replace(/^\//, ''));
mkdirSync(dirname(out), { recursive: true });

execFileSync(
  browser,
  [
    '--headless=new',
    '--disable-gpu',
    '--no-pdf-header-footer',
    // The CV loads its content from a database after the page opens; give it time to render.
    '--virtual-time-budget=15000',
    '--run-all-compositor-stages-before-draw',
    `--print-to-pdf=${out}`,
    cvLinks.view,
  ],
  { stdio: ['ignore', 'ignore', 'ignore'], timeout: 120000 }
);

const size = existsSync(out) ? statSync(out).size : 0;
if (size < 20000) {
  console.error(`[cv-pdf] ${out} looks empty (${size} bytes). Did the CV finish loading?`);
  process.exit(1);
}
console.log(`[cv-pdf] wrote ${out} (${Math.round(size / 1024)} KB)`);
