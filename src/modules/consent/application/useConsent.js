import { useEffect, useState } from 'react';
import { CONSENT_EVENT, DENIED, browserOptsOut, clearAnalyticsData, readConsent } from '../domain/consent.js';

/**
 * The visitor's analytics answer, shared by the notice and the privacy page.
 * `ready` is false in the pre-rendered HTML and until hydration, so nothing flashes.
 */
export function useConsent() {
  const [consent, setConsent] = useState({ ready: false, answer: null, optedOut: false });

  useEffect(() => {
    const saved = readConsent();
    // Plerdy saves as a page closes, which can be after an opt-out cleared its data. Clear it again here.
    if (saved === DENIED) clearAnalyticsData();
    setConsent({ ready: true, answer: saved, optedOut: browserOptsOut() });
    const onAnswer = (event) => setConsent((current) => ({ ...current, answer: event.detail }));
    window.addEventListener(CONSENT_EVENT, onAnswer);
    return () => window.removeEventListener(CONSENT_EVENT, onAnswer);
  }, []);

  return consent;
}
