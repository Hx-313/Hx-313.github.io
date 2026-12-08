import ContactChannels from './ContactChannels.jsx';
import ContactForm from './ContactForm.jsx';
import { CONTACT_TEXT } from '../../../core/constants/contact/contactText.js';
import ChapterHeader from '../../../shared/ui/ChapterHeader.jsx';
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
} = {}) {
  const Title = titleTag;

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

        <div className="contact-grid">
          <ContactForm />
          <ContactChannels />
        </div>
      </div>
    </section>
  );
}
