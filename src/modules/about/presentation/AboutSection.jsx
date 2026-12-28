import { Link } from 'react-router-dom';
import ChapterHeader from '../../../shared/ui/ChapterHeader.jsx';
import Button from '../../../shared/ui/Button.jsx';
import { assetPath } from '../../../shared/assetPath.js';
import { cvLinks } from '../../../core/constants/links.js';
import { UI_TEXT } from '../../../core/constants/ui/uiText.js';
import { PhoneFoldButton, usePhoneFold } from '../../../shared/ui/PhoneFold.jsx';
import { ABOUT_TEXT } from '../../../core/constants/about/aboutText.js';
import './about.css';

export default function AboutSection({ headingTag = 'h2' } = {}) {
  const Heading = headingTag;
  // The home page chapter opens short on phones; /about/ (h1) always shows everything.
  const { fold, button } = usePhoneFold('about-more');
  const folds = headingTag !== 'h1';

  return (
    <section id="about" className="about" aria-labelledby="about-heading">
      <div className="about-inner">
        <ChapterHeader index={ABOUT_TEXT.chapter.index} label={ABOUT_TEXT.chapter.label} />

        <Heading id="about-heading" className="ui-chapter-title">
          {ABOUT_TEXT.headline.lead} <span className="ui-chapter-title__soft">{ABOUT_TEXT.headline.soft}</span>
        </Heading>

        <p className="about-spans">
          {ABOUT_TEXT.spans.map((part, index) =>
            part.tone ? (
              <span key={index} className="about-pill-group">
                <span className={`about-pill about-pill--${part.tone}`}>{part.text}</span>
                {part.after}
              </span>
            ) : (
              <span key={index}>{part.text}</span>
            )
          )}
        </p>

        <div className="about-grid" {...(folds ? fold : {})}>
          <div className="about-copy">
            {ABOUT_TEXT.paragraphs.map((paragraph, index) => (
              <p key={paragraph} className={index > 0 ? 'about-copy__more' : undefined}>{paragraph}</p>
            ))}
            <p className="about-copy__more">
              <strong>{ABOUT_TEXT.featured.product}</strong> {ABOUT_TEXT.featured.text}{' '}
              <Link to={ABOUT_TEXT.featured.href} className="about-signal-closing">{ABOUT_TEXT.featured.closing}</Link>
            </p>
            {folds ? <PhoneFoldButton {...button} more={UI_TEXT.phoneFold.about} /> : null}
            <p className="about-credit">
              <span className="about-credit__name">{ABOUT_TEXT.credit.name}</span>
              <span className="about-credit__title">{ABOUT_TEXT.credit.title}</span>
            </p>
            <div className="about-cv" role="group" aria-label={ABOUT_TEXT.aria.cv}>
              <Button variant="outline" size="sm" href={cvLinks.view} external trailing="↗" aria-label={ABOUT_TEXT.cv.view.aria}>
                {ABOUT_TEXT.cv.view.label}
              </Button>
              <Button
                variant="glossy"
                size="sm"
                href={assetPath(cvLinks.download)}
                download={cvLinks.downloadName}
                trailing="↓"
                aria-label={ABOUT_TEXT.cv.download.aria}
              >
                {ABOUT_TEXT.cv.download.label}
              </Button>
            </div>
          </div>

          <dl className="about-stats" aria-label={ABOUT_TEXT.aria.stats}>
            {ABOUT_TEXT.stats.map((stat) => (
              <div className="about-stat" key={stat.id}>
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
