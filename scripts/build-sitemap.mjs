// Post-build: write dist/sitemap.xml from the pages that were actually pre-rendered, so a new
// route can never be missing from the sitemap. Pages marked noindex (the 404) are left out.
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const SITE = 'https://solithx.com';
const DIST = 'dist';
const today = new Date().toISOString().slice(0, 10);

function* pages(dir) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (name !== 'assets') yield* pages(full);
    } else if (name === 'index.html') {
      yield full;
    }
  }
}

// Home first, then the hubs, then detail pages; alphabetical inside each level.
const priority = (path) => {
  if (path === '/') return '1.0';
  if (['/hire/', '/projects/', '/contact/', '/about/'].includes(path)) return '0.9';
  if (path === '/guides/') return '0.8';
  return '0.7';
};

const urls = [...pages(DIST)]
  .filter((file) => !/<meta[^>]+name="robots"[^>]+noindex/.test(readFileSync(file, 'utf8')))
  .map((file) => {
    const dir = relative(DIST, file).split(sep).slice(0, -1).join('/');
    return dir ? `/${dir}/` : '/';
  })
  .sort((a, b) => a.split('/').length - b.split('/').length || a.localeCompare(b));

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((path) => `  <url>
    <loc>${SITE}${path}</loc>
    <lastmod>${today}</lastmod>
    <priority>${priority(path)}</priority>
  </url>`).join('\n')}
</urlset>
`;

writeFileSync(join(DIST, 'sitemap.xml'), xml);
console.log(`[postbuild] dist/sitemap.xml: ${urls.length} pages`);
