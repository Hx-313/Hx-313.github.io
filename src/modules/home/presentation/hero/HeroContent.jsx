import { HERO_TEXT } from '../../../../core/constants/hero/heroText.js';
import Button from '../../../../shared/ui/Button.jsx';

export default function HeroContent() {
  return (
    <div className="hero-content">
      <p className="hero-kicker" data-hero-enter style={{ '--hero-enter-delay': '0ms' }}>
        {HERO_TEXT.kicker}
      </p>

      <h1 id="hero-title" className="hero-title" data-hero-enter style={{ '--hero-enter-delay': '80ms' }}>
        <span>{HERO_TEXT.title.prefix}</span>{' '}
        <strong>{HERO_TEXT.title.highlight}</strong>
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
