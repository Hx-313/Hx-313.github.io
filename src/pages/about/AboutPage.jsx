import { Link } from 'react-router-dom';
import AboutSection from '../../modules/about/presentation/AboutSection.jsx';
import SEO from '../../shared/seo/SEO.jsx';
import { breadcrumbSchema, personSchema } from '../../core/constants/seo/schemas.js';
import { SEO_TEXT } from '../../core/constants/seo/seoText.js';
import { ABOUT_TEXT } from '../../core/constants/about/aboutText.js';
import './about-page.css';

const aboutSchemas = [
  breadcrumbSchema([
    { name: 'Home', url: '/' },
    { name: 'About', url: '/about/' },
  ]),
  personSchema,
];

export default function AboutPage() {
  return (
    <>
      <SEO title={SEO_TEXT.aboutTitle} description={SEO_TEXT.aboutDescription} schemas={aboutSchemas} />
      <div className="ui-page">
        <AboutSection headingTag="h1" />
        <aside className="about-page-cta ui-cta" aria-labelledby="about-cta-title">
          <div>
            <h2 id="about-cta-title" className="ui-cta__title">{ABOUT_TEXT.pageCta.heading}</h2>
            <p className="ui-cta__text">{ABOUT_TEXT.pageCta.text}</p>
          </div>
          <div className="ui-cta__actions">
            <Link to={ABOUT_TEXT.pageCta.primary.href} className="ui-button ui-button--glossy ui-button--md">
              <span className="ui-button__label">{ABOUT_TEXT.pageCta.primary.label}</span>
            </Link>
            <Link to={ABOUT_TEXT.pageCta.secondary.href} className="ui-button ui-button--outline ui-button--md">
              <span className="ui-button__label">{ABOUT_TEXT.pageCta.secondary.label}</span>
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
