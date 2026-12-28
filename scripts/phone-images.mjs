// Makes a 720px-wide copy of every wide project cover, so phones do not download the desktop picture.
//   npm run phone-images      run again after adding or changing a cover, then commit the output
// Reads the covers named in src/data, writes <name>-720.webp beside each one (with the hidden rights data
// from scripts/image-rights.mjs) and lists them in src/data/phoneImages.json for src/shared/phoneSrcSet.js.
// Uses the browser Playwright already drives for QA (no image library in the project).
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { stamp } from './image-rights.mjs';

const WIDTH = 720;
const sources = ['src/data/projects.js', 'src/data/appPages.js']
  .flatMap((file) => [...readFileSync(file, 'utf8').matchAll(/image: assetPath\('([^']+\.webp)'\)/g)].map((match) => match[1]));

const browser = await chromium.launch({ channel: process.env.OG_BROWSER ?? 'msedge' });
const page = await browser.newPage();
const made = [];
for (const src of [...new Set(sources)].sort()) {
  const original = readFileSync(`public${src}`);
  const data = await page.evaluate(async ({ url, width }) => {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (image.naturalWidth <= width * 1.25) return null;
    const height = Math.round((width * image.naturalHeight) / image.naturalWidth);
    const canvas = Object.assign(document.createElement('canvas'), { width, height });
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, 0, 0, width, height);
    return canvas.toDataURL('image/webp', 0.82).split(',')[1];
  }, { url: `data:image/webp;base64,${original.toString('base64')}`, width: WIDTH });
  if (!data) continue;
  const small = stamp(Buffer.from(data, 'base64'), '.webp');
  if (small.length > original.length * 0.8) continue; // not worth a second file
  writeFileSync(`public${src.replace(/\.webp$/, `-${WIDTH}.webp`)}`, small);
  made.push(src);
  console.log(`${src}  ${Math.round(original.length / 1024)} KB -> ${Math.round(small.length / 1024)} KB`);
}
await browser.close();
writeFileSync('src/data/phoneImages.json', `${JSON.stringify(made, null, 2)}\n`);
