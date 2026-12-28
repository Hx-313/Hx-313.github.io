import ContactChannels from './ContactChannels.jsx';
import ContactForm from './ContactForm.jsx';
import ContactReviews from './ContactReviews.jsx';
import { CONTACT_TEXT } from '../../../core/constants/contact/contactText.js';
import ChapterHeader from '../../../shared/ui/ChapterHeader.jsx';
import { CrewPerch } from '../../../shared/mascots/index.js';
import './contact.css';

// Chapter 07: one centred headline, the form on the left, the direct routes on the right.
export default function ContactSection({
  kickerIndex = CONTACT_TEXT.kicker.index,
  kickerLabel = CONTACT_TEXT.kicker.label,
  titlePrefix = CONTACT_TEXT.title.prefix,
  titleAccent = CONTACT_TEXT.title.accent,
  titleTag = 'h2',
  lead = CONTACT_TEXT.lead,
  className = '',
  crew = false,
} = {}) {
  const Title = titleTag;
  // Headings inside the chapter sit one level below the chapter title (h2 on /contact, h3 on the home page).
  const headingTag = titleTag === 'h1' ? 'h2' : 'h3';

  return (
    <section id="contact" className={`contact ${className}`.trim()} aria-labelledby="contact-heading" data-section="contact">
      <div className="contact-inner">
        <ChapterHeader index={kickerIndex} label={kickerLabel} />

        <div className="contact-header">
          <Title id="contact-heading" className="ui-chapter-title contact-title">
            {titlePrefix}
            <span className="contact-title__pill">{titleAccent}</span>
          </Title>
          <p className="contact-lead">{lead}</p>
        </div>

        <ContactReviews headingTag={headingTag} />

        <div className="contact-grid">
          {crew && <CrewPerch who="dash" expression="pointing" className="contact-crew" />}
          <ContactForm headingTag={headingTag} />
          <ContactChannels headingTag={headingTag} />
        </div>
      </div>
    </section>
  );
}
