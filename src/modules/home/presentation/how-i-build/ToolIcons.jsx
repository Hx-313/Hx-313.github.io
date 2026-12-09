import { assetPath } from '../../../../shared/assetPath.js';

// Every tool mark is a <symbol> in one sprite file (built by scripts/tool-icons.mjs from react-icons
// and two logo files). Referencing it keeps about 30 KB of path data out of the home page's JavaScript:
// the browser fetches the sprite once and caches it.
const SPRITE = assetPath('/assets/tool-icons.svg');

function Mark({ id, className }) {
  return (
    <svg className={className} aria-hidden="true" focusable="false">
      <use href={`${SPRITE}#${id}`} />
    </svg>
  );
}

// Postman and Insomnia overlap inside one mark.
function PostmanInsomniaLogo({ className }) {
  return (
    <span className={`${className} tool-icon--postman-insomnia`} aria-hidden="true">
      <Mark id="postman" className="tool-sub-icon tool-sub-icon--postman" />
      <Mark id="insomnia" className="tool-sub-icon tool-sub-icon--insomnia" />
    </span>
  );
}

// Tool icon name (howIBuildText.js) -> sprite symbol id, or a component for a composite mark.
const TOOL_ICONS = {
  flutter: 'flutter',
  'jetpack-compose': 'jetpack-compose',
  android: 'android',
  firebase: 'firebase',
  nodejs: 'nodejs',
  express: 'express',
  postgresql: 'postgresql',
  mongodb: 'mongodb',
  mysql: 'mysql',
  sqlite: 'sqlite',
  docker: 'docker',
  cloudflare: 'cloudflare',
  vercel: 'vercel',
  hostinger: 'hostinger',
  github: 'github',
  'github-actions': 'github-actions',
  ai: 'ai',
  vscode: 'vscode',
  postman: PostmanInsomniaLogo,
  slack: 'slack',
};

export default function ToolIcon({ name, className = 'tool-icon' }) {
  const icon = TOOL_ICONS[name];

  if (!icon) return null;
  if (typeof icon !== 'string') {
    const Composite = icon;
    return <Composite className={`${className} tool-icon--${name}`} />;
  }

  return <Mark id={icon} className={`${className} tool-icon--${name}`} />;
}
