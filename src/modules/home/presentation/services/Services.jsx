import { useRef, useState } from 'react';
import { SERVICES_TEXT } from '../../../../core/constants/services/servicesText.js';
import { UI_TEXT } from '../../../../core/constants/ui/uiText.js';
import { CONTACT_FORM_ID, CONTACT_PREFILL_EVENT } from '../../../contact/domain/contactData.js';
import ChapterHeader from '../../../../shared/ui/ChapterHeader.jsx';
import { PhoneFoldButton, usePhoneFold } from '../../../../shared/ui/PhoneFold.jsx';
import './services.css';

// Notes a phone shows before the button; one switch for all three tabs.
const PHONE_NOTES = 2;

// Sticky-note presentation: pastel tone, tilt and vertical stagger cycle by position.
const NOTE_TONES = ['lime', 'sky', 'pink', 'yellow', 'mint'];
const NOTE_TILTS = ['-2deg', '1.5deg', '-1.2deg', '2deg', '-1.5deg'];
const NOTE_OFFSETS = ['-8px', '16px', '-2px', '14px', '-10px'];

// A note links to the contact form; on the way it tells the form which service was picked.
function askAbout(service) {
  window.dispatchEvent(new CustomEvent(CONTACT_PREFILL_EVENT, {
    detail: { category: service.contactCategory, service: service.name },
  }));
}

// Scrub the Before/After divider on pointer move (mouse only).
function moveCompare(event) {
  if (event.pointerType !== 'mouse') return;
  const rect = event.currentTarget.getBoundingClientRect();
  if (rect.width <= 0) return;
  const ratio = ((event.clientX - rect.left) / rect.width) * 100;
  const clamped = Math.min(88, Math.max(12, ratio));
  event.currentTarget.style.setProperty('--split', `${clamped.toFixed(1)}%`);
}

function resetCompare(event) {
  event.currentTarget.style.setProperty('--split', '50%');
}

function NotePreview({ preview }) {
  if (!preview) return null;

  if (preview.kind === 'compare') {
    return (
      <div className="capabilities-note__preview capabilities-compare" aria-hidden="true">
        <img
          className="capabilities-note__screen"
          src={preview.after}
          alt=""
          loading="lazy"
          decoding="async"
          draggable="false"
        />
        <div className="capabilities-compare__before">
          <img
            className="capabilities-note__screen"
            src={preview.before}
            alt=""
            loading="lazy"
            decoding="async"
            draggable="false"
          />
        </div>
        <span className="capabilities-compare__divider">
          <span className="capabilities-compare__handle">
            <span className="capabilities-compare__grip" />
            <span className="capabilities-compare__grip" />
            <span className="capabilities-compare__grip" />
          </span>
        </span>
        <span className="capabilities-compare__badge capabilities-compare__badge--before">{preview.beforeLabel}</span>
        <span className="capabilities-compare__badge capabilities-compare__badge--after">{preview.afterLabel}</span>
        <span className="capabilities-note__caption">{preview.label}</span>
      </div>
    );
  }

  return (
    <div className="capabilities-note__preview" aria-hidden="true">
      <img
        className="capabilities-note__screen"
        src={preview.image}
        alt=""
        loading="lazy"
        decoding="async"
        draggable="false"
      />
      <span className="capabilities-note__caption">{preview.label}</span>
    </div>
  );
}

// Chapter 03: category tabs above a "process window" of mobile-sized sticky notes.
export default function Services() {
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const tabRefs = useRef([]);
  const notesFold = usePhoneFold('services-notes', PHONE_NOTES);
  const { tabs } = SERVICES_TEXT;
  const activeTab = tabs[activeTabIndex];

  const handleTabKeyDown = (event, index) => {
    let nextIndex = index;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = tabs.length - 1;
    else return;

    event.preventDefault();
    setActiveTabIndex(nextIndex);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <section id="services" className="capabilities" aria-labelledby="services-heading" data-section="services">
      <div className="capabilities-inner">
        <ChapterHeader index={SERVICES_TEXT.chapter.index} label={SERVICES_TEXT.chapter.label} />

        <h2 id="services-heading" className="ui-chapter-title capabilities-title">
          {SERVICES_TEXT.headline.lead} <span className="ui-chapter-title__soft">{SERVICES_TEXT.headline.soft}</span>
        </h2>

        <div className="capabilities-tabs" role="tablist" aria-label={SERVICES_TEXT.aria.tablist}>
          {tabs.map((tab, index) => {
            const isActive = index === activeTabIndex;
            return (
              <button
                key={tab.id}
                ref={(element) => { tabRefs.current[index] = element; }}
                id={`services-tab-${tab.id}`}
                className="capabilities-tab"
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`services-panel-${tab.id}`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setActiveTabIndex(index)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="capabilities-window">
          <div className="capabilities-window__bar" aria-hidden="true">
            <span className="capabilities-window__dot" />
            <span className="capabilities-window__dot" />
            <span className="capabilities-window__dot" />
            <span className="capabilities-window__path">{SERVICES_TEXT.window.path} / {activeTab.id}</span>
          </div>

          {tabs.map((tab, index) => {
            const isActive = index === activeTabIndex;
            return (
              <div
                key={tab.id}
                id={`services-panel-${tab.id}`}
                className="capabilities-panel"
                role="tabpanel"
                aria-labelledby={`services-tab-${tab.id}`}
                hidden={!isActive}
                tabIndex={0}
              >
                <ul className="capabilities-notes" aria-label={`${tab.label} ${SERVICES_TEXT.aria.panelPrefix}`} {...notesFold.fold} id={`services-notes-${tab.id}`}>
                  {tab.items.map((service, noteIndex) => {
                    const hasPreview = Boolean(service.preview);
                    const isCompare = service.preview?.kind === 'compare';
                    const classes = [
                      'capabilities-note',
                      `capabilities-note--${NOTE_TONES[noteIndex % NOTE_TONES.length]}`,
                      hasPreview ? 'capabilities-note--has-preview' : '',
                      isCompare ? 'capabilities-note--compare' : '',
                    ].filter(Boolean).join(' ');

                    return (
                      <li
                        key={service.id}
                        className={classes}
                        style={{
                          '--note-tilt': NOTE_TILTS[noteIndex % NOTE_TILTS.length],
                          '--note-offset': NOTE_OFFSETS[noteIndex % NOTE_OFFSETS.length],
                          '--note-index': noteIndex,
                        }}
                        onPointerMove={isCompare ? moveCompare : undefined}
                        onPointerLeave={isCompare ? resetCompare : undefined}
                      >
                        <NotePreview preview={service.preview} />
                        <div className="capabilities-note__face">
                          {hasPreview ? (
                            <span className="capabilities-note__badge" aria-hidden="true">
                              {isCompare ? SERVICES_TEXT.note.compareHint : SERVICES_TEXT.note.previewHint}
                            </span>
                          ) : null}
                          <h3 className="capabilities-note__name">
                            <a
                              className="capabilities-note__link"
                              href={`#${CONTACT_FORM_ID}`}
                              aria-label={`${SERVICES_TEXT.note.ariaPrefix} ${service.name}`}
                              onClick={() => askAbout(service)}
                            >
                              {service.name}
                            </a>
                          </h3>
                          <p className="capabilities-note__text">{service.description}</p>
                          <span className="capabilities-note__cta" aria-hidden="true">{SERVICES_TEXT.note.cta}</span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                {tab.items.length > PHONE_NOTES ? (
                  <PhoneFoldButton {...notesFold.button} controls={`services-notes-${tab.id}`} more={UI_TEXT.phoneFold.services(tab.items.length - PHONE_NOTES)} />
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
