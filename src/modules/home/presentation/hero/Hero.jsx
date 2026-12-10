import { useRef } from 'react';
import HeroContent from './HeroContent.jsx';
import HeroProof from './HeroProof.jsx';
import { HERO_TEXT } from '../../../../core/constants/hero/heroText.js';
import { Dash, Aero } from '../../../../shared/mascots/index.js';
import { WELCOME_OPEN_EVENT } from '../../../welcome/domain/welcomeFlow.js';
import { crewBubble, crewMood, useCrewChat } from './useCrewChat.js';
import './hero.css';

const openWelcome = () => window.dispatchEvent(new Event(WELCOME_OPEN_EVENT));
const { chat } = HERO_TEXT.crew;

// One speech bubble per mascot. Decorative: the name and numbers it mentions are real text in the hero.
function CrewBubble({ who, index }) {
  const { text, visible } = crewBubble(chat, index, who);
  return (
    <span className={`hero-bubble hero-bubble--${who}`} data-visible={visible} aria-hidden="true">
      {/* Keyed by its text, so a second line from the same speaker pops in instead of just changing. */}
      <span className="hero-bubble__line" key={text}>{text}</span>
    </span>
  );
}

export default function Hero() {
  const stageRef = useRef(null);
  const chatIndex = useCrewChat(stageRef, chat);

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-stage" ref={stageRef}>
        <div className="hero-crew hero-crew--dash" data-hero-enter style={{ '--hero-enter-delay': '120ms' }}>
          <CrewBubble who="dash" index={chatIndex} />
          <button type="button" className="hero-crew__button" aria-label={HERO_TEXT.crew.aria} onClick={openWelcome}>
            <Dash expression={crewMood(chat, chatIndex, 'dash', 'pointing')} pose="pointing" size={240} className="hero-crew__mascot" />
          </button>
          <span className="hero-note" aria-hidden="true">
            {HERO_TEXT.crew.note}
            <svg className="hero-note__arrow" width="60" height="30" viewBox="0 0 60 30" aria-hidden="true" focusable="false">
              <path d="M2 24C18 4 36 4 52 16M44 14l10 6-8 8" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>

        <HeroContent />

        <div className="hero-crew hero-crew--aero" aria-hidden="true" data-hero-enter style={{ '--hero-enter-delay': '200ms' }}>
          <CrewBubble who="aero" index={chatIndex} />
          <Aero expression={crewMood(chat, chatIndex, 'aero', 'happy')} size={240} className="hero-crew__mascot" />
        </div>
      </div>

      <HeroProof />
    </section>
  );
}
