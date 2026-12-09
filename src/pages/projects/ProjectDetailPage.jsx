import { Link, useParams } from 'react-router-dom';
import { projects, showcaseProjects } from '../../data/projects.js';
import NotFound from '../not-found/NotFound.jsx';
import SEO from '../../shared/seo/SEO.jsx';
import Button from '../../shared/ui/Button.jsx';
import Card from '../../shared/ui/Card.jsx';
import ChapterHeader from '../../shared/ui/ChapterHeader.jsx';
import Tag from '../../shared/ui/Tag.jsx';
import { breadcrumbSchema, softwareAppSchema, wosEntitySchemas } from '../../core/constants/seo/schemas.js';
import { SEO_TEXT } from '../../core/constants/seo/seoText.js';
import { PROJECTS_PAGE_TEXT } from '../../core/constants/projects/projectsPageText.js';
import WosCaseStudy from './wos.jsx';
import PackageDetailPage from './PackageDetailPage.jsx';
import { findPackage } from '../../data/packages.js';
import AppDetailPage from './AppDetailPage.jsx';
import { findAppPage } from '../../data/appPages.js';
import { getStoreLinks } from './storeLinks.js';
import './project-detail.css';

const PROJECT_SLUG_ALIASES = Object.freeze({
  'speak-and-translate': 'speak',
});

// The archive record (store links, role, tech) for a home-list project.
const SHOWCASE_IDS = Object.freeze({ speak: 'translator' });

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const pkg = findPackage(slug);
  if (pkg) return <PackageDetailPage pkg={pkg} />;
  const appPage = findAppPage(slug);
  if (appPage) return <AppDetailPage app={appPage} />;

  const project = projects.find(({ id }) => id === (PROJECT_SLUG_ALIASES[slug] ?? slug));

  if (!project) return <NotFound />;

  const isWos = slug === 'wos';
  const detailSchemas = isWos
    ? [...wosEntitySchemas]
    : [
        breadcrumbSchema([
          { name: 'Home', url: '/' },
          { name: 'Projects', url: '/projects' },
          { name: project.name, url: `/projects/${slug}` },
        ]),
        softwareAppSchema({ ...project, id: slug }),
      ];

  const showcase = showcaseProjects.find(({ id }) => id === (SHOWCASE_IDS[project.id] ?? project.id));
  const storeLinks = showcase ? getStoreLinks(showcase) : [];
  const { detail } = PROJECTS_PAGE_TEXT;

  return (
    <>
      <SEO
        title={isWos ? SEO_TEXT.wosTitle : `${project.name} — ${SEO_TEXT.projectSuffix}`}
        description={isWos ? SEO_TEXT.wosDescription : project.description}
        schemas={detailSchemas}
        ogType="article"
      />
      {isWos ? (
        <WosCaseStudy />
      ) : (
        <article className="ui-page project-detail" aria-labelledby="project-title">
          <div className="project-detail__inner">
            <Link to={detail.backHref} className="project-detail__back">
              <span aria-hidden="true">←</span> {detail.back}
            </Link>

            <header className="project-detail__header">
              <ChapterHeader index={PROJECTS_PAGE_TEXT.chapter.index} label={`${detail.chapterLabel} · ${project.category}`} />
              <h1 id="project-title" className="ui-chapter-title">{project.name}</h1>
              <p className="project-detail__lead">{project.description}</p>
            </header>

            <Card variant="filled" tone={project.tone} className="project-detail__hero">
              <div className="ui-card__media project-detail__media">
                <img
                  src={project.image}
                  alt={project.imageAlt}
                  width={project.imageWidth}
                  height={project.imageHeight}
                  fetchPriority="high"
                  decoding="async"
                />
              </div>
            </Card>

            <div className="project-detail__facts">
              <div className="project-detail__platforms">
                <span className="project-detail__facts-label">{detail.platforms}</span>
                <ul className="project-detail__tags">
                  {project.platforms.map((platform) => (
                    <li key={platform}><Tag tone={project.tone}>{platform}</Tag></li>
                  ))}
                </ul>
              </div>
              <div className="project-detail__actions">
                {storeLinks.map(({ key, href, label }) => (
                  <Button key={key} href={href} external variant="ink" trailing="↗" aria-label={`${label} (${PROJECTS_PAGE_TEXT.store.aria})`}>
                    {detail.store.label} · {label}
                  </Button>
                ))}
                <Link to={detail.cta.href} className="ui-button ui-button--glossy ui-button--md">
                  <span className="ui-button__label">{detail.cta.label}</span>
                  <span className="ui-button__trailing" aria-hidden="true">↗</span>
                </Link>
              </div>
            </div>
          </div>
        </article>
      )}
    </>
  );
}
