import { WELCOME_STORAGE_KEY } from '../../welcome/domain/welcomeFlow.js';

// The visitor's answer to "may analytics run?". index.html reads the same key and waits for the same
// event before it loads Plerdy; tests/consent.test.mjs keeps the two in step.
export const CONSENT_KEY = 'analytics-consent';
export const CONSENT_EVENT = 'analytics-consent';
export const GRANTED = 'granted';
export const DENIED = 'denied';

/** The saved answer, or null when there is none (or storage is blocked). */
export function readConsent() {
  try {
    const saved = window.localStorage.getItem(CONSENT_KEY);
    return saved === GRANTED || saved === DENIED ? saved : null;
  } catch {
    return null;
  }
}

/** The browser already says no (Global Privacy Control or Do Not Track), so there is nothing to ask. */
export const browserOptsOut = () => navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';

function removeAllExcept(storage, keep) {
  Object.keys(storage)
    .filter((key) => key !== keep)
    .forEach((key) => storage.removeItem(key));
}

// This site keeps two things of its own: the answer above and the Welcome Center state. It sets no
// cookies. Whatever else is there came from analytics, so it can all go. If the site ever saves
// something new, keep it here and name it on the privacy page (tests/consent.test.mjs checks).
export function clearAnalyticsData() {
  try {
    removeAllExcept(window.localStorage, CONSENT_KEY);
    removeAllExcept(window.sessionStorage, WELCOME_STORAGE_KEY);
  } catch {
    // Storage is blocked, so analytics could not have saved anything there either.
  }
  const { hostname, pathname } = window.location;
  document.cookie.split('; ').filter(Boolean).forEach((pair) => {
    const name = pair.split('=')[0];
    for (const path of ['/', pathname]) {
      for (const domain of ['', `; domain=${hostname}`, `; domain=.${hostname}`]) {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=${path}${domain}`;
      }
    }
  });
}

/** Saves the answer and tells the page. Taking a yes back also clears what analytics stored. */
export function saveConsent(answer) {
  const wasRunning = Boolean(window.__plerdyCode);
  try {
    window.localStorage.setItem(CONSENT_KEY, answer);
  } catch {
    // Blocked storage: the answer still counts for this page view.
  }
  if (answer === DENIED) clearAnalyticsData();
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: answer }));
  // A script that is already running cannot be unloaded; a fresh page starts without it.
  if (answer === DENIED && wasRunning) window.location.reload();
}
