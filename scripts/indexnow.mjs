// Run after a deploy is live: `npm run indexnow`.
// Reads the LIVE sitemap (what is actually deployed) and sends every URL to IndexNow, which
// shares it with Bing (Edge, Copilot, ChatGPT search), Yandex, Seznam and Naver.
// The key file public/<key>.txt proves site ownership.
import { readdirSync } from 'node:fs';

const host = 'solithx.com';
const keyFile = readdirSync('public').find((name) => /^[a-f0-9]{32}\.txt$/.test(name));
if (!keyFile) throw new Error('No IndexNow key file (32 hex chars + .txt) in public/');
const key = keyFile.replace('.txt', '');

const sitemap = await (await fetch(`https://${host}/sitemap.xml`)).text();
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (urlList.length === 0) throw new Error('The live sitemap has no URLs');

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${keyFile}`, urlList }),
});

// 200 = received, 202 = accepted and the key is being checked. Anything else is a problem.
console.log(`IndexNow: ${response.status} ${response.statusText} for ${urlList.length} URLs`);
if (![200, 202].includes(response.status)) process.exitCode = 1;
