import { CONSENT_TEXT } from '../../../core/constants/privacy/consentText.js';
import Button from '../../../shared/ui/Button.jsx';
import { DENIED, GRANTED, saveConsent } from '../domain/consent.js';
import { useConsent } from '../application/useConsent.js';
import './consent.css';

/** The privacy page's switch: says whether analytics are on and lets the visitor change it. */
export default function ConsentControls() {
  const { ready, answer, optedOut } = useConsent();
  const { status, turnOn, turnOff } = CONSENT_TEXT.controls;
  const state = answer ?? (optedOut ? 'optedOut' : 'unanswered');

  return (
    <div className="consent-block consent-controls">
      <p className="consent-controls__status" role="status">{ready ? status[state] : status.unanswered}</p>
      <div className="consent-controls__actions">
        <Button variant={answer === DENIED ? 'ink' : 'outline'} aria-pressed={answer === DENIED} onClick={() => saveConsent(DENIED)}>
          {turnOff}
        </Button>
        <Button variant={answer === GRANTED ? 'ink' : 'outline'} aria-pressed={answer === GRANTED} onClick={() => saveConsent(GRANTED)}>
          {turnOn}
        </Button>
      </div>
    </div>
  );
}
