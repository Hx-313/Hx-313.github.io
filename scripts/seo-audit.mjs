// SEO audit of the built site (npm run seo:audit, after npm run build). Every page: one title (25-65
// chars), description (110-165), canonical = its own trailing-slash URL, og:url/og:image/twitter tags that
// agree, JSON-LD that parses and links only to live pages, breadcrumbs, one h1, no broken or slashless
// internal links, alt on every image. Exits 1 on any issue.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const DIST = process.argv[2] ?? 'dist';
const SITE = 'https://solithx.com';
const walk = (d) => readdirSync(d).flatMap((f) => {
  const p = join(d, f);
  return statSync(p).isDirectory() ? (f === 'assets' ? [] : walk(p)) : f === 'index.html' ? [p] : [];
});
const pages = walk(DIST).map((file) => {
  const dir = relative(DIST, file).split(sep).slice(0, -1).join('/');
  return { file, path: dir ? `/${dir}/` : '/' };
});
const exists = (path) => {
  const clean = decodeURIComponent(path.split(/[?#]/)[0]);
  return clean === '/' || existsSync(join(DIST, clean, 'index.html')) || existsSync(join(DIST, clean));
};
const dec = (v) => v?.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'");
// Value of an attribute on the first tag that matches a selector-ish test, attribute order free.
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'g'))].map((m) => m[0]);
const get = (tag, a) => dec(tag.match(new RegExp(`\\b${a}="([^"]*)"`))?.[1]);
const metaOf = (head, key, val) => tags(head, 'meta').filter((t) => get(t, key) === val);

const issues = [];
const titles = new Map();
const descs = new Map();
const rows = [];
for (const { file, path } of pages) {
  const html = readFileSync(file, 'utf8');
  const head = html.slice(0, html.indexOf('</head>'));
  const body = html.slice(html.indexOf('<body'));
  const main = body.slice(body.indexOf('<main'), body.indexOf('</main>'));
  const say = (m) => issues.push(`${path}: ${m}`);

  const titleTags = [...head.matchAll(/<title[^>]*>([^<]*)<\/title>/g)];
  const title = dec(titleTags[0]?.[1]);
  const one = (list, label) => { if (list.length !== 1) say(`${list.length} × ${label}`); return list[0]; };
  if (titleTags.length !== 1) say(`${titleTags.length} × title`);
  const desc = get(one(metaOf(head, 'name', 'description'), 'meta description') ?? '', 'content');
  const canonTag = one(tags(head, 'link').filter((t) => get(t, 'rel') === 'canonical'), 'canonical');
  const canon = canonTag && get(canonTag, 'href');
  const robots = get(metaOf(head, 'name', 'robots')[0] ?? '', 'content') ?? '';
  const ogUrl = get(one(metaOf(head, 'property', 'og:url'), 'og:url') ?? '', 'content');
  const ogImg = get(one(metaOf(head, 'property', 'og:image'), 'og:image') ?? '', 'content');
  const ogTitle = get(metaOf(head, 'property', 'og:title')[0] ?? '', 'content');
  const ogDesc = get(metaOf(head, 'property', 'og:description')[0] ?? '', 'content');
  const twImg = get(metaOf(head, 'name', 'twitter:image')[0] ?? '', 'content');
  const twCard = metaOf(head, 'name', 'twitter:card').length;
  const noindex = /noindex/.test(robots);

  if (!noindex) {
    if (canon !== `${SITE}${path}`) say(`canonical "${canon}" should be ${SITE}${path}`);
    if (ogUrl !== canon) say(`og:url "${ogUrl}" differs from canonical`);
    if (!title || title.length < 25 || title.length > 65) say(`title ${title?.length} chars: "${title}"`);
    if (!desc || desc.length < 110 || desc.length > 165) say(`description ${desc?.length} chars: "${desc}"`);
    if (ogTitle !== title) say('og:title differs from title');
    if (ogDesc !== desc) say('og:description differs from description');
    titles.set(title, [...(titles.get(title) ?? []), path]);
    descs.set(desc, [...(descs.get(desc) ?? []), path]);
  } else if (path !== '/404/') say(`noindex on ${path}`);
  if (twCard !== 1) say(`${twCard} × twitter:card`);
  if (!ogImg) say('no og:image');
  else if (!existsSync(join(DIST, new URL(ogImg).pathname))) say(`og:image file missing ${ogImg}`);
  if (twImg !== ogImg) say('twitter:image differs from og:image');

  const types = [];
  for (const [, raw] of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    let json;
    try { json = JSON.parse(raw); } catch (e) { say(`JSON-LD does not parse: ${e.message}`); continue; }
    const visit = (o) => {
      if (Array.isArray(o)) return o.forEach(visit);
      if (!o || typeof o !== 'object') return;
      if (o['@type']) types.push(...[o['@type']].flat());
      for (const k of ['url', 'item', '@id', 'mainEntityOfPage', 'image', 'logo']) {
        const v = typeof o[k] === 'string' ? o[k] : null;
        if (!v || !v.startsWith(SITE)) continue;
        const p = new URL(v).pathname;
        if (!/\.[a-z0-9]+$/i.test(p) && !p.endsWith('/') && !v.includes('#')) say(`schema ${k} lacks trailing slash: ${v}`);
        if (!exists(p)) say(`schema ${k} points at a missing page: ${v}`);
      }
      Object.values(o).forEach(visit);
    };
    visit(json);
  }
  if (!noindex && path !== '/' && !types.includes('BreadcrumbList')) say('no BreadcrumbList');

  const h1 = (body.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) say(`${h1} × h1`);
  for (const [, href] of body.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) {
    if (href.startsWith('/') && !href.startsWith('//')) {
      const p = href.split(/[?#]/)[0];
      if (p && !/\.[a-z0-9]+$/i.test(p) && !p.endsWith('/')) say(`internal link without trailing slash: ${href}`);
      if (p && !exists(p)) say(`broken internal link: ${href}`);
    } else if (href.startsWith(SITE)) say(`absolute link to own site: ${href}`);
  }
  for (const img of tags(body, 'img')) if (!/\balt="/.test(img)) say(`img without alt: ${get(img, 'src')}`);

  rows.push({
    path: path.length > 46 ? `${path.slice(0, 43)}...` : path,
    t: title?.length ?? '-',
    d: desc?.length ?? '-',
    idx: noindex ? 'no' : 'yes',
    'CTA in main': /href="\/(hire|contact)\/"|mailto:|wa\.me|calendly|upwork/i.test(main) ? 'yes' : 'NO',
    schema: [...new Set(types)].filter((t) => !['ListItem', 'Question', 'Answer', 'Offer', 'Country', 'PostalAddress', 'ImageObject'].includes(t)).join(' '),
  });
}
for (const [t, ps] of titles) if (ps.length > 1) issues.push(`duplicate title "${t}": ${ps.join(' ')}`);
for (const [d, ps] of descs) if (ps.length > 1) issues.push(`duplicate description on ${ps.join(' ')}`);

console.table(rows);
console.log(`\n${pages.length} pages, ${issues.length} issues`);
if (issues.length) {
  console.log(issues.join('\n'));
  process.exitCode = 1;
}
