import { Fragment } from 'react';
import { HERO_TEXT } from '../../../../core/constants/hero/heroText.js';
import Button from '../../../../shared/ui/Button.jsx';

// Each word of the punchline is its own highlight, so the two can differ in colour and never fuse
// into one block when the headline wraps.
const highlightWords = HERO_TEXT.title.highlight.split(' ');

export default function HeroContent() {
  return (
    <div className="hero-content">
      <p className="hero-kicker" data-hero-enter style={{ '--hero-enter-delay': '0ms' }}>
        {HERO_TEXT.kicker}
      </p>

      <h1 id="hero-title" className="hero-title" data-hero-enter style={{ '--hero-enter-delay': '80ms' }}>
        <span>{HERO_TEXT.title.prefix}</span>{' '}
        {highlightWords.map((word, index) => (
          <Fragment key={word}>
            {index > 0 ? ' ' : null}
            <strong className={`hero-title__mark hero-title__mark--${index + 1}`}>{word}</strong>
          </Fragment>
        ))}
      </h1>

      <p className="hero-description" data-hero-enter style={{ '--hero-enter-delay': '180ms' }}>
        {HERO_TEXT.description}
      </p>

      <div className="hero-actions" data-hero-enter style={{ '--hero-enter-delay': '280ms' }}>
        <Button variant="glossy" className="hero-action" href="#projects" trailing="↘">
          {HERO_TEXT.actions.seeWork}
        </Button>
        <Button variant="outline" className="hero-action" href="#contact" trailing="↗">
          {HERO_TEXT.actions.letPlan}
        </Button>
      </div>
    </div>
  );
}
