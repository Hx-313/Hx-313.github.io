import { useRef, useState } from 'react';
import { SERVICES_TEXT } from '../../../../core/constants/services/servicesText.js';
import { CONTACT_FORM_ID, CONTACT_PREFILL_EVENT } from '../../../contact/domain/contactData.js';
import ChapterHeader from '../../../../shared/ui/ChapterHeader.jsx';
import './services.css';

// Sticky-note presentation: pastel tone and tilt cycle by position.
const NOTE_TONES = ['lime', 'sky', 'pink', 'yellow', 'mint'];
const NOTE_TILTS = ['-2deg', '1.5deg', '-1deg', '2deg', '-1.5deg'];

// A note links to the contact form; on the way it tells the form which service was picked.
function askAbout(service) {
  window.dispatchEvent(new CustomEvent(CONTACT_PREFILL_EVENT, {
    detail: { category: service.contactCategory, service: service.name },
  }));
}

// Chapter 03: category tabs above a "process window" of sticky notes.
export default function Services() {
  const [activeTabIndex, setActiveTabIndex] = useState(0);
  const tabRefs = useRef([]);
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
                <ul className="capabilities-notes" aria-label={`${tab.label} ${SERVICES_TEXT.aria.panelPrefix}`}>
                  {tab.items.map((service, noteIndex) => (
                    <li
                      key={service.id}
                      className={`capabilities-note capabilities-note--${NOTE_TONES[noteIndex % NOTE_TONES.length]}`}
                      style={{ '--note-tilt': NOTE_TILTS[noteIndex % NOTE_TILTS.length], '--note-index': noteIndex }}
                    >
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
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
