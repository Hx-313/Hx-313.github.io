import { Link } from 'react-router-dom';
import { GUIDES_TEXT } from '../../core/constants/guides/guidesText.js';
import { breadcrumbSchema, guidesItemListSchema } from '../../core/constants/seo/schemas.js';
import { guidePath, guides, guidesForPackage } from '../../data/guides.js';
import { packages } from '../../data/packages.js';
import SEO from '../../shared/seo/SEO.jsx';
import Card from '../../shared/ui/Card.jsx';
import ChapterHeader from '../../shared/ui/ChapterHeader.jsx';
import Tag from '../../shared/ui/Tag.jsx';
import breakable from '../../shared/ui/breakable.jsx';
import './guides.css';

const { chapter, seo, hub, kinds, cta } = GUIDES_TEXT;

// Guides grouped by package, in the package order of src/data/packages.js.
const groups = packages
  .map((pkg) => ({ pkg, items: guidesForPackage(pkg.id) }))
  .filter(({ items }) => items.length > 0);

const hubSchemas = [
  breadcrumbSchema([
    { name: seo.crumbHome, url: '/' },
    { name: seo.crumbGuides, url: '/guides/' },
  ]),
  guidesItemListSchema(seo.listName, guides),
];

// /guides: every how-to and comparison, grouped under the package it is about.
export default function GuidesPage() {
  return (
    <div className="ui-page guides-hub">
      <SEO title={seo.hubTitle} description={seo.hubDescription} schemas={hubSchemas} />

      <div className="guides-hub__inner">
        <header className="guides-hub__header">
          <ChapterHeader index={chapter.index} label={chapter.label} />
          <h1 className="ui-chapter-title">
            {hub.title.lead} <span className="ui-chapter-title__soft">{hub.title.soft}</span>
          </h1>
          <p className="guides-hub__intro">{hub.intro}</p>
        </header>

        {groups.map(({ pkg, items }) => (
          <section key={pkg.id} className="guides-group" aria-labelledby={`guides-${pkg.id}-title`}>
            <div className="guides-group__head">
              <div>
                <p className="guides-group__eyebrow">{hub.groupLabel}</p>
                <h2 id={`guides-${pkg.id}-title`} className="guides-group__title">{breakable(pkg.name)}</h2>
              </div>
              <Link to={pkg.detailHref} className="guides-group__package" aria-label={hub.packageLinkAria(pkg.name)}>
                {hub.packageLink} <span aria-hidden="true">↗</span>
              </Link>
            </div>

            <ul className="guides-grid">
              {items.map((item) => (
                <li key={item.slug}>
                  <Card
                    variant={item.kind === 'guide' ? 'filled' : 'outlined'}
                    tone={item.kind === 'guide' ? pkg.tone : undefined}
                    interactive
                    className="guides-card"
                  >
                    <Tag tone={item.kind === 'guide' ? 'neutral' : pkg.tone}>{kinds[item.kind]}</Tag>
                    <h3 className="ui-card__title guides-card__title">
                      <Link className="ui-card__link" to={guidePath(item.slug)}>{breakable(item.title)}</Link>
                    </h3>
                    <p className="ui-card__text">{item.description}</p>
                    <span className="ui-card__action" aria-hidden="true">
                      {hub.readGuide} <span className="ui-card__arrow">↗</span>
                    </span>
                  </Card>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <aside className="guide-cta" aria-labelledby="guides-cta-title">
          <div>
            <h2 id="guides-cta-title" className="guide-cta__title">{cta.heading}</h2>
            <p className="guide-cta__text">{cta.text}</p>
          </div>
          <Link to={cta.href} className="ui-button ui-button--glossy ui-button--md">
            <span className="ui-button__label">{cta.label}</span>
            <span className="ui-button__trailing" aria-hidden="true">↗</span>
          </Link>
        </aside>
      </div>
    </div>
  );
}
