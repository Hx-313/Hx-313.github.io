// Refreshes src/data/pubStats.json from the pub.dev API before every build (`prebuild`),
// so the numbers on /projects/<package> are live at build time and never hand-typed.
// The JSON is committed as the offline snapshot: when pub.dev is unreachable the
// existing file is kept and the build goes on. Run by hand with `npm run pub-stats`.
import { existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUTPUT = resolve(root, 'src/data/pubStats.json');
const PACKAGES = ['smart_google_ads', 'smart_inapp_purchase', 'flutter_local_smart_notifications'];
const API = 'https://pub.dev/api/packages';
const PLATFORM_LABELS = { android: 'Android', ios: 'iOS', web: 'Web', macos: 'macOS', windows: 'Windows', linux: 'Linux' };

async function getJson(url) {
  const response = await fetch(url, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`${response.status} for ${url}`);
  return response.json();
}

function platformsFromTags(tags = []) {
  return tags.filter((tag) => tag.startsWith('platform:')).map((tag) => PLATFORM_LABELS[tag.slice(9)] ?? tag.slice(9));
}

async function fetchPackage(name) {
  const [info, score] = await Promise.all([getJson(`${API}/${name}`), getJson(`${API}/${name}/score`)]);
  return {
    version: info.latest.version,
    published: info.latest.published,
    grantedPoints: score.grantedPoints,
    maxPoints: score.maxPoints,
    likeCount: score.likeCount,
    downloadCount30Days: score.downloadCount30Days,
    platforms: platformsFromTags(score.tags),
    sdk: info.latest.pubspec?.environment?.sdk ?? null,
  };
}

try {
  const entries = await Promise.all(PACKAGES.map(async (name) => [name, await fetchPackage(name)]));
  const stats = { fetchedAt: new Date().toISOString(), source: API, packages: Object.fromEntries(entries) };
  writeFileSync(OUTPUT, `${JSON.stringify(stats, null, 2)}\n`);
  console.log(`[pub-stats] refreshed ${PACKAGES.length} packages from pub.dev → src/data/pubStats.json`);
} catch (error) {
  if (!existsSync(OUTPUT)) {
    console.error(`[pub-stats] pub.dev unreachable (${error.message}) and no snapshot exists; cannot continue`);
    process.exit(1);
  }
  console.warn(`[pub-stats] pub.dev unreachable (${error.message}); keeping the committed snapshot`);
}
