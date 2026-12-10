import { canSendDirectly, useContactForm } from '../application/useContactForm.js';
import { CONTACT_FORM_ID, PROJECT_CATEGORIES, CONTACT_TEXT } from '../domain/contactData.js';
import Button from '../../../shared/ui/Button.jsx';

export default function ContactForm({ headingTag: Heading = 'h3' }) {
  const { formData, errors, status, draftUrl, handleChange, handleSubmit } = useContactForm();
  const { form } = CONTACT_TEXT;
  const isSending = status === 'sending';
  const submitLabel = canSendDirectly ? (isSending ? form.submitSending : form.submitSend) : form.submitIdle;

  return (
    <div className="contact-form" id={CONTACT_FORM_ID}>
      <div className="contact-form__header">
        <Heading className="contact-form__title" id="contact-form-title">{form.title}</Heading>
        <p className="contact-form__subtitle">{form.subtitle}</p>
      </div>

      <form onSubmit={handleSubmit} className="contact-form__fields" aria-labelledby="contact-form-title" noValidate>
        {/* Always in the DOM so screen readers announce the service when a capability note fills it in. */}
        <div className="contact-form__service" role="status">
          {formData.service ? (
            <>
              <span className="contact-form__service-label">{form.serviceLabel}</span>
              <strong className="contact-form__service-name">{formData.service}</strong>
              <button
                type="button"
                className="contact-form__service-remove"
                aria-label={`${form.serviceRemove} ${formData.service}`}
                onClick={() => handleChange('service', '')}
              >
                {form.serviceRemove}
              </button>
            </>
          ) : null}
        </div>
        <div className="contact-form__row">
          <div className="contact-field">
            <label htmlFor="contact-name" className="contact-field__label">
              {form.nameLabel} <span className="contact-field__hint">{form.optionalBadge}</span>
            </label>
            <input
              id="contact-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder={form.namePlaceholder}
              value={formData.name}
              onChange={(event) => handleChange('name', event.target.value)}
              className="contact-field__input"
            />
          </div>

          <div className={`contact-field ${errors.email ? 'has-error' : ''}`.trim()}>
            <label htmlFor="contact-email" className="contact-field__label">
              {form.emailLabel} <span className="contact-field__hint">{form.requiredBadge}</span>
            </label>
            <input
              id="contact-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              inputMode="email"
              placeholder={form.emailPlaceholder}
              value={formData.email}
              onChange={(event) => handleChange('email', event.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'contact-email-error' : undefined}
              className="contact-field__input"
            />
            {errors.email && (
              <span id="contact-email-error" className="contact-field__error" role="alert">
                {errors.email}
              </span>
            )}
          </div>
        </div>

        <fieldset className="contact-field contact-field--chips">
          <legend className="contact-field__label">
            {form.categoryLabel} <span className="contact-field__hint">{form.optionalBadge}</span>
          </legend>
          <p id="contact-category-help" className="contact-field__help">{form.categoryHelp}</p>
          <div className="contact-chips" aria-describedby="contact-category-help">
            {PROJECT_CATEGORIES.map((category) => {
              const isSelected = formData.category === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleChange('category', isSelected ? '' : category)}
                  className={`contact-chip ${isSelected ? 'is-selected' : ''}`.trim()}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="contact-field">
          <label htmlFor="contact-message" className="contact-field__label">
            {form.messageLabel} <span className="contact-field__hint">{form.optionalBadge}</span>
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={3}
            maxLength={1000}
            placeholder={form.messagePlaceholder}
            value={formData.message}
            onChange={(event) => handleChange('message', event.target.value)}
            className="contact-field__input contact-field__input--area"
          />
          <p className="contact-field__help">{form.messageHelp}</p>
        </div>

        {/* Honeypot for bots: in the markup, but never shown, focusable or announced. */}
        <div hidden>
          <label htmlFor="contact-website">{form.honeypotLabel}</label>
          <input
            id="contact-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={formData.website}
            onChange={(event) => handleChange('website', event.target.value)}
          />
        </div>

        <div className="contact-form__actions">
          <Button variant="ink" type="submit" trailing="↗" disabled={isSending} aria-busy={isSending}>
            {submitLabel}
          </Button>
          <p className="contact-form__note">{canSendDirectly ? form.sendNote : form.footerNote}</p>
        </div>

        {/* Always in the DOM so the result is announced; empty (and hidden) until there is one. */}
        <div className="contact-form__status" role="status" aria-live="polite" data-state={status}>
          {status === 'draft' ? (
            <>
              <p>{form.draftReady}</p>
              <p>
                {form.draftFallback}{' '}
                <a href={CONTACT_TEXT.channels.email.mailto}>{form.emailMeDirectly}</a>
              </p>
            </>
          ) : null}
          {status === 'sent' ? (
            <>
              <p><strong>{form.sent}</strong></p>
              <p>{form.sentNext}</p>
            </>
          ) : null}
          {status === 'failed' ? (
            <>
              <p><strong>{form.failed}</strong></p>
              <p>
                <a href={draftUrl}>{form.failedAction}</a>
              </p>
            </>
          ) : null}
        </div>
      </form>
    </div>
  );
}
