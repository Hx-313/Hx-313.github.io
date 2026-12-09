import Layout from './Layout.jsx';
import HomePage from '../modules/home/presentation/HomePage.jsx';
import AboutPage from '../pages/about/AboutPage.jsx';
import ContactPage from '../pages/contact/ContactPage.jsx';
import ProjectsPage from '../pages/projects/ProjectsPage.jsx';
import ProjectDetailPage from '../pages/projects/ProjectDetailPage.jsx';
import NotFound from '../pages/not-found/NotFound.jsx';
import HirePage from '../pages/hire/HirePage.jsx';

export const routes = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'contact', element: <ContactPage /> },
      { path: 'hire', element: <HirePage /> },
      { path: 'projects', element: <ProjectsPage /> },
      { path: '404', element: <NotFound /> },
      {
        path: 'projects/:slug',
        element: <ProjectDetailPage />,
        getStaticPaths: () => [
          '/projects/readmate',
          '/projects/dietify',
          '/projects/wos',
          '/projects/speak-and-translate',
          '/projects/expenseflow',
          '/projects/smart_google_ads',
          '/projects/smart_inapp_purchase',
          '/projects/flutter_local_smart_notifications',
          '/projects/habit-tracker',
          '/projects/nextep-vpn',
          '/projects/lawyersaas',
        ],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
];

export default function App() {
  return null;
}
