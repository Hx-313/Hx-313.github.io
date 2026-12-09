// Run after a deploy is live: `npm run indexnow`.
// Sends every URL in public/sitemap.xml to IndexNow, which shares it with Bing (Edge, Copilot,
// ChatGPT search), Yandex, Seznam and Naver. The key file public/<key>.txt proves site ownership.
import { readFileSync, readdirSync } from 'node:fs';

const host = 'solithx.com';
const keyFile = readdirSync('public').find((name) => /^[a-f0-9]{32}\.txt$/.test(name));
if (!keyFile) throw new Error('No IndexNow key file (32 hex chars + .txt) in public/');
const key = keyFile.replace('.txt', '');

const urlList = [...readFileSync('public/sitemap.xml', 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${keyFile}`, urlList }),
});

// 200 = received, 202 = accepted and the key is being checked. Anything else is a problem.
console.log(`IndexNow: ${response.status} ${response.statusText} for ${urlList.length} URLs`);
if (![200, 202].includes(response.status)) process.exitCode = 1;
