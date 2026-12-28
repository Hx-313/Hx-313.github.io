import { PRIVACY_TEXT } from '../../core/constants/privacy/privacyText.js';
import { breadcrumbSchema } from '../../core/constants/seo/schemas.js';
import { SEO_TEXT } from '../../core/constants/seo/seoText.js';
import ConsentControls from '../../modules/consent/presentation/ConsentControls.jsx';
import SEO from '../../shared/seo/SEO.jsx';
import ChapterHeader from '../../shared/ui/ChapterHeader.jsx';
import './privacy.css';

const privacySchemas = [
  breadcrumbSchema([
    { name: 'Home', url: '/' },
    { name: 'Privacy', url: '/privacy/' },
  ]),
];

function Section({ id, title, children }) {
  return (
    <section id={id} className="privacy-section" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="privacy-section__title">{title}</h2>
      {children}
    </section>
  );
}

// What the site collects, in plain words, plus the switch for analytics. Copy from PRIVACY_TEXT.
export default function PrivacyPage() {
  const { updated, chapter, headline, intro, sections, choice, opensNewTab } = PRIVACY_TEXT;

  return (
    <>
      <SEO title={SEO_TEXT.privacyTitle} description={SEO_TEXT.privacyDescription} schemas={privacySchemas} />
      <article className="ui-page privacy" aria-labelledby="privacy-heading">
        <div className="privacy__inner">
          <header className="privacy__header">
            <ChapterHeader index={chapter.index} label={chapter.label} />
            <h1 id="privacy-heading" className="ui-chapter-title">
              {headline.lead} <span className="ui-chapter-title__soft">{headline.soft}</span>
            </h1>
            <p className="privacy__intro">{intro}</p>
            <p className="privacy__updated">{updated}</p>
          </header>

          <Section id={choice.id} title={choice.title}>
            <ConsentControls />
          </Section>

          {sections.map(({ id, title, paragraphs = [], list, link }) => (
            <Section key={id} id={id} title={title}>
              {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              {list ? <ul>{list.map((item) => <li key={item}>{item}</li>)}</ul> : null}
              {link ? (
                <p>
                  <a className="privacy-section__link" href={link.href} target="_blank" rel="noopener noreferrer">
                    {link.label}<span className="ui-visually-hidden"> ({opensNewTab})</span> <span aria-hidden="true">↗</span>
                  </a>
                </p>
              ) : null}
            </Section>
          ))}
        </div>
      </article>
    </>
  );
}
