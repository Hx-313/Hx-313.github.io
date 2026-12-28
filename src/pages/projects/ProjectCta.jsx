import { Link } from 'react-router-dom';
import { PROJECT_CTA_TEXT } from '../../core/constants/projects/projectCtaText.js';
import { CONTACT_FORM_ID } from '../../modules/contact/domain/contactData.js';
import Button from '../../shared/ui/Button.jsx';
import Card from '../../shared/ui/Card.jsx';
import './project-cta.css';

const { start, call, hire, reassurance, routes } = PROJECT_CTA_TEXT;
const APP_ROUTES = ['mobile', 'rescue', 'wos'];

/** Opens the contact form with `request` ({ category, service }) filled in (read by useContactForm). */
export function StartLink({ request, children = start.label }) {
  return (
    <Link
      to={{ pathname: start.href, hash: `#${CONTACT_FORM_ID}` }}
      state={{ contactPrefill: request }}
      className="ui-button ui-button--glossy ui-button--md"
    >
      <span className="ui-button__label">{children}</span>
      <span className="ui-button__trailing" aria-hidden="true">↗</span>
    </Link>
  );
}

function CallButton() {
  return (
    <Button href={call.href} external variant="outline" aria-label={`${call.label} (${call.aria})`}>
      {call.label}
    </Button>
  );
}

/** Partway down a project page, right after the visitor has seen what the product does. One button, so there is nothing to weigh up. */
export function ProjectCtaBand({ tone, heading, text, request, startLabel }) {
  return (
    <Card as="aside" variant="filled" tone={tone} className="project-band" aria-labelledby="project-band-title">
      <div>
        <h2 id="project-band-title" className="ui-cta__title">{heading}</h2>
        <p className="project-band__text">{text}</p>
      </div>
      <div className="ui-cta__actions">
        <StartLink request={request}>{startLabel}</StartLink>
      </div>
    </Card>
  );
}

/** Closes a project page: start, call or read how hiring works, then the kinds of work on offer. */
export function ProjectCtaPanel({ heading, text, request, startLabel, routeIds = APP_ROUTES, children }) {
  return (
    <aside className="project-panel" aria-labelledby="project-panel-title">
      <div className="ui-cta">
        <div>
          <h2 id="project-panel-title" className="ui-cta__title">{heading}</h2>
          <p className="ui-cta__text">{text}</p>
          <p className="project-panel__note">{reassurance}</p>
        </div>
        <div className="ui-cta__actions">
          <StartLink request={request}>{startLabel}</StartLink>
          <CallButton />
          <Link to={hire.href} className="ui-button ui-button--outline ui-button--md">
            <span className="ui-button__label">{hire.label}</span>
          </Link>
          {children}
        </div>
      </div>

      <h3 className="project-panel__heading">{routes.heading}</h3>
      <ul className="project-routes">
        {routeIds.map((id) => {
          const route = routes.items[id];
          return (
            <Card as="li" key={id} variant="outlined" interactive className="project-route">
              <h4 className="ui-card__title project-route__title">
                <Link className="ui-card__link" to={route.href}>{route.name}</Link>
              </h4>
              <p className="ui-card__text">{route.text}</p>
              <span className="ui-card__arrow" aria-hidden="true">↗</span>
            </Card>
          );
        })}
      </ul>
    </aside>
  );
}
