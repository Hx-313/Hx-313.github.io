import { HERO_TEXT } from '../../../../core/constants/hero/heroText.js';
import { shippedApps } from '../../../../data/shippedApps.js';

// Profile rows and the shipped-apps strip: the proof under the headline.
export default function HeroProof() {
  return (
    <div className="hero-proof" data-hero-enter style={{ '--hero-enter-delay': '360ms' }}>
      <dl className="hero-facts" aria-label={HERO_TEXT.aria.facts}>
        {HERO_TEXT.facts.map((fact) => (
          <div className="hero-fact" key={fact.label}>
            <dt>{fact.label}</dt>
            <dd>{fact.value}</dd>
          </div>
        ))}
      </dl>

      <div className="hero-apps">
        <span className="hero-apps__note">{HERO_TEXT.apps.note}</span>
        <ul className="hero-apps__list" aria-label={HERO_TEXT.apps.aria}>
          {shippedApps.map((app) => (
            <li key={app.name} className="hero-apps__item">
              <img src={app.icon} alt={app.name} width="52" height="52" loading="lazy" decoding="async" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
