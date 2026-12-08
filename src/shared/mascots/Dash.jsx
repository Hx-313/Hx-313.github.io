import {
  ACCENT, BlinkEyes, EYE, Hand, HappyEyes, LINE, MascotFrame, SCREEN, SHELL, SW, ThoughtDots, normalizeExpression, outline,
} from './parts.jsx';
import './mascots.css';

// Dash: the quick system drone. Lime head, ink face screen, brand-green thrusters.
const ARMS = {
  idle: [['M68 150 Q52 156 48 170', 46, 172], ['M132 150 Q148 156 152 170', 154, 172]],
  happy: [['M68 148 Q48 142 42 124', 40, 120], ['M132 148 Q152 142 158 124', 160, 120]],
  thinking: [['M68 150 Q52 156 48 170', 46, 172], ['M132 150 Q154 152 150 138', 148, 134]],
  pointing: [['M68 150 Q52 156 48 170', 46, 172], ['M132 148 Q156 138 166 122', 168, 118]],
};

const MOUTHS = {
  idle: <path d="M94 108 H106" stroke={EYE} strokeWidth="4" strokeLinecap="round" />,
  happy: <path d="M89 104 Q100 116 111 104" fill="none" stroke={EYE} strokeWidth="4" strokeLinecap="round" />,
  thinking: <circle cx="108" cy="108" r="3" fill={EYE} />,
  pointing: <path d="M96 106 Q103 111 110 106" fill="none" stroke={EYE} strokeWidth="4" strokeLinecap="round" />,
};

function OpenEyes({ expression }) {
  if (expression === 'thinking') {
    return (
      <g className="mascot-eyes-open">
        <rect x="76" y="74" width="12" height="15" rx="6" fill={EYE} />
        <rect x="110" y="86" width="16" height="4" rx="2" fill={EYE} />
      </g>
    );
  }
  const dx = expression === 'pointing' ? 6 : 0;
  return (
    <g className="mascot-eyes-open">
      <rect x={76 + dx} y="77" width="12" height="18" rx="6" fill={EYE} />
      <rect x={112 + dx} y="77" width="12" height="18" rx="6" fill={EYE} />
    </g>
  );
}

export default function Dash({ expression = 'idle', pose, size = 160, label, animated = true, className }) {
  const face = normalizeExpression(expression);
  const arms = ARMS[normalizeExpression(pose ?? face)];
  const pointing = arms === ARMS.pointing;
  const tip = face === 'happy' ? 'var(--pastel-pink)' : 'var(--pastel-yellow)';
  return (
    <MascotFrame kind="dash" expression={face} size={size} label={label} animated={animated} className={className}>
      <path className="mascot-flame" d="M92 182 L100 200 L108 182 Z" fill="var(--pastel-yellow)" {...outline} strokeLinejoin="round" />
      <g stroke={LINE} strokeWidth={SW} strokeLinecap="round">
        <path d="M80 46 L68 18" />
        <path d="M120 46 L132 18" />
      </g>
      <circle cx="67" cy="16" r="7" fill={tip} {...outline} />
      <circle cx="133" cy="16" r="7" fill={tip} {...outline} />
      <path d={arms[0][0]} fill="none" stroke={LINE} strokeWidth={SW + 3} strokeLinecap="round" />
      <g data-opening-arm="dash">
        <path d={arms[1][0]} fill="none" stroke={LINE} strokeWidth={SW + 3} strokeLinecap="round" />
      </g>
      <rect x="66" y="132" width="68" height="50" rx="18" fill={SHELL} {...outline} />
      <text x="100" y="164" textAnchor="middle" className="mascot-emblem" fill={ACCENT}>HX</text>
      <rect x="26" y="72" width="20" height="38" rx="9" fill={ACCENT} {...outline} />
      <rect x="154" y="72" width="20" height="38" rx="9" fill={ACCENT} {...outline} />
      <rect x="40" y="44" width="120" height="92" rx="28" fill="var(--pastel-lime)" {...outline} />
      <rect x="56" y="60" width="88" height="60" rx="18" fill={SCREEN} />
      {face === 'happy' ? <HappyEyes cx1={82} cx2={118} cy={86} /> : (
        <>
          <OpenEyes expression={face} />
          <BlinkEyes cx1={82} cx2={118} cy={86} />
        </>
      )}
      {MOUTHS[face]}
      <Hand x={arms[0][1]} y={arms[0][2]} />
      <Hand x={arms[1][1]} y={arms[1][2]} point={pointing} />
      {face === 'thinking' && <ThoughtDots />}
    </MascotFrame>
  );
}
