import Hero from './hero/Hero.jsx';
import AboutSection from '../../about/presentation/AboutSection.jsx';
import SolutionsSection from './solutions/SolutionsSection.jsx';
import HowIBuild from './how-i-build/HowIBuild.jsx';
import Services from './services/Services.jsx';
import WorkSection from './work/WorkSection.jsx';
import CertificationsSection from './certifications/CertificationsSection.jsx';
import SectionReveal from '../../../shared/motion/SectionReveal.jsx';
import ContactSection from '../../contact/presentation/ContactSection.jsx';
import WelcomeCenter from '../../welcome/presentation/WelcomeCenter.jsx';
import SEO from '../../../shared/seo/SEO.jsx';
import { profilePageSchema } from '../../../core/constants/seo/schemas.js';
import { SEO_TEXT } from '../../../core/constants/seo/seoText.js';
import './home.css';

export default function HomePage() {
  return (
    <>
      <SEO title={SEO_TEXT.homeTitle} description={SEO_TEXT.homeDescription} schema={profilePageSchema} />
      <Hero />

      <SectionReveal className="portfolio-flow-section">
        <AboutSection />
      </SectionReveal>

      <SectionReveal id="projects" className="portfolio-flow-section">
        <span id="command-center" className="section-anchor-compat" aria-hidden="true" />
        <span id="systems" className="section-anchor-compat" aria-hidden="true" />
        <WorkSection />
      </SectionReveal>

      <SectionReveal className="portfolio-flow-section">
        <Services />
      </SectionReveal>

      <SectionReveal id="domains" className="portfolio-flow-section">
        <SolutionsSection />
      </SectionReveal>

      <SectionReveal className="portfolio-flow-section">
        <CertificationsSection />
      </SectionReveal>

      <SectionReveal id="tools" className="portfolio-flow-section">
        <HowIBuild />
      </SectionReveal>

      <SectionReveal className="portfolio-flow-section">
        <ContactSection crew />
      </SectionReveal>

      <WelcomeCenter />
    </>
  );
}
