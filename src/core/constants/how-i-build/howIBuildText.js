function deepFreeze(obj) {
  Object.keys(obj).forEach((prop) => {
    if (typeof obj[prop] === 'object' && obj[prop] !== null && !Object.isFrozen(obj[prop])) {
      deepFreeze(obj[prop]);
    }
  });
  return Object.freeze(obj);
}

export const HOW_I_BUILD_TEXT = deepFreeze({
  chapter: { index: '06', label: 'How I build' },

  headline: 'Every layer gets a tool chosen for what it actually has to survive.',

  paragraph:
    'Flutter, with BLoC or Riverpod on a Clean Architecture base, plus Kotlin with Jetpack Compose and Android native, for the interface people use. Node.js and Express, REST APIs, PostgreSQL, MongoDB, MySQL, AI integrations and Firebase for the services and data behind it. Docker and Cloudflare to ship it. The stack follows the product, the workflow and the reliability it needs.',

  // Handwritten aside beside the copy.
  note: 'Architecture decides what’s possible. Clear ownership makes it shippable.',

  aria: {
    stack: 'The stack, layer by layer',
    layerTools: (name) => `${name} tools`,
  },

  // The headline's layers, top to bottom. Every tool below sits in exactly one layer.
  layers: [
    { id: 'interface', index: 'L1', name: 'Interface', role: 'What people tap, scroll and rely on every day.', tone: 'lime', tools: ['flutter', 'jetpack-compose', 'android'] },
    { id: 'services', index: 'L2', name: 'Services and data', role: 'APIs, storage and the logic behind the screens.', tone: 'sky', tools: ['nodejs', 'express', 'firebase', 'postgresql', 'mongodb', 'mysql', 'sqlite', 'ai-integration'] },
    { id: 'delivery', index: 'L3', name: 'Delivery', role: 'Builds, releases and hosting that keep it live.', tone: 'peach', tools: ['github-actions', 'docker', 'cloudflare', 'vercel', 'hostinger'] },
    { id: 'workbench', index: 'L4', name: 'Workbench', role: 'Where the work is written, tested and discussed.', tone: 'periwinkle', tools: ['github', 'vscode', 'postman-insomnia', 'slack'] },
  ],

  tools: [
    { id: 'flutter', name: 'Flutter', kind: 'Mobile app', icon: 'flutter' },
    { id: 'jetpack-compose', name: 'Jetpack Compose', kind: 'Kotlin native UI', icon: 'jetpack-compose' },
    { id: 'android', name: 'Android Native', kind: 'Native mobile', icon: 'android' },
    { id: 'firebase', name: 'Firebase', kind: 'Backend', icon: 'firebase' },
    { id: 'nodejs', name: 'Node.js', kind: 'API design', icon: 'nodejs' },
    { id: 'express', name: 'Express', kind: 'API framework', icon: 'express' },
    { id: 'postgresql', name: 'PostgreSQL', kind: 'Database', icon: 'postgresql' },
    { id: 'mongodb', name: 'MongoDB', kind: 'Database', icon: 'mongodb' },
    { id: 'mysql', name: 'MySQL', kind: 'Database', icon: 'mysql' },
    { id: 'sqlite', name: 'SQLite', kind: 'Database', icon: 'sqlite' },
    { id: 'ai-integration', name: 'AI Integration', kind: 'System design', icon: 'ai' },
    { id: 'github-actions', name: 'GitHub Actions', kind: 'CI/CD', icon: 'github-actions' },
    { id: 'docker', name: 'Docker', kind: 'Containers', icon: 'docker' },
    { id: 'cloudflare', name: 'Cloudflare', kind: 'Edge and DNS', icon: 'cloudflare' },
    { id: 'vercel', name: 'Vercel', kind: 'Deployment', icon: 'vercel' },
    { id: 'hostinger', name: 'Hostinger', kind: 'Deployment', icon: 'hostinger' },
    { id: 'github', name: 'GitHub', kind: 'Version control', icon: 'github' },
    { id: 'vscode', name: 'VS Code', kind: 'Editor', icon: 'vscode' },
    { id: 'postman-insomnia', name: 'Postman + Insomnia', kind: 'API design', icon: 'postman' },
    { id: 'slack', name: 'Slack', kind: 'Collaboration', icon: 'slack' },
  ],
});
