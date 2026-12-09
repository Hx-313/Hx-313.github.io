import { useEffect, useState } from 'react';
import { CERTIFICATIONS_TEXT } from '../../../../core/constants/certifications/certificationsText.js';
import { CERTIFICATION_RECORDS } from './certificationsData.js';
import { assetPath } from '../../../../shared/assetPath.js';
import ChapterHeader from '../../../../shared/ui/ChapterHeader.jsx';
import './certifications.css';

const TALLY = CERTIFICATIONS_TEXT.tally(
  CERTIFICATION_RECORDS.filter((record) => record.category === 'professional').length,
  CERTIFICATION_RECORDS.filter((record) => record.category === 'personal').length,
);

const LIST_ID = 'certifications-list';
// Phones show this many cards until the visitor asks for the rest (see certifications.css).
export const PHONE_PREVIEW_COUNT = 4;

// Chapter 05: one chronological wall of credential cards. Each card shows the certificate itself.
// Certifications and personal achievements share the list, told apart by the kind chip, never split.
export default function CertificationsSection() {
  const [expanded, setExpanded] = useState(false);

  // Once the rest is shown, focus the first newly shown credential so keyboard users carry on from there
  // (the button they pressed is gone).
  useEffect(() => {
    if (expanded) document.querySelector(`#${LIST_ID} > li:nth-child(${PHONE_PREVIEW_COUNT + 1}) a`)?.focus();
  }, [expanded]);

  return (
    <section
      id="certifications"
      className="record"
      aria-labelledby="certifications-heading"
      data-section="certifications"
      data-motion="certifications"
    >
      <div className="record-inner">
        <ChapterHeader index={CERTIFICATIONS_TEXT.chapter.index} label={CERTIFICATIONS_TEXT.chapter.label} />

        <div className="record-header">
          <h2 id="certifications-heading" className="ui-chapter-title record-title">
            {CERTIFICATIONS_TEXT.headline.lead}{' '}
            <span className="ui-chapter-title__soft">{CERTIFICATIONS_TEXT.headline.soft}</span>
          </h2>
          <div className="record-aside">
            <p className="record-intro">{CERTIFICATIONS_TEXT.description}</p>
            <p className="record-tally">{TALLY}</p>
          </div>
        </div>

        <ol id={LIST_ID} className="record-list" aria-label={CERTIFICATIONS_TEXT.aria.list} data-expanded={expanded}>
          {CERTIFICATION_RECORDS.map((record) => (
            <li key={record.id} className="record-card" data-kind={record.category}>
              <div className="record-card__media">
                <img
                  src={assetPath(record.preview.thumb)}
                  alt={record.preview.alt}
                  width="480"
                  height="360"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="record-card__body">
                <span className={`record-card__kind record-card__kind--${record.category}`}>
                  {CERTIFICATIONS_TEXT.kinds[record.category]} · {CERTIFICATIONS_TEXT.status[record.status]}
                </span>
                <h3 className="record-card__title">
                  <a
                    className="record-card__link"
                    href={record.document.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${CERTIFICATIONS_TEXT.aria.credential} ${record.title}`}
                  >
                    {record.title}
                  </a>
                </h3>
                <p className="record-card__issuer">
                  <span className={`record-card__mark record-card__mark--${record.tone}`} aria-hidden="true">
                    {record.issuerMark}
                  </span>
                  <span>{record.issuer}</span>
                </p>
                <p className="record-card__foot">
                  <span className="record-card__date">{record.date}</span>
                  <span className="record-card__action" aria-hidden="true">
                    {CERTIFICATIONS_TEXT.action} <span className="record-card__arrow">↗</span>
                  </span>
                </p>
              </div>
            </li>
          ))}
        </ol>

        {!expanded && CERTIFICATION_RECORDS.length > PHONE_PREVIEW_COUNT ? (
          <button type="button" className="record-more" aria-expanded="false" aria-controls={LIST_ID} onClick={() => setExpanded(true)}>
            {CERTIFICATIONS_TEXT.showAll(CERTIFICATION_RECORDS.length)} <span aria-hidden="true">↓</span>
          </button>
        ) : null}
      </div>
    </section>
  );
}
