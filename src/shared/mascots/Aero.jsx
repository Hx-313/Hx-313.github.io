import { BlinkEyes, Glow, MascotFrame, T, glowStyle, normalizeExpression } from './parts.jsx';
import './mascots.css';

/**
 * Aero, the AI assistant (calm, curious, helpful). The v1 drawing: titanium sphere, glossy visor,
 * floating halo, ear pods with fins and beacons, thruster rings, Hx313 chin insignia.
 * Expressions kept: idle, happy, thinking, analyzing, pointing.
 */
export const AERO_EXPRESSIONS = Object.freeze(['idle', 'happy', 'thinking', 'analyzing', 'pointing']);

function Eyes({ expression, glow }) {
  if (expression === 'happy') {
    return (
      <g filter={glow}>
        <path d="M 124,172 Q 140,146 156,172" stroke={T.accent} strokeWidth="7.5" strokeLinecap="round" />
        <path d="M 164,172 Q 180,146 196,172" stroke={T.accent} strokeWidth="7.5" strokeLinecap="round" />
        <path d="M 126,172 Q 140,150 154,172" stroke={T.shell} strokeWidth="2.5" strokeLinecap="round" opacity="0.95" />
        <path d="M 166,172 Q 180,150 194,172" stroke={T.shell} strokeWidth="2.5" strokeLinecap="round" opacity="0.95" />
        <path d="M 150,192 Q 160,200 170,192" stroke={T.accent} strokeWidth="4" strokeLinecap="round" />
      </g>
    );
  }
  if (expression === 'thinking') {
    return (
      <g filter={glow}>
        <circle cx="136" cy="166" r="8" fill={T.accent} />
        <circle cx="184" cy="154" r="10" fill={T.accent} />
        <path d="M 128,150 Q 140,144 150,152" stroke={T.accent} strokeWidth="3.5" strokeLinecap="round" />
        <path d="M 174,138 Q 188,132 200,142" stroke={T.accent} strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="194" cy="186" r="3" fill={T.accent} opacity="0.8" />
        <circle cx="204" cy="176" r="4.5" fill={T.accent} opacity="0.9" />
      </g>
    );
  }
  if (expression === 'analyzing') {
    return (
      <g filter={glow}>
        <line x1="116" y1="168" x2="154" y2="168" stroke={T.accent} strokeWidth="6" strokeLinecap="round" />
        <line x1="166" y1="168" x2="204" y2="168" stroke={T.accent} strokeWidth="6" strokeLinecap="round" />
        <circle cx="135" cy="168" r="3.5" fill={T.shell} />
        <circle cx="185" cy="168" r="3.5" fill={T.shell} />
        <rect x="110" y="152" width="100" height="32" rx="6" stroke={T.accent} strokeWidth="1.5" strokeDasharray="8 4" opacity="0.75" />
        <text x="160" y="196" textAnchor="middle" className="mascot-hud" fill={T.accent}>SCANNING</text>
      </g>
    );
  }
  const dx = expression === 'pointing' ? 8 : 0;
  return (
    <g filter={glow}>
      <g className="mascot-eyes-open">
        <circle cx={138 + dx} cy="166" r="12" fill={T.accent} />
        <circle cx={182 + dx} cy="166" r="12" fill={T.accent} />
        <circle cx={142 + dx} cy="161" r="4" fill={T.shell} />
        <circle cx={186 + dx} cy="161" r="4" fill={T.shell} />
      </g>
      <BlinkEyes cx1={138 + dx} cx2={182 + dx} cy={166} width={26} />
      <path d={`M ${150 + dx},192 Q ${160 + dx},198 ${170 + dx},192`} stroke={T.accent} strokeWidth="4" strokeLinecap="round" />
    </g>
  );
}

export default function Aero({ expression = 'idle', pose, size = 160, label, animated = true, className }) {
  const face = normalizeExpression(expression, AERO_EXPRESSIONS);
  const presenting = (pose ?? face) === 'pointing';
  return (
    <MascotFrame kind="aero" expression={face} size={size} label={label} animated={animated} className={className}>
      {(uid) => {
        const glow = `url(#${uid}-glow)`;
        const body = `url(#${uid}-body)`;
        const visor = `url(#${uid}-visor)`;
        const highlight = `url(#${uid}-highlight)`;
        const halo = `url(#${uid}-halo)`;
        const ear = `url(#${uid}-ear)`;
        const Pod = ({ x, flip }) => (
          <g transform={`translate(${x} 0) scale(${flip} 1)`}>
            <path d="M -8,142 Q -44,106 -28,174 Q -8,158 -8,142 Z" fill={T.accent} opacity="0.9" filter={glow} style={glowStyle} />
            <rect x="-18" y="142" width="20" height="54" rx="10" fill={ear} stroke={T.accent} strokeWidth="1.5" />
            <circle cx="-8" cy="169" r="22" fill={T.screen} stroke={T.accent} strokeWidth="3" />
            <circle cx="-8" cy="169" r="6" fill={T.accent} filter={glow} style={glowStyle} />
            <circle cx="-8" cy="169" r="2" fill={T.shell} />
          </g>
        );
        return (
          <>
            <defs>
              <Glow id={`${uid}-glow`} />
              <radialGradient id={`${uid}-body`} cx="35%" cy="30%" r="70%">
                <stop offset="0%" stopColor={T.armorMuted} />
                <stop offset="25%" stopColor={T.armorEdge} />
                <stop offset="65%" stopColor={T.armor} />
                <stop offset="100%" stopColor={T.armorNight} />
              </radialGradient>
              <radialGradient id={`${uid}-visor`} cx="50%" cy="35%" r="65%">
                <stop offset="0%" stopColor={T.screen} />
                <stop offset="70%" stopColor={T.screen} />
                <stop offset="100%" stopColor={T.shadow} />
              </radialGradient>
              <radialGradient id={`${uid}-highlight`} cx="32%" cy="24%" r="48%">
                <stop offset="0%" stopColor={T.shell} stopOpacity="0.55" />
                <stop offset="35%" stopColor={T.shellEdge} stopOpacity="0.18" />
                <stop offset="100%" stopColor={T.shadow} stopOpacity="0" />
              </radialGradient>
              <linearGradient id={`${uid}-halo`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={T.accent} />
                <stop offset="50%" stopColor={T.armorMuted} />
                <stop offset="100%" stopColor={T.armorEdge} />
              </linearGradient>
              <linearGradient id={`${uid}-ear`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={T.armorMuted} />
                <stop offset="50%" stopColor={T.armorDeep} />
                <stop offset="100%" stopColor={T.armor} />
              </linearGradient>
            </defs>

            {/* Thruster rings and plumes */}
            <g className="mascot-rings" filter={glow} style={glowStyle}>
              <ellipse cx="160" cy="315" rx="72" ry="18" stroke={T.accent} strokeWidth="2.5" strokeDasharray="16 8" opacity="0.65" />
              <ellipse cx="160" cy="332" rx="48" ry="11" stroke={T.armorMuted} strokeWidth="2" opacity="0.9" />
              <path d="M 122,258 Q 102,298 130,314 Q 140,286 132,258 Z" fill={T.accent} opacity="0.9" />
              <path d="M 198,258 Q 218,298 190,314 Q 180,286 188,258 Z" fill={T.accent} opacity="0.9" />
              <ellipse cx="160" cy="268" rx="24" ry="7" fill={T.armorMuted} opacity="0.95" />
            </g>

            {/* Floating halo */}
            <g className="mascot-halo" transform="translate(0, -12)" filter={glow} style={glowStyle}>
              <ellipse cx="160" cy="64" rx="76" ry="22" stroke={halo} strokeWidth="7" />
              <ellipse cx="160" cy="64" rx="76" ry="22" stroke={T.accentHi} strokeWidth="1.8" opacity="0.9" />
              <circle cx="86" cy="64" r="4.5" fill={T.shell} />
              <circle cx="234" cy="64" r="4.5" fill={T.shell} />
            </g>

            {/* Ear pods with fins and beacons; the right one presents */}
            <Pod x={56} flip={1} />
            <g transform={presenting ? 'rotate(-18 272 169)' : undefined}>
              <Pod x={264} flip={-1} />
            </g>

            {/* Titanium sphere and visor */}
            <circle cx="160" cy="176" r="98" fill={body} stroke={T.armorEdge} strokeWidth="3.5" />
            <circle cx="160" cy="176" r="98" fill={highlight} />
            <circle cx="160" cy="176" r="95" stroke={T.accent} strokeWidth="1" strokeDasharray="40 10" opacity="0.4" />
            <ellipse cx="160" cy="172" rx="76" ry="56" fill={visor} stroke={T.armorDeep} strokeWidth="3" />
            <path d="M 104,138 Q 160,122 216,138" stroke={T.shell} strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
            <g className="mascot-gaze"><Eyes expression={face} glow={glow} /></g>

            {/* Hx313 insignia */}
            <g transform="translate(160, 248)">
              <rect x="-38" y="-12" width="76" height="18" rx="5" fill={T.screen} stroke={T.accent} strokeWidth="1" opacity="0.95" />
              <circle cx="-28" cy="-3" r="2.5" fill={T.accent} filter={glow} style={glowStyle} />
              <text x="4" y="0" textAnchor="middle" className="mascot-badge mascot-badge--sm" fill={T.armorMuted}>
                Hx<tspan fill={T.accent}>313</tspan>
              </text>
            </g>
          </>
        );
      }}
    </MascotFrame>
  );
}
