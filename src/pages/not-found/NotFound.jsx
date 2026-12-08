import { Link } from 'react-router-dom';
import SEO from '../../shared/seo/SEO.jsx';
import ChapterHeader from '../../shared/ui/ChapterHeader.jsx';
import { Dash } from '../../shared/mascots/index.js';
import { NOT_FOUND_TEXT } from '../../core/constants/not-found/notFoundText.js';
import './not-found.css';

export default function NotFound() {
  const { seo, chapter, headline, description, mascot, actions } = NOT_FOUND_TEXT;

  return (
    <>
      <SEO title={seo.title} description={seo.description} noIndex />
      <section className="ui-page not-found" aria-labelledby="not-found-heading">
        <div className="not-found__inner">
          <div className="not-found__mascot">
            <Dash expression="focused" size={220} label={mascot.label} />
          </div>
          <div className="not-found__copy">
            <ChapterHeader index={chapter.index} label={chapter.label} />
            <h1 id="not-found-heading" className="ui-chapter-title">
              {headline.lead} <span className="ui-chapter-title__soft">{headline.soft}</span>
            </h1>
            <p className="not-found__text">{description}</p>
            <div className="not-found__actions">
              <Link to={actions.home.href} className="ui-button ui-button--glossy ui-button--md">
                <span className="ui-button__label">{actions.home.label}</span>
              </Link>
              <Link to={actions.projects.href} className="ui-button ui-button--outline ui-button--md">
                <span className="ui-button__label">{actions.projects.label}</span>
                <span className="ui-button__trailing" aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
