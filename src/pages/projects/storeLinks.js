import { PROJECTS_PAGE_TEXT } from '../../core/constants/projects/projectsPageText.js';

const STORE_HOSTS = Object.freeze({ googlePlay: 'play.google.com', appStore: 'apps.apple.com' });

// Only real, https store listings get a button; placeholder links are dropped.
export function getStoreLinks(project) {
  return Object.entries(STORE_HOSTS).flatMap(([key, host]) => {
    const href = project.storeLinks?.[key];
    if (!href) return [];
    try {
      const url = new URL(href);
      return url.protocol === 'https:' && url.hostname === host && url.pathname.length > 1
        ? [{ key, href, label: PROJECTS_PAGE_TEXT.store[key] }]
        : [];
    } catch {
      return [];
    }
  });
}
