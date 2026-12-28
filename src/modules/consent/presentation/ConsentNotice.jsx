import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CONSENT_TEXT } from '../../../core/constants/privacy/consentText.js';
import Button from '../../../shared/ui/Button.jsx';
import { DENIED, GRANTED, saveConsent } from '../domain/consent.js';
import { useConsent } from '../application/useConsent.js';
import IsoChart from './IsoChart.jsx';
import './consent.css';

/**
 * Asks once whether analytics may run. Not a dialog: the page stays usable and nothing loads until
 * the visitor accepts. Both answers look the same, so neither is nudged. It waits until the first
 * screen is scrolled past, so it never covers a headline or its buttons, and stays off the privacy
 * page, which has the same choice built in.
 */
export default function ConsentNotice() {
  const { ready, answer, optedOut } = useConsent();
  const { pathname } = useLocation();
  const [pastTop, setPastTop] = useState(false);
  const canAsk = ready && !answer && !optedOut;

  useEffect(() => {
    if (!canAsk || pastTop) return undefined;
    const onScroll = () => {
      if (window.scrollY > window.innerHeight * 0.6) setPastTop(true);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [canAsk, pastTop]);

  if (!canAsk || !pastTop || pathname.startsWith(CONSENT_TEXT.notice.link.href.slice(0, -1))) return null;
  const { aria, text, link, accept, decline } = CONSENT_TEXT.notice;

  return (
    <section className="consent-block consent-notice" aria-label={aria}>
      <div className="consent-notice__body">
        <IsoChart />
        <p className="consent-notice__text">
          {text} <Link className="consent-notice__link" to={link.href}>{link.label}</Link>
        </p>
      </div>
      <div className="consent-notice__actions">
        <Button onClick={() => saveConsent(DENIED)}>{decline}</Button>
        <Button onClick={() => saveConsent(GRANTED)}>{accept}</Button>
      </div>
    </section>
  );
}
