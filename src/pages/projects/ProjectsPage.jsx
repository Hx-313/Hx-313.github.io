import { PROJECTS_PAGE_TEXT } from '../../core/constants/projects/projectsPageText.js';
import { SEO_TEXT } from '../../core/constants/seo/seoText.js';
import { breadcrumbSchema, projectsItemListSchema } from '../../core/constants/seo/schemas.js';
import { showcaseProjects } from '../../data/projects.js';
import ContactSection from '../../modules/contact/presentation/ContactSection.jsx';
import SEO from '../../shared/seo/SEO.jsx';
import Button from '../../shared/ui/Button.jsx';
import Card from '../../shared/ui/Card.jsx';
import ChapterHeader from '../../shared/ui/ChapterHeader.jsx';
import Tag from '../../shared/ui/Tag.jsx';
import { getStoreLinks } from './storeLinks.js';
import './projects-page.css';

function StoreLinks({ project, featured = false }) {
  const links = getStoreLinks(project);
  if (links.length === 0) return null;

  return (
    <div className="archive-card__stores">
      {links.map(({ key, href, label }) => (
        <Button
          key={key}
          href={href}
          external
          variant={featured ? 'ink' : 'outline'}
          size={featured ? 'md' : 'sm'}
          trailing="↗"
          aria-label={`${label} (${PROJECTS_PAGE_TEXT.store.aria})`}
        >
          {featured ? `${PROJECTS_PAGE_TEXT.store.prefix} ${label}` : label}
        </Button>
      ))}
    </div>
  );
}

function ProjectMeta({ project }) {
  return (
    <dl className="archive-card__meta">
      <div>
        <dt>{PROJECTS_PAGE_TEXT.card.role}</dt>
        <dd>{project.role}</dd>
      </div>
      <div>
        <dt>{PROJECTS_PAGE_TEXT.card.builtWith}</dt>
        <dd>{project.tech}</dd>
      </div>
    </dl>
  );
}

function ProjectDetails({ project }) {
  return (
    <details className="archive-card__details">
      <summary>{PROJECTS_PAGE_TEXT.card.details}</summary>
      <div className="archive-card__details-body">
        <p>{project.description}</p>
        <dl className="archive-card__meta">
          <div>
            <dt>{project.toolsLabel || PROJECTS_PAGE_TEXT.card.tools}</dt>
            <dd>{project.tools}</dd>
          </div>
          <div>
            <dt>{PROJECTS_PAGE_TEXT.card.platforms}</dt>
            <dd>{project.platforms.join(' · ')}</dd>
          </div>
        </dl>
      </div>
    </details>
  );
}

function ProjectCard({ project }) {
  return (
    <Card as="li" variant="outlined" className="archive-card" id={project.id} aria-labelledby={`${project.id}-title`}>
      <div className={`ui-card__media archive-card__media archive-card__media--${project.tone}`}>
        <img
          src={project.image}
          alt={project.imageAlt}
          width={project.imageWidth}
          height={project.imageHeight}
          loading="lazy"
          decoding="async"
        />
      </div>
      <p className="archive-card__label">
        <Tag tone={project.tone}>{project.category}</Tag>
      </p>
      <h3 id={`${project.id}-title`} className="archive-card__title">{project.name}</h3>
      <p className="archive-card__text">{project.summary}</p>
      <ProjectMeta project={project} />
      <ProjectDetails project={project} />
      <StoreLinks project={project} />
    </Card>
  );
}

const projectsSchemas = [
  breadcrumbSchema([
    { name: 'Home', url: '/' },
    { name: 'Projects', url: '/projects' },
  ]),
  projectsItemListSchema(showcaseProjects.map(({ name, id }) => ({ name, id }))),
];

export default function ProjectsPage() {
  const featured = showcaseProjects.find((project) => project.featured);
  const archive = showcaseProjects.filter((project) => !project.featured);
  const { chapter, headline, lead, featured: featuredText, archive: archiveText, contact } = PROJECTS_PAGE_TEXT;

  return (
    <div className="ui-page projects-page">
      <SEO title={SEO_TEXT.projectsTitle} description={SEO_TEXT.projectsDescription} schemas={projectsSchemas} />

      <div className="projects-page__inner">
        <header className="projects-page__intro">
          <ChapterHeader index={chapter.index} label={chapter.label} />
          <h1 className="ui-chapter-title">
            {headline.lead} <span className="ui-chapter-title__soft">{headline.soft}</span>
          </h1>
          <p className="projects-page__lead">{lead}</p>
        </header>

        {featured && (
          <Card as="section" variant="filled" tone={featured.tone} className="archive-featured" id={featured.id} aria-labelledby="featured-project-title">
            <div className="ui-card__media archive-featured__media">
              <img
                src={featured.image}
                alt={featured.imageAlt}
                width={featured.imageWidth}
                height={featured.imageHeight}
                loading="eager"
                decoding="async"
                fetchPriority="high"
              />
            </div>
            <div className="archive-featured__copy">
              <p className="ui-card__label">{featuredText.label} · {featured.category}</p>
              <h2 id="featured-project-title" className="archive-featured__title">{featured.name}</h2>
              <p className="archive-featured__text">{featured.summary}</p>
              <ul className="archive-featured__proof">
                {featured.highlights?.map((highlight) => (
                  <li key={highlight}><Tag>{highlight}</Tag></li>
                ))}
                <li><Tag>{featured.platforms.join(' · ')}</Tag></li>
              </ul>
              <ProjectMeta project={featured} />
              <ProjectDetails project={featured} />
              <StoreLinks project={featured} featured />
            </div>
          </Card>
        )}

        <section className="archive" aria-labelledby="project-archive-title">
          <div className="archive__heading">
            <div>
              <h2 id="project-archive-title" className="archive__title">{archiveText.heading}</h2>
              <p className="archive__text">{archiveText.description}</p>
            </div>
            <span className="archive__count">
              {String(archive.length).padStart(2, '0')} {archiveText.countSuffix}
            </span>
          </div>

          <ul className="archive__grid" aria-label={archiveText.aria}>
            {archive.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </ul>
        </section>
      </div>

      <ContactSection kickerLabel={contact.kickerLabel} titleAccent={contact.titleAccent} lead={contact.lead} />
    </div>
  );
}
