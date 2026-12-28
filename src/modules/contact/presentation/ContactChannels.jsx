import { CONTACT_CHANNELS, CONTACT_TEXT, TELEMETRY_DATA } from '../domain/contactData.js';
import { UI_TEXT } from '../../../core/constants/ui/uiText.js';
import { PhoneFoldButton, usePhoneFold } from '../../../shared/ui/PhoneFold.jsx';
import Card from '../../../shared/ui/Card.jsx';
import CopyEmail from '../../../shared/ui/CopyEmail.jsx';

// WhatsApp, phone and email show first on phones; the social profiles sit behind the button.
const PHONE_ROUTES = 3;

export default function ContactChannels({ headingTag: Heading = 'h3' }) {
  const { meeting, whatsapp, phone, email, socials } = CONTACT_CHANNELS;
  const { routesIntro, telemetryLabels, aria } = CONTACT_TEXT;
  // Inside another page (h3) the list opens short; the contact page (h2) always shows every route.
  const { fold, button } = usePhoneFold('contact-routes', PHONE_ROUTES);
  const folds = Heading === 'h3';

  return (
    <aside className="contact-routes" aria-label={aria.routes}>
      <p className="contact-routes__intro">
        <strong>{routesIntro.eyebrow}</strong> {routesIntro.description}
      </p>

      <Card variant="filled" tone="lime" interactive className="contact-fast">
        <span className="ui-card__label">{meeting.badge}</span>
        <Heading className="ui-card__title contact-fast__title">
          <a
            className="ui-card__link"
            href={meeting.link}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${meeting.title} (${aria.opensNewTab})`}
          >
            {meeting.title} <span className="ui-card__arrow" aria-hidden="true">↗</span>
          </a>
        </Heading>
        <p className="ui-card__text">{meeting.description}</p>
      </Card>

      <ul className="contact-routes__list" {...(folds ? fold : {})}>
        <li>
          <a
            href={whatsapp.link}
            target="_blank"
            rel="noopener noreferrer"
            className="contact-route"
            aria-label={`${whatsapp.title}: ${whatsapp.label} (${aria.opensNewTab})`}
          >
            <span className="contact-route__name">{whatsapp.title}</span>
            <span className="contact-route__value">{whatsapp.label}</span>
          </a>
        </li>
        <li>
          <a href={phone.link} className="contact-route" aria-label={`${phone.title}: ${phone.label}`}>
            <span className="contact-route__name">{phone.title}</span>
            <span className="contact-route__value">{phone.label}</span>
          </a>
        </li>
        <li className="contact-route contact-route--email">
          <a href={email.mailto} className="contact-route__name contact-route__mail">
            {email.title}
          </a>
          <span className="contact-route__value">{email.address}</span>
          <CopyEmail address={email.address} mailto={email.mailto} className="contact-route__copy" />
        </li>
        {socials.map((social) => (
          <li key={social.id}>
            <a
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              className="contact-route"
              aria-label={`${social.name}: ${social.handle} (${aria.opensNewTab})`}
            >
              <span className="contact-route__name">{social.name}</span>
              <span className="contact-route__value">{social.handle}</span>
            </a>
          </li>
        ))}
      </ul>
      {folds ? <PhoneFoldButton {...button} more={UI_TEXT.phoneFold.routes(socials.length)} /> : null}

      <p className="contact-routes__note">
        <span>
          {telemetryLabels.latency} {TELEMETRY_DATA.responseTime}
        </span>
        <span>
          {telemetryLabels.timezone} {TELEMETRY_DATA.timezone}
        </span>
      </p>
    </aside>
  );
}
