import { Link } from 'react-router-dom';
import { APP_PAGE_TEXT } from '../../core/constants/projects/appPageText.js';
import { PROJECTS_PAGE_TEXT } from '../../core/constants/projects/projectsPageText.js';
import { SEO_TEXT } from '../../core/constants/seo/seoText.js';
import { breadcrumbSchema, faqSchema, softwareAppSchema } from '../../core/constants/seo/schemas.js';
import { findAppPage } from '../../data/appPages.js';
import CopyGuard from '../../shared/guard/CopyGuard.jsx';
import GuardedImage from '../../shared/guard/GuardedImage.jsx';
import SEO from '../../shared/seo/SEO.jsx';
import Button from '../../shared/ui/Button.jsx';
import Card from '../../shared/ui/Card.jsx';
import ChapterHeader from '../../shared/ui/ChapterHeader.jsx';
import Tag from '../../shared/ui/Tag.jsx';
import { getStoreLinks } from './storeLinks.js';
import './app-detail.css';

const { guard } = PROJECTS_PAGE_TEXT;

// One of the owner's pictures placed with a section: a wide graphic, or two to four phone captures.
// placement: 'side' (beside the section's text) | 'band' (full width under it; 'flip' swaps the sides).
// Every picture is a GuardedImage inside the page's CopyGuard.
function AppFigure({ figure, tone, placement, flip = false }) {
  if (!figure) return null;
  return (
    <figure className={`app-figure app-figure--${figure.kind} app-figure--${placement}${flip ? ' app-figure--flip' : ''}`}>
      <div
        className={`app-figure__frame app-figure__frame--${tone}`}
        data-count={figure.items.length}
        data-guard-media
        data-watermark={guard.watermark}
      >
        {figure.items.map((item) => (
          <div key={item.src} className="app-figure__item">
            <GuardedImage src={item.src} width={item.width} height={item.height} alt={item.alt} />
          </div>
        ))}
      </div>
      <figcaption className="app-figure__caption">{figure.caption}</figcaption>
    </figure>
  );
}

function Section({ id, title, children }) {
  return (
    <section className="app-section" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="app-section__title">{title}</h2>
      {children}
    </section>
  );
}

// Full app page template at /projects/<slug>. Content from src/data/appPages.js (user-facing only),
// chrome from APP_PAGE_TEXT. Sections without content (screenshots, spotlight) are left out.
// `app.figures` spreads the owner's pictures through the page (beside the overview, under the highlights,
// under the audience and trust lists, beside the questions) instead of one gallery. The whole page sits in
// the copy and screenshot guard used on /projects.
export default function AppDetailPage({ app }) {
  const { back, chapter, status, glance, sections, screenshots: shotsText, related, cta, store } = APP_PAGE_TEXT;
  const storeLinks = getStoreLinks(app);
  const figures = app.figures ?? {};
  const relatedApps = app.related.map(findAppPage).filter(Boolean);
  const statusLabel = status[app.status];
  // Rows the sources cannot back (e.g. pricing with no store listing) are left off, not guessed.
  const glanceRows = [
    [glance.platforms, app.platforms.join(' · ')],
    [glance.languages, app.languages],
    [glance.pricing, app.pricing],
    [glance.status, statusLabel],
    [glance.role, app.role],
  ].filter(([, value]) => value);
  const seoTitle = app.seoTitle ?? `${app.name} — ${SEO_TEXT.projectSuffix}`;
  const schemas = [
    breadcrumbSchema([
      { name: 'Home', url: '/' },
      { name: 'Projects', url: '/projects/' },
      { name: app.name, url: app.detailHref },
    ]),
    softwareAppSchema({ ...app, description: app.summary }),
    faqSchema(app.faq),
  ];

  return (
    <article className="ui-page app" aria-labelledby="app-title">
      <SEO title={seoTitle} description={app.summary} schemas={schemas} ogType="article" />

      <CopyGuard notice={guard.notice} className="app__inner">
        <Link to={back.href} className="app__back">
          <span aria-hidden="true">←</span> {back.label}
        </Link>

        <header className="app__header">
          <ChapterHeader index={chapter.index} label={`${chapter.label} · ${app.category}`} />
          <h1 id="app-title" className="ui-chapter-title">{app.name}</h1>
          <p className="app__lead">{app.summary}</p>
          <ul className="app__tags">
            <li><Tag tone={app.tone}>{statusLabel}</Tag></li>
            {app.platforms.map((platform) => (
              <li key={platform}><Tag>{platform}</Tag></li>
            ))}
          </ul>
        </header>

        <Card variant="filled" tone={app.tone} className="app-hero">
          <div className={`app-hero__art app-hero__art--${app.imageFit ?? 'cover'}`} data-guard-media data-watermark={guard.watermark}>
            <img
              src={app.image}
              alt={app.imageAlt}
              width={app.imageWidth}
              height={app.imageHeight}
              fetchPriority="high"
              decoding="async"
            />
          </div>

          <div className="app-hero__panel">
            <h2 className="app-hero__heading">{glance.heading}</h2>
            <dl className="app-glance">
              {glanceRows.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <div className="app-hero__actions">
              {storeLinks.map(({ key, href, label }) => (
                <Button key={key} href={href} external variant="ink" trailing="↗" aria-label={`${label} (${store.aria})`}>
                  {store.label} · {label}
                </Button>
              ))}
              <Link to={cta.href} className="ui-button ui-button--glossy ui-button--md">
                <span className="ui-button__label">{cta.label}</span>
                <span className="ui-button__trailing" aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </Card>

        <Section id="app-overview" title={sections.overview}>
          <div className={`app-section__body${figures.overview ? ' app-section__body--split' : ''}`}>
            <div className="app-prose">
              {app.overview.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <AppFigure figure={figures.overview} tone={app.tone} placement="side" />
          </div>
        </Section>

        <Section id="app-highlights" title={sections.highlights}>
          <ol className="app-highlights">
            {app.highlights.map(({ title, text }, index) => (
              <Card as="li" key={title} variant="outlined" className="app-highlight">
                <span className={`app-highlight__index app-highlight__index--${app.tone}`} aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h3 className="app-highlight__title">{title}</h3>
                <p className="app-highlight__text">{text}</p>
              </Card>
            ))}
          </ol>
          <AppFigure figure={figures.highlights} tone={app.tone} placement="band" />
        </Section>

        {app.screenshots.length > 0 && (
          <Section id="app-screens" title={sections.screenshots}>
            {app.screenshots.length > 1 && <p className="app-screens__hint">{shotsText.hint}</p>}
            <ul className="app-screens" aria-label={shotsText.aria} tabIndex={0}>
              {app.screenshots.map((shot) => (
                <li key={shot.src} className="app-screens__item" data-guard-media data-watermark={guard.watermark}>
                  <GuardedImage src={shot.src} width={shot.width} height={shot.height} alt={shot.alt} />
                </li>
              ))}
            </ul>
          </Section>
        )}

        <div className="app-split">
          <Section id="app-audience" title={sections.audience}>
            <ul className="app-audience">
              {app.audience.map((item) => (
                <li key={item} className="app-audience__item">{item}</li>
              ))}
            </ul>
          </Section>

          <Section id="app-trust" title={sections.trust}>
            <dl className="app-trust">
              {app.trust.map(({ title, text }) => (
                <div key={title} className="app-trust__item">
                  <dt className="app-trust__title">{title}</dt>
                  <dd className="app-trust__text">{text}</dd>
                </div>
              ))}
            </dl>
          </Section>
        </div>

        <AppFigure figure={figures.split} tone={app.tone} placement="band" flip />

        {app.spotlight && (
          <Section id="app-spotlight" title={sections.spotlight}>
            <Card variant="filled" tone={app.tone} className="app-spotlight">
              <img
                className="app-spotlight__image"
                src={app.spotlight.image}
                alt={app.spotlight.imageAlt}
                width={app.spotlight.imageWidth}
                height={app.spotlight.imageHeight}
                loading="lazy"
                decoding="async"
              />
              <div className="app-spotlight__copy">
                <h3 className="app-spotlight__title">{app.spotlight.title}</h3>
                <p className="app-spotlight__text">{app.spotlight.text}</p>
              </div>
            </Card>
          </Section>
        )}

        <Section id="app-faq" title={sections.faq}>
          <div className={`app-section__body${figures.faq ? ' app-section__body--split' : ''}`}>
            <div className="app-faq">
              {app.faq.map(({ question, answer }) => (
                <details key={question} className="app-faq__item">
                  <summary className="app-faq__question">{question}</summary>
                  <p className="app-faq__answer">{answer}</p>
                </details>
              ))}
            </div>
            <AppFigure figure={figures.faq} tone={app.tone} placement="side" />
          </div>
        </Section>

        {relatedApps.length > 0 && (
          <Section id="app-related" title={sections.related}>
            <ul className="app-related">
              {relatedApps.map((item) => (
                <li key={item.id}>
                  <Card variant="filled" tone={item.tone} interactive className="app-related__card">
                    <span className="ui-card__label">{item.category}</span>
                    <h3 className="ui-card__title">
                      <Link className="ui-card__link" to={item.detailHref}>{item.name}</Link>
                    </h3>
                    <p className="ui-card__text">{item.summary}</p>
                    <span className="ui-card__action" aria-hidden="true">
                      {related.cta} <span className="ui-card__arrow">↗</span>
                    </span>
                  </Card>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <aside className="app-cta" aria-labelledby="app-cta-title">
          <div>
            <h2 id="app-cta-title" className="app-cta__title">{cta.heading}</h2>
            <p className="app-cta__text">{cta.text}</p>
          </div>
          <Link to={cta.href} className="ui-button ui-button--glossy ui-button--md">
            <span className="ui-button__label">{cta.label}</span>
            <span className="ui-button__trailing" aria-hidden="true">↗</span>
          </Link>
        </aside>
      </CopyGuard>
    </article>
  );
}
