// Converts the owner's project images into the WebP files the app pages show.
//   node scripts/app-figures.mjs "D:/ithx/projects" [--watermark]
// Sources live outside the repo (the owner's folder); the outputs in public/assets/shots/ are committed.
// Uses the browser Playwright already drives for QA (no image library in the project).
// Each output also gets the hidden rights data from scripts/image-rights.mjs.
// --watermark burns "solithx.com" into the bottom-left corner of every output, for copies that leave the site
// (bottom right is where the on-page watermark layer sits). The committed files are built WITH it (owner, 2026-12-10).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { extname, join, sep } from 'node:path';
import { chromium } from 'playwright';
import { stamp } from './image-rights.mjs';

const SOURCE = process.argv[2];
const WATERMARK = process.argv.includes('--watermark');
if (!SOURCE) throw new Error('usage: node scripts/app-figures.mjs <source folder> [--watermark]');
const OUT = 'public/assets/shots';
const WIDE = { width: 1200 };
// Phone captures: 480 px wide. `keep` trims the Android navigation bar off the bottom.
const phone = (keep = 1) => ({ width: 480, keep });

// app folder -> [output name, source file inside the owner's folder, options]
const FIGURES = {
  expenseflow: [
    ['glance', 'expenseFlow/portfolio/image_original (1)', WIDE],
    ['accounts', 'expenseFlow/portfolio/image_original', WIDE],
    ['spending', 'expenseFlow/Screenshot_20261001_171032.png', phone()],
    ['subscriptions', 'expenseFlow/Screenshot_20261001_171414.png', phone()],
    ['debts', 'expenseFlow/Screenshot_20261001_171426.png', phone()],
    ['goals', 'expenseFlow/Screenshot_20261001_171512.png', phone()],
    ['lock', 'expenseFlow/Screenshot_20261001_171543.png', phone()],
    ['statement', 'expenseFlow/Screenshot_20261001_171612.png', phone()],
  ],
  readmate: [
    ['formats', 'readMate/portfolio/image_original (2)', WIDE],
    ['pdf', 'readMate/portfolio/image_original (4)', WIDE],
    ['home', 'readMate/Screenshot_20261016_122228.jpg', phone(0.943)],
    ['spreadsheet', 'readMate/Screenshot_20261016_122312.jpg', phone(0.943)],
    ['word', 'readMate/Screenshot_20261016_122500.jpg', phone(0.943)],
    ['listen', 'readMate/Screenshot_20261016_122617.jpg', phone(0.943)],
    ['protect', 'readMate/Screenshot_20261016_122519.jpg', phone(0.943)],
    ['reading', 'readMate/Screenshot_20261016_122539.jpg', phone(0.943)],
  ],
  'speak-and-translate': [
    ['themes', 'all language translator redesigned/portfolio/image_original (3)', WIDE],
    ['picker', 'all language translator redesigned/portfolio/image_original (1)', WIDE],
    ['chat', 'all language translator redesigned/new/Screenshot_20260930_144226.png', phone(0.945)],
    ['languages', 'all language translator redesigned/new/Screenshot_20260930_144328.png', phone(0.945)],
    ['menu', 'all language translator redesigned/new/Screenshot_20260930_144241.png', phone(0.945)],
    ['light', 'all language translator redesigned/new/Screenshot_20260930_144345.png', phone(0.945)],
    ['history', 'all language translator redesigned/new/Screenshot_20260930_144311.png', phone(0.945)],
    ['remove-ads', 'all language translator redesigned/new/Screenshot_20260930_144259.png', phone(0.945)],
  ],
  dietify: [
    ['tracking', 'dietify/image_original (3)', WIDE],
    ['scan', 'dietify/image_original (2)', WIDE],
    ['meals', 'dietify/image_original', WIDE],
  ],
  quickscan: [
    ['create', 'qr scanner/image_original', WIDE],
    ['history', 'qr scanner/image_original (3)', WIDE],
  ],
};

const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg' };
const mimeOf = (file, bytes) => MIME[extname(file).toLowerCase()] ?? (bytes[0] === 0x89 ? 'image/png' : 'image/jpeg');

const browser = await chromium.launch({ channel: process.env.OG_BROWSER ?? 'msedge' });
const page = await browser.newPage();
const manifest = {};
for (const [app, figures] of Object.entries(FIGURES)) {
  mkdirSync(join(OUT, app), { recursive: true });
  manifest[app] = {};
  for (const [name, file, { width, keep = 1 }] of figures) {
    const bytes = readFileSync(join(SOURCE, file));
    const dataUrl = `data:${mimeOf(file, bytes)};base64,${bytes.toString('base64')}`;
    const result = await page.evaluate(async ({ dataUrl, width, keep, mark }) => {
      const image = new Image();
      image.src = dataUrl;
      await image.decode();
      const sourceHeight = Math.round(image.naturalHeight * keep);
      const height = Math.round((width * sourceHeight) / image.naturalWidth);
      const canvas = Object.assign(document.createElement('canvas'), { width, height });
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(image, 0, 0, image.naturalWidth, sourceHeight, 0, 0, width, height);
      if (mark) {
        const size = Math.max(12, Math.round(width / 46));
        ctx.font = `600 ${size}px system-ui, sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        ctx.lineWidth = Math.max(2, size / 6);
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.strokeText(mark, size, height - size * 0.8);
        ctx.fillText(mark, size, height - size * 0.8);
      }
      return { height, data: canvas.toDataURL('image/webp', 0.82).split(',')[1] };
    }, { dataUrl, width, keep, mark: WATERMARK ? 'solithx.com' : '' });
    const out = join(OUT, app, `${name}.webp`);
    // Hidden rights data (creator, copyright, AI use prohibited) goes into every output.
    const buffer = stamp(Buffer.from(result.data, 'base64'), '.webp');
    writeFileSync(out, buffer);
    manifest[app][name] = { width, height: result.height };
    console.log(`${out.split(sep).join('/')}  ${width}x${result.height}  ${(buffer.length / 1024).toFixed(0)} KB`);
  }
}
await browser.close();
