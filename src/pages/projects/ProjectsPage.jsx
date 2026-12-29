import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PROJECTS_PAGE_TEXT } from '../../core/constants/projects/projectsPageText.js';
import { SEO_TEXT } from '../../core/constants/seo/seoText.js';
import { breadcrumbSchema, projectsItemListSchema } from '../../core/constants/seo/schemas.js';
import { showcaseProjects } from '../../data/projects.js';
import { packages } from '../../data/packages.js';
import { appPages } from '../../data/appPages.js';
import ContactSection from '../../modules/contact/presentation/ContactSection.jsx';
import { phoneSrcSet } from '../../shared/phoneSrcSet.js';
import SEO from '../../shared/seo/SEO.jsx';
import CopyGuard from '../../shared/guard/CopyGuard.jsx';
import Button from '../../shared/ui/Button.jsx';
import Card from '../../shared/ui/Card.jsx';
import ChapterHeader from '../../shared/ui/ChapterHeader.jsx';
import Pill from '../../shared/ui/Pill.jsx';
import Tag from '../../shared/ui/Tag.jsx';
import breakable from '../../shared/ui/breakable.jsx';
import LabTeaser from '../labs/LabTeaser.jsx';
import { getStoreLinks } from './storeLinks.js';
import './projects-page.css';

// Every app has a full page and one record in appPages.js; showcaseProjects holds archive-only
// records (WOS); open-source packages come from packages.js. No app is listed twice.
const archiveRecords = [...showcaseProjects, ...appPages, ...packages];
const FILTER_KINDS = ['all', 'app', 'package', 'system'];
const { guard } = PROJECTS_PAGE_TEXT;

// Mix the archive: deal the kinds out in turn (app, system, package, app, ...) so similar records never
// sit in one block. Deterministic, so the pre-rendered HTML matches the client.
function interleaveByKind(records) {
  const queues = FILTER_KINDS.slice(1).map((kind) => records.filter((record) => record.kind === kind));
  const mixed = [];
  while (queues.some((queue) => queue.length)) {
    for (const queue of queues) if (queue.length) mixed.push(queue.shift());
  }
  return mixed;
}

function StoreLinks({ project, featured = false }) {
  const links = getStoreLinks(project);
  const { card, store } = PROJECTS_PAGE_TEXT;
  if (links.length === 0 && !project.detailHref && !project.links?.pub) return null;

  return (
    <div className="archive-card__stores">
      {project.detailHref && (
        <Link to={project.detailHref} className={`ui-button ui-button--${featured ? 'ink' : 'outline'} ui-button--${featured ? 'md' : 'sm'}`}>
          <span className="ui-button__label">{project.kind === 'package' ? card.viewPackage : card.view}</span>
          <span className="ui-button__trailing" aria-hidden="true">→</span>
        </Link>
      )}
      {project.links?.pub && (
        <Button href={project.links.pub} external variant="outline" size={featured ? 'md' : 'sm'} trailing="↗" aria-label={`${card.pub} (${store.aria})`}>
          {card.pub}
        </Button>
      )}
      {links.map(({ key, href, label }) => (
        <Button
          key={key}
          href={href}
          external
          variant={featured ? 'ink' : 'outline'}
          size={featured ? 'md' : 'sm'}
          trailing="↗"
          aria-label={`${label} (${store.aria})`}
        >
          {featured ? `${store.prefix} ${label}` : label}
        </Button>
      ))}
    </div>
  );
}

function ProjectMeta({ project }) {
  return (
    <dl className="archive-card__meta">
      {project.role && (
        <div>
          <dt>{PROJECTS_PAGE_TEXT.card.role}</dt>
          <dd>{project.role}</dd>
        </div>
      )}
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

// Packages have no screenshots: the media slot carries decorative 3D art, the pub name and live version.
function CardMedia({ project }) {
  if (project.image) {
    return (
      <div
        className={`ui-card__media archive-card__media archive-card__media--${project.tone}${project.imageFit === 'contain' ? ' archive-card__media--contain' : ''}`}
        data-guard-media
        data-watermark={guard.watermark}
      >
        <img
          src={project.image}
          {...phoneSrcSet(project.image, project.imageWidth)}
          alt={project.imageAlt}
          width={project.imageWidth}
          height={project.imageHeight}
          loading="lazy"
          decoding="async"
        />
      </div>
    );
  }
  return (
    <div className={`ui-card__media archive-card__media archive-card__media--${project.tone} archive-card__media--mark`} aria-hidden="true">
      {project.art ? (
        <div className="archive-card__art">
          {project.art.map((src, index) => (
            <img key={src} className={`archive-card__art-img archive-card__art-img--${index + 1}`} src={src} alt="" width="256" height="256" loading="lazy" decoding="async" />
          ))}
        </div>
      ) : null}
      <span className="archive-card__mark-kicker">
        {PROJECTS_PAGE_TEXT.card.pub} · v{project.stats.version}
      </span>
      <span className="archive-card__mark">{breakable(project.name)}</span>
    </div>
  );
}

// One project per row: media on one side, the minor details on the other; rows alternate sides.
function ProjectCard({ project, position, total }) {
  return (
    <Card as="li" variant="outlined" className="archive-card archive-card--row" id={project.id} aria-labelledby={`${project.id}-title`}>
      <CardMedia project={project} />
      <div className="archive-card__body">
        <p className="archive-card__index" aria-hidden="true">{PROJECTS_PAGE_TEXT.archive.position(position, total)}</p>
        <p className="archive-card__label">
          <Tag tone={project.tone}>{project.category}</Tag>
          {project.status === 'in-development' && <Tag>{PROJECTS_PAGE_TEXT.card.inDevelopment}</Tag>}
        </p>
        <h3 id={`${project.id}-title`} className="archive-card__title">{breakable(project.name)}</h3>
        <p className="archive-card__text">{project.summary}</p>
        <ProjectMeta project={project} />
        <ProjectDetails project={project} />
        <StoreLinks project={project} />
      </div>
    </Card>
  );
}

function KindFilter({ value, onChange }) {
  const { filter } = PROJECTS_PAGE_TEXT;
  return (
    <Pill as="div" role="group" aria-label={filter.aria} className="archive-filter">
      {FILTER_KINDS.map((kind) => (
        <button
          key={kind}
          type="button"
          className="archive-filter__option"
          aria-pressed={value === kind}
          onClick={() => onChange(kind)}
        >
          {filter[kind]}
        </button>
      ))}
    </Pill>
  );
}

const projectsSchemas = [
  breadcrumbSchema([
    { name: 'Home', url: '/' },
    { name: 'Projects', url: '/projects/' },
  ]),
  projectsItemListSchema(archiveRecords.map(({ name, id, detailHref }) => ({ name, id, detailHref }))),
];

export default function ProjectsPage() {
  const [kind, setKind] = useState('all');
  const visible = kind === 'all' ? archiveRecords : archiveRecords.filter((project) => project.kind === kind);
  const featured = visible.find((project) => project.featured);
  const archive = visible.filter((project) => project !== featured);
  const rows = interleaveByKind(archive);
  const { chapter, headline, lead, featured: featuredText, archive: archiveText, contact } = PROJECTS_PAGE_TEXT;

  return (
    <div className="ui-page projects-page">
      <SEO title={SEO_TEXT.projectsTitle} description={SEO_TEXT.projectsDescription} schemas={projectsSchemas} />

      <CopyGuard notice={guard.notice} className="projects-page__inner">
        <header className="projects-page__intro">
          <ChapterHeader index={chapter.index} label={chapter.label} />
          <h1 className="ui-chapter-title">
            {headline.lead} <span className="ui-chapter-title__soft">{headline.soft}</span>
          </h1>
          <p className="projects-page__lead">{lead}</p>
          <KindFilter value={kind} onChange={setKind} />
        </header>

        {featured && (
          <Card as="section" variant="filled" tone={featured.tone} className="archive-featured" id={featured.id} aria-labelledby="featured-project-title">
            <div className="ui-card__media archive-featured__media" data-guard-media data-watermark={guard.watermark}>
              <img
                src={featured.image}
                {...phoneSrcSet(featured.image, featured.imageWidth)}
                alt={featured.imageAlt}
                width={featured.imageWidth}
                height={featured.imageHeight}
                loading="eager"
                decoding="async"
                fetchpriority="high"
              />
            </div>
            <div className="archive-featured__copy">
              <p className="ui-card__label">{featuredText.label} · {featured.category}</p>
              <h2 id="featured-project-title" className="archive-featured__title">{featured.name}</h2>
              <p className="archive-featured__text">{featured.summary}</p>
              <ul className="archive-featured__proof">
                {featured.proof?.map((point) => (
                  <li key={point}><Tag>{point}</Tag></li>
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
            <span className="archive__count" aria-live="polite">
              {String(archive.length).padStart(2, '0')} {archiveText.countSuffix}
            </span>
          </div>

          <ol className="archive__rows" aria-label={archiveText.aria}>
            {rows.map((project, index) => (
              <ProjectCard key={project.id} project={project} position={index + 1} total={rows.length} />
            ))}
          </ol>
        </section>
      </CopyGuard>

      <div className="projects-lab"><LabTeaser /></div>

      <ContactSection kickerLabel={contact.kickerLabel} titleAccent={contact.titleAccent} lead={contact.lead} />
    </div>
  );
}
