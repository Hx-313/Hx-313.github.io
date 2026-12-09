import { useParams } from 'react-router-dom';
import NotFound from '../not-found/NotFound.jsx';
import SEO from '../../shared/seo/SEO.jsx';
import { wosEntitySchemas } from '../../core/constants/seo/schemas.js';
import { SEO_TEXT } from '../../core/constants/seo/seoText.js';
import WosCaseStudy from './wos.jsx';
import PackageDetailPage from './PackageDetailPage.jsx';
import { findPackage } from '../../data/packages.js';
import AppDetailPage from './AppDetailPage.jsx';
import { findAppPage } from '../../data/appPages.js';

// /projects/<slug>: packages render PackageDetailPage, every app renders the full AppDetailPage
// (src/data/appPages.js), and WOS keeps its own case study. Anything else is a 404.
export default function ProjectDetailPage() {
  const { slug } = useParams();
  const pkg = findPackage(slug);
  if (pkg) return <PackageDetailPage pkg={pkg} />;
  const appPage = findAppPage(slug);
  if (appPage) return <AppDetailPage app={appPage} />;
  if (slug !== 'wos') return <NotFound />;

  return (
    <>
      <SEO title={SEO_TEXT.wosTitle} description={SEO_TEXT.wosDescription} schemas={[...wosEntitySchemas]} ogType="article" />
      <WosCaseStudy />
    </>
  );
}
