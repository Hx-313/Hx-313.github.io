import { BlinkEyes, Glow, MascotFrame, T, glowStyle, normalizeExpression } from './parts.jsx';
import './mascots.css';

/**
 * Dash, the system drone ("I move, monitor and execute"). The v1 drawing: white armour helmet,
 * cyber antennae, wing fins, jet trails, HX313 chest badge. Expressions kept: idle, happy,
 * focused, executing, pointing. `thinking` aliases to focused.
 */
export const DASH_EXPRESSIONS = Object.freeze(['idle', 'happy', 'focused', 'executing', 'pointing']);
const ALIASES = Object.freeze({ thinking: 'focused' });

function Eyes({ expression, glow }) {
  if (expression === 'happy') {
    return (
      <g filter={glow}>
        <path d="M 120,150 Q 135,130 150,150" stroke={T.accent} strokeWidth="6.5" strokeLinecap="round" />
        <path d="M 170,150 Q 185,130 200,150" stroke={T.accent} strokeWidth="6.5" strokeLinecap="round" />
        <path d="M 121,150 Q 135,132 149,150" stroke={T.shell} strokeWidth="2" strokeLinecap="round" opacity="0.9" />
        <path d="M 171,150 Q 185,132 199,150" stroke={T.shell} strokeWidth="2" strokeLinecap="round" opacity="0.9" />
        <path d="M 152,170 Q 160,178 168,170" stroke={T.accent} strokeWidth="3.5" strokeLinecap="round" />
      </g>
    );
  }
  if (expression === 'focused') {
    return (
      <g filter={glow}>
        <line x1="120" y1="140" x2="150" y2="152" stroke={T.accent} strokeWidth="6" strokeLinecap="round" />
        <line x1="200" y1="140" x2="170" y2="152" stroke={T.accent} strokeWidth="6" strokeLinecap="round" />
        <circle cx="140" cy="154" r="4" fill={T.shell} />
        <circle cx="180" cy="154" r="4" fill={T.shell} />
        <line x1="154" y1="170" x2="166" y2="170" stroke={T.accent} strokeWidth="3" strokeLinecap="round" />
      </g>
    );
  }
  if (expression === 'executing') {
    return (
      <g filter={glow} stroke={T.accent} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M 124,140 L 138,150 L 124,160" />
        <path d="M 138,140 L 152,150 L 138,160" />
        <path d="M 168,140 L 182,150 L 168,160" />
        <path d="M 182,140 L 196,150 L 182,160" />
      </g>
    );
  }
  const dx = expression === 'pointing' ? 8 : 0;
  return (
    <g filter={glow}>
      <g className="mascot-eyes-open">
        <rect x={124 + dx} y="134" width="24" height="32" rx="12" fill={T.accent} />
        <rect x={172 + dx} y="134" width="24" height="32" rx="12" fill={T.accent} />
        <circle cx={132 + dx} cy="142" r="4" fill={T.shell} />
        <circle cx={180 + dx} cy="142" r="4" fill={T.shell} />
      </g>
      <BlinkEyes cx1={136 + dx} cx2={184 + dx} cy={150} />
      <path d={`M ${152 + dx},176 Q ${160 + dx},182 ${168 + dx},176`} stroke={T.accent} strokeWidth="3.5" strokeLinecap="round" />
    </g>
  );
}

export default function Dash({ expression = 'idle', pose, size = 160, label, animated = true, className }) {
  const face = normalizeExpression(expression, DASH_EXPRESSIONS, ALIASES);
  const raised = (pose ?? face) === 'pointing' || face === 'executing';
  return (
    <MascotFrame kind="dash" expression={face} size={size} label={label} animated={animated} className={className}>
      {(uid) => {
        const glow = `url(#${uid}-glow)`;
        const white = `url(#${uid}-white)`;
        const dark = `url(#${uid}-dark)`;
        const trail = `url(#${uid}-trail)`;
        return (
          <>
            <defs>
              <Glow id={`${uid}-glow`} />
              <linearGradient id={`${uid}-white`} x1="20%" y1="0%" x2="80%" y2="100%">
                <stop offset="0%" stopColor={T.shell} />
                <stop offset="60%" stopColor={T.shellMid} />
                <stop offset="100%" stopColor={T.shellEdge} />
              </linearGradient>
              <linearGradient id={`${uid}-dark`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={T.armorDeep} />
                <stop offset="70%" stopColor={T.armor} />
                <stop offset="100%" stopColor={T.armorNight} />
              </linearGradient>
              <linearGradient id={`${uid}-trail`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor={T.accentHi} />
                <stop offset="30%" stopColor={T.accent} />
                <stop offset="80%" stopColor={T.accent} stopOpacity="0.8" />
                <stop offset="100%" stopColor={T.armorEdge} stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Jet thruster trails */}
            <g className="mascot-trails" filter={glow} style={glowStyle}>
              <path d="M 68,225 Q 25,265 15,315 Q 45,290 76,245 Z" fill={trail} opacity="0.9" />
              <path d="M 252,225 Q 295,265 305,315 Q 275,290 244,245 Z" fill={trail} opacity="0.9" />
              <path d="M 128,300 Q 120,345 110,360 Q 135,340 138,300 Z" fill={trail} opacity="0.85" />
              <path d="M 192,300 Q 200,345 210,360 Q 185,340 182,300 Z" fill={trail} opacity="0.85" />
            </g>

            {/* Rear wing fins */}
            <path d="M 95,185 L 45,200 Q 35,215 50,225 L 90,210 Z" fill={dark} stroke={T.armorEdge} strokeWidth="2" />
            <polygon points="50,205 40,215 65,215 75,205" fill={T.accent} filter={glow} style={glowStyle} />
            <path d="M 225,185 L 275,200 Q 285,215 270,225 L 230,210 Z" fill={dark} stroke={T.armorEdge} strokeWidth="2" />
            <polygon points="270,205 280,215 255,215 245,205" fill={T.accent} filter={glow} style={glowStyle} />

            {/* Cyber antennae */}
            <polygon points="98,110 65,30 125,90" fill={dark} stroke={T.armorEdge} strokeWidth="2.5" />
            <polygon points="92,95 72,45 110,85" fill={T.accent} filter={glow} style={glowStyle} />
            <polygon points="222,110 255,30 195,90" fill={dark} stroke={T.armorEdge} strokeWidth="2.5" />
            <polygon points="228,95 248,45 210,85" fill={T.accent} filter={glow} style={glowStyle} />

            {/* Armour helmet and screen face */}
            <rect x="80" y="85" width="160" height="135" rx="55" fill={white} stroke={T.shellLine} strokeWidth="3" />
            <path d="M 115,95 Q 160,88 205,95" stroke={T.shell} strokeWidth="3.5" strokeLinecap="round" opacity="0.9" />
            <rect x="98" y="105" width="124" height="96" rx="34" fill={T.screen} stroke={T.armorDeep} strokeWidth="2" />
            <g className="mascot-gaze"><Eyes expression={face} glow={glow} /></g>

            {/* Torso with the HX313 badge */}
            <rect x="145" y="218" width="30" height="12" rx="4" fill={T.armor} />
            <path d="M 120,230 L 200,230 L 188,285 L 132,285 Z" fill={dark} stroke={T.armorEdge} strokeWidth="2" />
            <path d="M 128,235 L 192,235 L 182,275 L 138,275 Z" fill={white} />
            <text x="160" y="260" textAnchor="middle" className="mascot-badge" fill={T.armor}>HX313</text>

            {/* Left arm with the tool */}
            <circle cx="102" cy="240" r="12" fill={white} stroke={T.shellLine} strokeWidth="1.5" />
            <path d="M 98,245 L 72,225 Q 65,215 58,225 L 88,255 Z" fill={dark} />
            <circle cx="62" cy="218" r="7" fill={T.armorNight} />
            <path d="M 62,216 L 52,205" stroke={T.armorNight} strokeWidth="4" strokeLinecap="round" />

            {/* Right arm: down at rest, raised to present */}
            <g>
              <circle cx="218" cy="240" r="12" fill={white} stroke={T.shellLine} strokeWidth="1.5" />
              {raised ? (
                <>
                  <path d="M 222,236 L 250,214 Q 260,206 262,216 L 232,246 Z" fill={dark} />
                  <circle cx="258" cy="208" r="8" fill={white} stroke={T.shellLine} strokeWidth="1.5" />
                </>
              ) : (
                <>
                  <path d="M 222,245 L 248,258 Q 258,265 252,275 L 228,258 Z" fill={dark} />
                  <circle cx="254" cy="270" r="7" fill={T.armorNight} />
                </>
              )}
            </g>

            {/* Legs and thruster pads */}
            <rect x="134" y="285" width="18" height="24" rx="6" fill={white} stroke={T.shellLine} strokeWidth="1.5" />
            <rect x="168" y="285" width="18" height="24" rx="6" fill={white} stroke={T.shellLine} strokeWidth="1.5" />
            <ellipse cx="143" cy="308" rx="8" ry="4" fill={T.accent} filter={glow} style={glowStyle} />
            <ellipse cx="177" cy="308" rx="8" ry="4" fill={T.accent} filter={glow} style={glowStyle} />
          </>
        );
      }}
    </MascotFrame>
  );
}
