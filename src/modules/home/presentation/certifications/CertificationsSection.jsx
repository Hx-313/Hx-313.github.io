import { CERTIFICATIONS_TEXT } from '../../../../core/constants/certifications/certificationsText.js';
import { CERTIFICATION_RECORDS } from './certificationsData.js';
import ChapterHeader from '../../../../shared/ui/ChapterHeader.jsx';
import './certifications.css';

// Chapter 05: one chronological list. Certifications and personal achievements share it,
// told apart by the kind label, never split into a second block.
export default function CertificationsSection() {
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
          <p className="record-intro">{CERTIFICATIONS_TEXT.description}</p>
        </div>

        <ol className="record-list" aria-label={CERTIFICATIONS_TEXT.aria.list}>
          {CERTIFICATION_RECORDS.map((record) => (
            <li key={record.id} className="record-row" data-kind={record.category}>
              <span className={`record-row__mark record-row__mark--${record.tone}`} aria-hidden="true">
                {record.issuerMark}
              </span>
              <h3 className="record-row__title">
                <a
                  className="record-row__link"
                  href={record.document.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${CERTIFICATIONS_TEXT.aria.credential} ${record.title}`}
                >
                  {record.title}
                </a>
              </h3>
              <span className="record-row__kind">
                {CERTIFICATIONS_TEXT.kinds[record.category]} · {CERTIFICATIONS_TEXT.status[record.status]}
              </span>
              <span className="record-row__issuer">{record.issuer}</span>
              <span className="record-row__date">{record.date}</span>
              <span className="record-row__action" aria-hidden="true">
                {CERTIFICATIONS_TEXT.action} <span className="record-row__arrow">↗</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
