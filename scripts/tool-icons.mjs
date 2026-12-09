// Builds public/assets/tool-icons.svg: one <symbol> per tool mark in the "How I build" section.
// The marks used to be react-icons components, which put about 30 KB of path data into the home
// page's JavaScript. As a sprite they are one cached file and cost the script nothing.
// Run `npm run tool-icons` after adding or changing a tool, and commit the sprite.
import { readFileSync, writeFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  SiAndroid, SiCloudflare, SiDocker, SiExpress, SiFlutter, SiGithub, SiGithubactions, SiHostinger,
  SiInsomnia, SiJetpackcompose, SiMongodb, SiMysql, SiNodedotjs, SiPostgresql, SiPostman, SiSqlite, SiVercel,
} from 'react-icons/si';
import { LuBrainCircuit } from 'react-icons/lu';
import { VscVscode } from 'react-icons/vsc';

// Sprite id -> react-icons component. Ids match the `icon` names in howIBuildText.js
// (postman is drawn as two marks, postman and insomnia).
const FROM_REACT_ICONS = {
  flutter: SiFlutter,
  'jetpack-compose': SiJetpackcompose,
  android: SiAndroid,
  nodejs: SiNodedotjs,
  express: SiExpress,
  postgresql: SiPostgresql,
  mongodb: SiMongodb,
  mysql: SiMysql,
  sqlite: SiSqlite,
  docker: SiDocker,
  cloudflare: SiCloudflare,
  vercel: SiVercel,
  hostinger: SiHostinger,
  github: SiGithub,
  'github-actions': SiGithubactions,
  ai: LuBrainCircuit,
  vscode: VscVscode,
  postman: SiPostman,
  insomnia: SiInsomnia,
};

// Multi-colour logos kept as plain SVG files next to this script. Their fills are theme tokens,
// which the page's CSS variables resolve where the mark is used.
const FROM_FILES = { firebase: 'scripts/tool-icons/firebase.svg', slack: 'scripts/tool-icons/slack.svg' };

// Presentation attributes on the icon's root that its shapes inherit (fill and stroke set-up).
const INHERITED = ['fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin'];

function toSymbol(id, svg) {
  const [, rootAttrs, inner] = svg.match(/^<svg([^>]*)>([\s\S]*)<\/svg>\s*$/) ?? [];
  if (inner === undefined) throw new Error(`${id}: not a single <svg> element`);
  const attr = (name) => rootAttrs.match(new RegExp(`[ ]${name}="([^"]*)"`))?.[1];
  const viewBox = attr('viewBox');
  if (!viewBox) throw new Error(`${id}: no viewBox`);
  const kept = INHERITED.filter((name) => attr(name) !== undefined).map((name) => ` ${name}="${attr(name)}"`).join('');
  return `<symbol id="${id}" viewBox="${viewBox}"${kept}>${inner.replace(/>\s+</g, '><').trim()}</symbol>`;
}

const symbols = [
  ...Object.entries(FROM_REACT_ICONS).map(([id, Icon]) => toSymbol(id, renderToStaticMarkup(createElement(Icon)))),
  ...Object.entries(FROM_FILES).map(([id, file]) => toSymbol(id, readFileSync(file, 'utf8').trim())),
];

const sprite = `<svg xmlns="http://www.w3.org/2000/svg">\n${symbols.join('\n')}\n</svg>\n`;
writeFileSync('public/assets/tool-icons.svg', sprite);
console.log(`public/assets/tool-icons.svg: ${symbols.length} symbols, ${(sprite.length / 1024).toFixed(1)} KB`);
