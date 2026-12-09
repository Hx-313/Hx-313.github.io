// Post-build: publish the pre-rendered 404 page at the root so unknown URLs get a real 404 status
// instead of the host's single-page-app fallback (the homepage with 200, a soft 404 for search engines).
import { copyFileSync, existsSync } from 'node:fs';

const source = 'dist/404/index.html';
if (!existsSync(source)) throw new Error(`${source} is missing: the 404 route was not pre-rendered`);
copyFileSync(source, 'dist/404.html');
console.log('[postbuild] dist/404.html written');
