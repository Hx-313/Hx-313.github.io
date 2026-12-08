import HeroContent from './HeroContent.jsx';
import HeroProof from './HeroProof.jsx';
import { HERO_TEXT } from '../../../../core/constants/hero/heroText.js';
import { Aero, Dash } from '../../../../shared/mascots/index.js';
import { WELCOME_OPEN_EVENT } from '../../../welcome/domain/welcomeFlow.js';
import './hero.css';

const openWelcome = () => window.dispatchEvent(new Event(WELCOME_OPEN_EVENT));

export default function Hero({ revealed = false, transitioning = false }) {
  return (
    <section
      className={`hero ${revealed ? 'is-revealed' : ''} ${transitioning ? 'is-transitioning' : ''}`}
      aria-labelledby="hero-title"
    >
      <div className="hero-stage">
        <div className="hero-crew hero-crew--aero" data-hero-enter style={{ '--hero-enter-delay': '120ms' }}>
          <button type="button" className="hero-crew__button" aria-label={HERO_TEXT.crew.aria} onClick={openWelcome}>
            <Aero expression="pointing" size={240} className="hero-crew__mascot" />
          </button>
          <span className="hero-note" aria-hidden="true">
            {HERO_TEXT.crew.note}
            <svg className="hero-note__arrow" width="60" height="30" viewBox="0 0 60 30" aria-hidden="true" focusable="false">
              <path d="M2 24C18 4 36 4 52 16M44 14l10 6-8 8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>

        <HeroContent />

        <div className="hero-crew hero-crew--dash" aria-hidden="true" data-hero-enter style={{ '--hero-enter-delay': '200ms' }}>
          <Dash expression="happy" size={240} className="hero-crew__mascot" />
        </div>
      </div>

      <HeroProof />
    </section>
  );
}
