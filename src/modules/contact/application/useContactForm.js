import { useState, useCallback, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { CONTACT_CHANNELS, CONTACT_PREFILL_EVENT, CONTACT_TEXT, PROJECT_CATEGORIES } from '../domain/contactData.js';
import { WELCOME_CATEGORY_EVENT } from '../../welcome/domain/welcomeFlow.js';
import { contactFormService } from '../../../core/constants/links.js';

// With an access key the form sends straight to the inbox; without one it opens an email draft.
export const canSendDirectly = Boolean(contactFormService.accessKey);
const SEND_TIMEOUT_MS = 12000;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContactForm(formData) {
  const email = (formData.email || '').trim();
  const { validation } = CONTACT_TEXT.form;
  const errors = {};

  if (!email) {
    errors.email = validation.emailRequired;
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = validation.emailInvalid;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

const subjectFor = ({ name, category, service }) => ['Project conversation', service || category, name].filter(Boolean).join(' — ');

/** The fields posted to the form service. Empty optional fields are left out. */
export function buildFormPayload(formData) {
  const text = (field) => (formData[field] || '').trim();
  const name = text('name');
  const category = text('category');
  const service = text('service');
  const message = text('message');
  return {
    access_key: contactFormService.accessKey,
    subject: subjectFor({ name, category, service }),
    from_name: name || 'Portfolio visitor',
    email: text('email'),
    ...(name ? { name } : {}),
    project_type: category || 'Not sure yet',
    ...(service ? { service } : {}),
    message: message || 'I have an idea I would like to talk through and work out the next step.',
  };
}

/** Posts the form. Resolves true only when the service confirms it; never throws. */
export async function sendContactForm(formData, { fetchImpl = globalThis.fetch, timeoutMs = SEND_TIMEOUT_MS } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(contactFormService.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(buildFormPayload(formData)),
      signal: controller.signal,
    });
    const result = await response.json().catch(() => ({}));
    return response.ok && result.success === true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export function buildMailtoUrl(formData) {
  const name = (formData.name || '').trim();
  const email = (formData.email || '').trim();
  const category = (formData.category || '').trim();
  const service = (formData.service || '').trim();
  const message = (formData.message || '').trim();
  const recipient = CONTACT_CHANNELS.email.address;
  const subject = subjectFor({ name, category, service });
  const body = [
    'Hi Hafiz,',
    '',
    ...(name ? [`Name: ${name}`] : []),
    `Email: ${email}`,
    `Project type: ${category || 'Not sure yet'}`,
    ...(service ? [`Service: ${service}`] : []),
    '',
    'A little about the project:',
    message || 'I have an idea I would like to talk through and work out the next step.',
  ].join('\n');

  return `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function useContactForm() {
  // Project pages link here with { contactPrefill: { category, service } } as the link's state.
  const contactPrefill = useLocation().state?.contactPrefill;
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    category: '',
    service: '',
    message: '',
    // Honeypot: people never see or fill this field, so a value means a bot.
    website: '',
  });
  const [errors, setErrors] = useState({});
  // 'idle' | 'draft' (email draft opened) | 'sending' | 'sent' | 'failed'
  const [status, setStatus] = useState('idle');

  // The Welcome Center can prefill the project type (Phase 5).
  useEffect(() => {
    const prefill = (event) => {
      const category = event.detail?.category;
      if (PROJECT_CATEGORIES.includes(category)) setFormData((previous) => ({ ...previous, category }));
    };
    window.addEventListener(WELCOME_CATEGORY_EVENT, prefill);
    return () => window.removeEventListener(WELCOME_CATEGORY_EVENT, prefill);
  }, []);

  // A capability note (or any other section) can name the service the visitor is asking about.
  useEffect(() => {
    const apply = ({ category, service }) => {
      setFormData((previous) => ({
        ...previous,
        category: PROJECT_CATEGORIES.includes(category) ? category : previous.category,
        service: typeof service === 'string' ? service.trim().slice(0, 80) : previous.service,
      }));
      setStatus((current) => (current === 'sending' ? current : 'idle'));
    };
    if (contactPrefill) apply(contactPrefill);
    const prefill = (event) => apply(event.detail ?? {});
    window.addEventListener(CONTACT_PREFILL_EVENT, prefill);
    return () => window.removeEventListener(CONTACT_PREFILL_EVENT, prefill);
  }, [contactPrefill]);

  const handleChange = useCallback((field, value) => {
    setFormData((previous) => ({ ...previous, [field]: value }));
    setStatus((current) => (current === 'sending' ? current : 'idle'));
    setErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  }, []);

  const handleSubmit = useCallback((event) => {
    event.preventDefault();

    const validation = validateContactForm(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      document.getElementById('contact-email')?.focus();
      return false;
    }

    setErrors({});
    if (status === 'sending') return false;

    if (!canSendDirectly) {
      setStatus('draft');
      window.location.href = buildMailtoUrl(formData);
      return true;
    }

    // A filled honeypot is a bot: show success and send nothing.
    if (formData.website) {
      setStatus('sent');
      return true;
    }

    setStatus('sending');
    sendContactForm(formData).then((sent) => {
      setStatus(sent ? 'sent' : 'failed');
      // Keep the name and email for a follow-up; clear what was just sent.
      if (sent) setFormData((previous) => ({ ...previous, message: '' }));
    });
    return true;
  }, [formData, status]);

  // When sending fails the visitor can still open the same message as an email draft.
  const draftUrl = status === 'failed' ? buildMailtoUrl(formData) : '';

  return { formData, errors, status, draftUrl, handleChange, handleSubmit };
}
