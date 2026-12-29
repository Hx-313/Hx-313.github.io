import { Link } from 'react-router-dom';
import { TWO_TILLS_TEXT } from '../../core/constants/labs/twoTillsText.js';
import Card from '../../shared/ui/Card.jsx';
import './lab-teaser.css';

const { teaser, path } = TWO_TILLS_TEXT;

/** Points to the engineering lab from the pages where a technical reader would look for it. */
export default function LabTeaser({ headingTag: Heading = 'h2' }) {
  return (
    <Card as="aside" variant="filled" tone="mint" interactive className="lab-teaser">
      <span className="ui-card__label">{teaser.label}</span>
      <Heading className="ui-card__title lab-teaser__title">
        <Link className="ui-card__link" to={path}>{teaser.title}</Link>
      </Heading>
      <p className="ui-card__text">{teaser.text}</p>
      <span className="ui-card__action" aria-hidden="true">{teaser.cta} <span className="ui-card__arrow">↗</span></span>
    </Card>
  );
}
