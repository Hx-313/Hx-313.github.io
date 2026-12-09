import AboutSection from '../../modules/about/presentation/AboutSection.jsx';
import SEO from '../../shared/seo/SEO.jsx';
import { breadcrumbSchema, personSchema } from '../../core/constants/seo/schemas.js';
import { SEO_TEXT } from '../../core/constants/seo/seoText.js';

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
      </div>
    </>
  );
}
