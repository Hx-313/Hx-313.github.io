import { Link, useParams } from 'react-router-dom';
import { GUIDES_TEXT } from '../../core/constants/guides/guidesText.js';
import { breadcrumbSchema, faqSchema, guideArticleSchema } from '../../core/constants/seo/schemas.js';
import { findGuide, guidePath, guidesForPackage } from '../../data/guides.js';
import { findPackage } from '../../data/packages.js';
import NotFound from '../not-found/NotFound.jsx';
import SEO from '../../shared/seo/SEO.jsx';
import Card from '../../shared/ui/Card.jsx';
import ChapterHeader from '../../shared/ui/ChapterHeader.jsx';
import CopyButton from '../../shared/ui/CopyButton.jsx';
import breakable from '../../shared/ui/breakable.jsx';
import './guides.css';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Deterministic (UTC, en digits) so the pre-rendered HTML matches hydration everywhere.
const formatDate = (iso) => {
  const date = new Date(`${iso}T00:00:00Z`);
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
};

const TABLE_ID = 'side-by-side';
const CHOOSE_ID = 'which-one';
const FAQ_ID = 'questions';
const SOURCES_ID = 'sources';

function Section({ id, title, children, className = '' }) {
  return (
    <section id={id} className={`guide-section ${className}`.trim()} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="guide-section__title">{title}</h2>
      {children}
    </section>
  );
}

function ExternalLink({ href, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="ui-visually-hidden"> ({GUIDES_TEXT.code.external})</span>
    </a>
  );
}

// A snippet: label bar with a copy button, a horizontally scrolling <pre>, and the README it came from.
function CodeBlock({ label, language, code, source }) {
  const text = GUIDES_TEXT.code;
  return (
    <figure className="guide-code">
      <figcaption className="guide-code__bar">
        <span className="guide-code__label">{label}</span>
        <CopyButton
          text={code}
          labels={{ copy: text.copy, copied: text.copied, copyAria: text.copyAria(label), copiedAria: text.copiedAria }}
        />
      </figcaption>
      <pre className="guide-code__pre" tabIndex={0} role="region" aria-label={text.regionAria(label)}>
        <code className={`language-${language}`}>{code}</code>
      </pre>
      {source ? (
        <p className="guide-code__source">
          {text.source}{' '}
          <ExternalLink href={source.href}>{source.label}</ExternalLink>
        </p>
      ) : null}
    </figure>
  );
}

// One developer guide at /guides/<slug>: a how-to (TechArticle) or an honest comparison (Article).
// Content from src/data/guides.js, chrome from GUIDES_TEXT, package facts from src/data/packages.js.
export default function GuidePage() {
  const { slug } = useParams();
  const guide = findGuide(slug);
  const pkg = guide ? findPackage(guide.pubName) : undefined;
  if (!guide || !pkg) return <NotFound />;

  const { chapter, kinds, meta, back, toc, answer, disclosure, comparison, sections, related, cta, author, seo } = GUIDES_TEXT;
  const isComparison = guide.kind === 'comparison';
  const official = guide.official;
  const isBehind = pkg.stats.version !== guide.writtenFor;
  const siblings = guidesForPackage(pkg.id).filter((item) => item.slug !== guide.slug);

  const tocItems = [
    ...(isComparison ? [{ id: TABLE_ID, title: comparison.tableHeading }] : []),
    ...guide.sections.map(({ id, heading }) => ({ id, title: heading })),
    ...(isComparison ? [{ id: CHOOSE_ID, title: comparison.chooseHeading }] : []),
    { id: FAQ_ID, title: sections.faq },
    { id: SOURCES_ID, title: sections.sources },
  ];

  const schemas = [
    breadcrumbSchema([
      { name: seo.crumbHome, url: '/' },
      { name: seo.crumbGuides, url: back.href },
      { name: guide.title, url: guidePath(guide.slug) },
    ]),
    guideArticleSchema(guide, pkg),
    faqSchema(guide.faq),
  ];

  return (
    <article className="ui-page guide" aria-labelledby="guide-title">
      <SEO title={guide.seoTitle} description={guide.description} schemas={schemas} ogType="article" />

      <div className="guide__inner">
        <Link to={back.href} className="guide__back">
          <span aria-hidden="true">←</span> {back.label}
        </Link>

        <header className="guide__header">
          <ChapterHeader index={chapter.index} label={`${chapter.label} · ${kinds[guide.kind]}`} />
          <h1 id="guide-title" className="ui-chapter-title guide__title">{breakable(guide.title)}</h1>

          <dl className="guide-meta" aria-label={meta.label}>
            <div>
              <dt>{meta.author}</dt>
              <dd><Link to={author.href} className="guide-meta__author">{author.name}</Link></dd>
            </div>
            <div>
              <dt>{meta.updated}</dt>
              <dd><time dateTime={guide.dateModified}>{formatDate(guide.dateModified)}</time></dd>
            </div>
            <div>
              <dt>{meta.writtenFor}</dt>
              <dd>
                <code className="guide-meta__code">{pkg.name} {guide.writtenFor}</code>
                {isBehind ? <span className="guide-meta__note">{meta.latest(pkg.stats.version)}</span> : null}
              </dd>
            </div>
            {official ? (
              <div>
                <dt>{meta.official}</dt>
                <dd><code className="guide-meta__code">{official.name} {official.version}</code></dd>
              </div>
            ) : null}
          </dl>
        </header>

        <Card as="section" variant="filled" tone={pkg.tone} className="guide-answer" aria-labelledby="guide-answer-label">
          <h2 id="guide-answer-label" className="guide-answer__label">{answer.label}</h2>
          <p className="guide-answer__text">{guide.answer}</p>
        </Card>

        {isComparison ? (
          <aside className="guide-disclosure" aria-labelledby="guide-disclosure-label">
            <h2 id="guide-disclosure-label" className="guide-disclosure__label">{disclosure.label}</h2>
            <p className="guide-disclosure__text">{guide.disclosure}</p>
          </aside>
        ) : null}

        <nav className="guide-toc" aria-labelledby="guide-toc-title">
          <h2 id="guide-toc-title" className="guide-toc__title">{toc.heading}</h2>
          <ol className="guide-toc__list">
            {tocItems.map(({ id, title }) => (
              <li key={id}><a href={`#${id}`} className="guide-toc__link">{title}</a></li>
            ))}
          </ol>
        </nav>

        {isComparison ? (
          <Section id={TABLE_ID} title={comparison.tableHeading}>
            <div className="guide-table-wrap" tabIndex={0} role="region" aria-labelledby="guide-table-caption">
              <table className="guide-table">
                <caption id="guide-table-caption" className="guide-table__caption">
                  {comparison.tableCaption(official.name, pkg.name)}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">{comparison.aspect}</th>
                    <th scope="col">{official.name}</th>
                    <th scope="col">{pkg.name}</th>
                  </tr>
                </thead>
                <tbody>
                  {guide.table.rows.map((row) => (
                    <tr key={row.aspect}>
                      <th scope="row">{row.aspect}</th>
                      <td>{row.official}</td>
                      <td>{row.pkg}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>
        ) : null}

        {guide.sections.map(({ id, heading, body, list, code }) => (
          <Section key={id} id={id} title={heading}>
            {body?.map((paragraph) => (
              <p key={paragraph} className="guide-prose">{paragraph}</p>
            ))}
            {list ? (
              <ul className="guide-list">
                {list.map((item) => (
                  <li key={item} className="guide-list__item">{item}</li>
                ))}
              </ul>
            ) : null}
            {code?.map((block) => (
              <CodeBlock key={block.label} {...block} />
            ))}
          </Section>
        ))}

        {isComparison ? (
          <Section id={CHOOSE_ID} title={comparison.chooseHeading}>
            <div className="guide-choose">
              <Card as="div" variant="outlined" className="guide-choose__card">
                <h3 className="guide-choose__title">{comparison.chooseOfficial(official.name)}</h3>
                <ul className="guide-list">
                  {guide.choose.official.map((item) => (
                    <li key={item} className="guide-list__item">{item}</li>
                  ))}
                </ul>
              </Card>
              <Card as="div" variant="filled" tone={pkg.tone} className="guide-choose__card">
                <h3 className="guide-choose__title">{comparison.choosePackage(pkg.name)}</h3>
                <ul className="guide-list">
                  {guide.choose.pkg.map((item) => (
                    <li key={item} className="guide-list__item">{item}</li>
                  ))}
                </ul>
              </Card>
            </div>
          </Section>
        ) : null}

        <Section id={FAQ_ID} title={sections.faq}>
          <dl className="guide-faq">
            {guide.faq.map(({ question, answer: reply }) => (
              <div key={question} className="guide-faq__item">
                <dt className="guide-faq__question">{question}</dt>
                <dd className="guide-faq__answer">{reply}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section id={SOURCES_ID} title={sections.sources}>
          <ul className="guide-sources">
            {guide.sources.map(({ label, href }) => (
              <li key={href}><ExternalLink href={href}>{label}</ExternalLink></li>
            ))}
          </ul>
        </Section>

        <Section id="keep-going" title={sections.related}>
          <ul className="guide-related">
            <li>
              <Card variant="filled" tone={pkg.tone} interactive className="guide-related__card">
                <span className="ui-card__label">{related.package}</span>
                <h3 className="ui-card__title guide-related__title guide-related__title--mono">
                  <Link className="ui-card__link" to={pkg.detailHref}>{pkg.name}</Link>
                </h3>
                <p className="ui-card__text">{pkg.summary}</p>
              </Card>
            </li>
            {siblings.map((item) => (
              <li key={item.slug}>
                <Card variant="outlined" interactive className="guide-related__card">
                  <span className="ui-card__label">{related[item.kind]}</span>
                  <h3 className="ui-card__title guide-related__title">
                    <Link className="ui-card__link" to={guidePath(item.slug)}>{breakable(item.title)}</Link>
                  </h3>
                  <p className="ui-card__text">{item.description}</p>
                </Card>
              </li>
            ))}
            <li>
              <Card variant="outlined" interactive className="guide-related__card">
                <span className="ui-card__label">{related.label}</span>
                <h3 className="ui-card__title guide-related__title">
                  <Link className="ui-card__link" to={back.href}>{related.hub}</Link>
                </h3>
                <p className="ui-card__text">{related.hubText}</p>
              </Card>
            </li>
          </ul>
        </Section>

        <aside className="guide-cta" aria-labelledby="guide-cta-title">
          <div>
            <h2 id="guide-cta-title" className="guide-cta__title">{cta.heading}</h2>
            <p className="guide-cta__text">{cta.text}</p>
          </div>
          <Link to={cta.href} className="ui-button ui-button--glossy ui-button--md">
            <span className="ui-button__label">{cta.label}</span>
            <span className="ui-button__trailing" aria-hidden="true">↗</span>
          </Link>
        </aside>
      </div>
    </article>
  );
}
