export function assetPath(path) {
  const cleanPath = path.replace(/^\/+/, '');
  // Vite injects import.meta.env; plain Node (contract tests importing data files) falls back to the root.
  const base = import.meta.env?.BASE_URL ?? '/';
  return `${base}${cleanPath}`;
}
