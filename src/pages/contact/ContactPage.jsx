import ContactSection from '../../modules/contact/presentation/ContactSection.jsx';
import SEO from '../../shared/seo/SEO.jsx';
import { breadcrumbSchema } from '../../core/constants/seo/schemas.js';
import { SEO_TEXT } from '../../core/constants/seo/seoText.js';

const contactSchemas = [
  breadcrumbSchema([
    { name: 'Home', url: '/' },
    { name: 'Contact', url: '/contact/' },
  ]),
];

export default function ContactPage() {
  return (
    <>
      <SEO title={SEO_TEXT.contactTitle} description={SEO_TEXT.contactDescription} schemas={contactSchemas} />
      <div className="ui-page">
        <ContactSection titleTag="h1" />
      </div>
    </>
  );
}
