import Layout from './Layout.jsx';
import HomePage from '../modules/home/presentation/HomePage.jsx';

// Every route except the home page loads its own chunk, so the home page ships only its own code
// (Phase 8 budget: home JS <= 120 KB gzipped). vite-react-ssg resolves `lazy` and awaits
// `getStaticPaths` at build time, so every page is still pre-rendered to HTML.
const page = (load) => () => load().then((module) => ({ Component: module.default }));

// Dynamic routes pre-render one page per record, read from the data: a new app, package or guide
// gets its page (and its sitemap entry, see scripts/build-sitemap.mjs) without touching this file.
const projectPage = () =>
  Promise.all([
    import('../pages/projects/ProjectDetailPage.jsx'),
    import('../data/appPages.js'),
    import('../data/packages.js'),
  ]).then(([module, { appPages }, { packages }]) => ({
    Component: module.default,
    getStaticPaths: () => ['/projects/wos', ...appPages.map(({ id }) => `/projects/${id}`), ...packages.map(({ id }) => `/projects/${id}`)],
  }));

const guidePage = () =>
  Promise.all([import('../pages/guides/GuidePage.jsx'), import('../data/guides.js')]).then(([module, { guideSlugs }]) => ({
    Component: module.default,
    getStaticPaths: () => guideSlugs,
  }));

export const routes = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'about', lazy: page(() => import('../pages/about/AboutPage.jsx')) },
      { path: 'contact', lazy: page(() => import('../pages/contact/ContactPage.jsx')) },
      { path: 'hire', lazy: page(() => import('../pages/hire/HirePage.jsx')) },
      { path: 'projects', lazy: page(() => import('../pages/projects/ProjectsPage.jsx')) },
      { path: 'projects/:slug', lazy: projectPage },
      { path: 'guides', lazy: page(() => import('../pages/guides/GuidesPage.jsx')) },
      { path: 'guides/:slug', lazy: guidePage },
      { path: 'labs/two-tills', lazy: page(() => import('../pages/labs/TwoTillsPage.jsx')) },
      { path: 'privacy', lazy: page(() => import('../pages/privacy/PrivacyPage.jsx')) },
      { path: '404', lazy: page(() => import('../pages/not-found/NotFound.jsx')) },
      { path: '*', lazy: page(() => import('../pages/not-found/NotFound.jsx')) },
    ],
  },
];

export default function App() {
  return null;
}
