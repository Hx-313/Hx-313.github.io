import { Link } from 'react-router-dom';
import { PACKAGES_TEXT } from '../../core/constants/projects/packagesText.js';
import { PROJECT_CTA_TEXT } from '../../core/constants/projects/projectCtaText.js';
import { SEO_TEXT } from '../../core/constants/seo/seoText.js';
import { breadcrumbSchema, faqSchema, softwareSourceCodeSchema } from '../../core/constants/seo/schemas.js';
import { findPackage, packageStatsMeta } from '../../data/packages.js';
import { findGuide, guidePath, guidesForPackage } from '../../data/guides.js';
import SEO from '../../shared/seo/SEO.jsx';
import Button from '../../shared/ui/Button.jsx';
import Card from '../../shared/ui/Card.jsx';
import ChapterHeader from '../../shared/ui/ChapterHeader.jsx';
import CopyButton from '../../shared/ui/CopyButton.jsx';
import Tag from '../../shared/ui/Tag.jsx';
import breakable from '../../shared/ui/breakable.jsx';
import { ProjectCtaBand, ProjectCtaPanel, StartLink } from './ProjectCta.jsx';
import './package-detail.css';

const { package: ctaText } = PROJECT_CTA_TEXT;

/** Full suffix when it fits in 60 characters, the short one for long package names. */
const packageTitle = (name) => {
  const full = `${name} — ${SEO_TEXT.packageSuffix}`;
  return full.length <= 60 ? full : `${name} — ${SEO_TEXT.packageSuffixShort}`;
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Deterministic formatting (UTC, en digits) so the pre-rendered HTML matches hydration everywhere.
const formatDate = (iso) => {
  const date = new Date(iso);
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
};
const formatCount = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

function Stat({ label, value, detail }) {
  return (
    <div className="pkg-stat">
      <dt className="pkg-stat__label">{label}</dt>
      <dd className="pkg-stat__value">
        {value}
        {detail ? <span className="pkg-stat__detail">{detail}</span> : null}
      </dd>
    </div>
  );
}

function Section({ id, title, children, className = '' }) {
  return (
    <section className={`pkg-section ${className}`.trim()} aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="pkg-section__title">{title}</h2>
      {children}
    </section>
  );
}

// Open-source package page at /projects/<pub-name>. Content from src/data/packages.js, chrome from PACKAGES_TEXT,
// numbers from the pub.dev snapshot refreshed at build time.
export default function PackageDetailPage({ pkg }) {
  const { install, links, stats: statsText, facts, sections, platformsTable, quickStart, related, guides: guidesText, back, chapter, kind } = PACKAGES_TEXT;
  const installCommand = install.command(pkg.id);
  const request = ctaText.request(pkg.name);
  const relatedPackages = pkg.related.map(findPackage).filter(Boolean);
  const packageGuides = guidesForPackage(pkg.id);
  const leadGuide = pkg.leadGuide ? findGuide(pkg.leadGuide.slug) : undefined;
  const schemas = [
    breadcrumbSchema([
      { name: 'Home', url: '/' },
      { name: 'Projects', url: '/projects/' },
      { name: pkg.name, url: pkg.detailHref },
    ]),
    softwareSourceCodeSchema(pkg),
    faqSchema(pkg.faq),
  ];

  return (
    <article className="ui-page pkg" aria-labelledby="package-title">
      <SEO title={packageTitle(pkg.name)} description={pkg.summary} schemas={schemas} ogType="article" />

      <div className="pkg__inner">
        <Link to={back.href} className="pkg__back">
          <span aria-hidden="true">←</span> {back.label}
        </Link>

        <header className="pkg__header">
          <ChapterHeader index={chapter.index} label={`${chapter.label} · ${kind}`} />
          <h1 id="package-title" className="ui-chapter-title pkg__title">{breakable(pkg.name)}</h1>
          <p className="pkg__lead">{pkg.summary}</p>
        </header>

        <Card variant="filled" tone={pkg.tone} className="pkg-hero">
          <div className="pkg-install">
            <span className="pkg-install__label">{install.label}</span>
            <div className="pkg-install__row">
              <code className="pkg-install__command">{installCommand}</code>
              <CopyButton
                text={installCommand}
                variant="ink"
                labels={{ copy: install.copy, copied: install.copied, copyAria: install.copyAria, copiedAria: install.copiedAria }}
              />
            </div>
          </div>

          <div className="pkg-hero__actions">
            <Button href={pkg.links.pub} external variant="ink" trailing="↗" aria-label={`${links.pub} (${links.external})`}>
              {links.pub}
            </Button>
            <Button href={pkg.links.repo} external variant="outline" trailing="↗" aria-label={`${links.repo} (${links.external})`}>
              {links.repo}
            </Button>
            <StartLink request={request}>{ctaText.hero}</StartLink>
          </div>

          <dl className="pkg-stats" aria-label={statsText.heading}>
            <Stat label={statsText.version} value={`v${pkg.stats.version}`} />
            <Stat label={statsText.points} value={pkg.stats.grantedPoints} detail={`/ ${pkg.stats.maxPoints}`} />
            <Stat label={statsText.likes} value={formatCount(pkg.stats.likeCount)} />
            <Stat label={statsText.downloads} value={formatCount(pkg.stats.downloadCount30Days)} />
            <Stat label={statsText.published} value={formatDate(pkg.stats.published)} />
          </dl>
          <p className="pkg-stats__note">
            {statsText.note} {statsText.fetched} {formatDate(packageStatsMeta.fetchedAt)}.
          </p>
        </Card>

        {leadGuide ? (
          <Card variant="outlined" interactive className="pkg-lead-guide">
            <span className="ui-card__label">{guidesText.lead}</span>
            <h2 className="ui-card__title pkg-guide__title">
              <Link className="ui-card__link" to={guidePath(leadGuide.slug)}>{leadGuide.title}</Link>
            </h2>
            <p className="ui-card__text">{pkg.leadGuide.text}</p>
            <span className="ui-card__action" aria-hidden="true">
              {guidesText.cta} <span className="ui-card__arrow">↗</span>
            </span>
          </Card>
        ) : null}

        <dl className="pkg-facts">
          <div>
            <dt>{facts.platforms}</dt>
            <dd>
              <ul className="pkg-facts__tags">
                {pkg.platforms.map((platform) => (
                  <li key={platform}><Tag tone={pkg.tone}>{platform}</Tag></li>
                ))}
              </ul>
            </dd>
          </div>
          <div>
            <dt>{facts.license}</dt>
            <dd>{pkg.license}</dd>
          </div>
          <div>
            <dt>{facts.requires}</dt>
            <dd>{pkg.requires}</dd>
          </div>
        </dl>

        <Section id="pkg-problem" title={sections.problem}>
          <p className="pkg-prose">{pkg.problem}</p>
        </Section>

        <Section id="pkg-features" title={sections.features}>
          <ul className="pkg-features">
            {pkg.features.map(({ title, text }) => (
              <Card as="li" key={title} variant="outlined" className="pkg-feature">
                <h3 className="pkg-feature__title">{title}</h3>
                <p className="pkg-feature__text">{text}</p>
              </Card>
            ))}
          </ul>
        </Section>

        <Section id="pkg-quick-start" title={sections.quickStart}>
          <ol className="pkg-steps">
            {pkg.quickStart.map(({ text, code }, index) => (
              <li key={code} className="pkg-step">
                <span className="pkg-step__index" aria-label={`${quickStart.stepLabel} ${index + 1}`}>{String(index + 1).padStart(2, '0')}</span>
                <div className="pkg-step__body">
                  <p className="pkg-step__text">{text}</p>
                  <code className="pkg-step__code">{code}</code>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <ProjectCtaBand tone={pkg.tone} heading={ctaText.bandHeading} text={ctaText.bandText} startLabel={ctaText.start} request={request} />

        {packageGuides.length > 0 && (
          <Section id="pkg-guides" title={sections.guides}>
            <ul className="pkg-guides">
              {packageGuides.map((guide) => (
                <li key={guide.slug}>
                  <Card variant="outlined" interactive className="pkg-guide">
                    <span className="ui-card__label">{guidesText[guide.kind]}</span>
                    <h3 className="ui-card__title pkg-guide__title">
                      <Link className="ui-card__link" to={guidePath(guide.slug)}>{breakable(guide.title)}</Link>
                    </h3>
                    <p className="ui-card__text">{guide.description}</p>
                    <span className="ui-card__action" aria-hidden="true">
                      {guidesText.cta} <span className="ui-card__arrow">↗</span>
                    </span>
                  </Card>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Section id="pkg-use-cases" title={sections.useCases}>
          <ul className="pkg-uses">
            {pkg.useCases.map((useCase) => (
              <li key={useCase} className="pkg-uses__item">{useCase}</li>
            ))}
          </ul>
        </Section>

        <Section id="pkg-platforms" title={sections.platforms}>
          <div className="pkg-table-wrap">
            <table className="pkg-table">
              <caption className="ui-visually-hidden">{platformsTable.caption}</caption>
              <thead>
                <tr>
                  <th scope="col">{platformsTable.platform}</th>
                  <th scope="col">{platformsTable.support}</th>
                  <th scope="col">{platformsTable.notes}</th>
                </tr>
              </thead>
              <tbody>
                {pkg.platformSupport.map(({ platform, level, support, notes }) => (
                  <tr key={platform}>
                    <th scope="row">{platform}</th>
                    <td><Tag tone={level === 'full' ? pkg.tone : 'neutral'}>{support}</Tag></td>
                    <td>{notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>

        <Section id="pkg-faq" title={sections.faq}>
          <dl className="pkg-faq">
            {pkg.faq.map(({ question, answer }) => (
              <div key={question} className="pkg-faq__item">
                <dt className="pkg-faq__question">{question}</dt>
                <dd className="pkg-faq__answer">{answer}</dd>
              </div>
            ))}
          </dl>
        </Section>

        {relatedPackages.length > 0 && (
          <Section id="pkg-related" title={sections.related}>
            <ul className="pkg-related">
              {relatedPackages.map((item) => (
                <li key={item.id}>
                  <Card variant="filled" tone={item.tone} interactive className="pkg-related__card">
                    <span className="ui-card__label">{item.category}</span>
                    <h3 className="ui-card__title pkg-related__title">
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

        <ProjectCtaPanel heading={ctaText.heading} text={ctaText.text} startLabel={ctaText.start} request={request}>
          <Button href={pkg.links.issues} external variant="outline" trailing="↗" aria-label={`${links.issues} (${links.external})`}>
            {links.issues}
          </Button>
        </ProjectCtaPanel>
      </div>
    </article>
  );
}
