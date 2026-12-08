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
    'Flutter and Android native for the interface people use. Node.js, REST APIs, MongoDB, MySQL, AI integrations, and Firebase for the services and data layer behind it. The stack follows the product, the workflow, and the reliability it needs.',

  // Handwritten aside beside the copy.
  note: 'Architecture decides what’s possible. Clear ownership makes it shippable.',

  aria: {
    toolGrid: 'Technologies and development tools',
  },

  tools: [
    { id: 'flutter', name: 'Flutter', kind: 'Mobile app', icon: 'flutter' },
    { id: 'android', name: 'Android Native', kind: 'Native mobile', icon: 'android' },
    { id: 'firebase', name: 'Firebase', kind: 'Backend', icon: 'firebase' },
    { id: 'nodejs', name: 'Node.js', kind: 'API design', icon: 'nodejs' },
    { id: 'mongodb', name: 'MongoDB', kind: 'Database', icon: 'mongodb' },
    { id: 'mysql', name: 'MySQL', kind: 'Database', icon: 'mysql' },
    { id: 'sqlite', name: 'SQLite', kind: 'Database', icon: 'sqlite' },
    { id: 'ai-integration', name: 'AI Integration', kind: 'System design', icon: 'ai' },
    { id: 'github-actions', name: 'GitHub Actions', kind: 'CI/CD', icon: 'github-actions' },
    { id: 'vercel', name: 'Vercel', kind: 'Deployment', icon: 'vercel' },
    { id: 'hostinger', name: 'Hostinger', kind: 'Deployment', icon: 'hostinger' },
    { id: 'github', name: 'GitHub', kind: 'Version control', icon: 'github' },
    { id: 'vscode', name: 'VS Code', kind: 'Editor', icon: 'vscode' },
    { id: 'postman-insomnia', name: 'Postman + Insomnia', kind: 'API design', icon: 'postman' },
    { id: 'slack', name: 'Slack', kind: 'Collaboration', icon: 'slack' },
  ],
});
