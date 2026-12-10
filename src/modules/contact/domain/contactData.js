import { CONTACT_TEXT } from '../../../core/constants/contact/contactText.js';

export const PROJECT_CATEGORIES = CONTACT_TEXT.projectCategories;
export const TELEMETRY_DATA = CONTACT_TEXT.telemetry;
export const CONTACT_CHANNELS = CONTACT_TEXT.channels;
// Any section can send the visitor to the form with a project type and a named service filled in:
// dispatch CONTACT_PREFILL_EVENT with detail { category, service } and link to #CONTACT_FORM_ID.
export const CONTACT_PREFILL_EVENT = 'hx:contact-prefill';
export const CONTACT_FORM_ID = 'contact-form';
export { CONTACT_TEXT };
