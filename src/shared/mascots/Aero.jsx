import {
  ACCENT, BlinkEyes, EYE, Hand, HappyEyes, LINE, MascotFrame, SCREEN, SHELL, SW, ThoughtDots, normalizeExpression, outline,
} from './parts.jsx';
import './mascots.css';

// Aero: the calm assistant. Sky sphere, halo, pink ear pods, floating hands.
const HANDS = {
  idle: [[54, 164], [146, 164]],
  happy: [[34, 134], [166, 134]],
  thinking: [[54, 164], [136, 152]],
  pointing: [[54, 164], [172, 138]],
};

const MOUTHS = {
  idle: <path d="M92 130 Q100 136 108 130" fill="none" stroke={SCREEN} strokeWidth="3.5" strokeLinecap="round" />,
  happy: <path d="M88 127 Q100 142 112 127 Z" fill={SCREEN} stroke={SCREEN} strokeWidth="3" strokeLinejoin="round" />,
  thinking: <path d="M96 131 H110" stroke={SCREEN} strokeWidth="3.5" strokeLinecap="round" />,
  pointing: <path d="M94 129 Q102 135 110 129" fill="none" stroke={SCREEN} strokeWidth="3.5" strokeLinecap="round" />,
};

function OpenEyes({ expression }) {
  const up = expression === 'thinking';
  const dx = expression === 'pointing' ? 6 : up ? 2 : 0;
  return (
    <g className="mascot-eyes-open">
      <circle cx={84 + dx} cy={up ? 86 : 91} r={up ? 6 : 7} fill={EYE} />
      <circle cx={116 + dx} cy={up ? 86 : 91} r={up ? 6 : 7} fill={EYE} />
    </g>
  );
}

export default function Aero({ expression = 'idle', pose, size = 160, label, animated = true, className }) {
  const face = normalizeExpression(expression);
  const hands = HANDS[normalizeExpression(pose ?? face)];
  const pointing = hands === HANDS.pointing;
  return (
    <MascotFrame kind="aero" expression={face} size={size} label={label} animated={animated} className={className}>
      <ellipse cx="100" cy="196" rx="18" ry="5" fill="none" {...outline} />
      <ellipse cx="100" cy="204" rx="10" ry="3" fill="none" {...outline} opacity="0.6" />
      <path d="M72 144 Q100 140 128 144 Q122 176 100 186 Q78 176 72 144 Z" fill={SHELL} {...outline} strokeLinejoin="round" />
      <circle cx="100" cy="162" r="9" fill={ACCENT} {...outline} />
      <circle cx="100" cy="162" r="3.5" fill={EYE} />
      <g className="mascot-halo">
        <ellipse cx="100" cy="24" rx="32" ry="8" fill="none" stroke={LINE} strokeWidth="11" />
        <ellipse cx="100" cy="24" rx="32" ry="8" fill="none" stroke={face === 'thinking' ? 'var(--pastel-lime)' : 'var(--pastel-yellow)'} strokeWidth="5" />
      </g>
      <g fill="var(--pastel-pink)" stroke={LINE} strokeWidth={SW} strokeLinejoin="round">
        <path d="M40 74 L34 58 L48 70 Z" />
        <path d="M160 74 L166 58 L152 70 Z" />
        <circle cx="42" cy="92" r="15" />
        <circle cx="158" cy="92" r="15" />
      </g>
      <circle cx="100" cy="92" r="56" fill="var(--pastel-sky)" {...outline} />
      <rect x="58" y="70" width="84" height="42" rx="21" fill={SCREEN} />
      {face === 'happy' ? <HappyEyes cx1={84} cx2={116} cy={91} /> : (
        <>
          <OpenEyes expression={face} />
          <BlinkEyes cx1={84} cx2={116} cy={91} />
        </>
      )}
      {MOUTHS[face]}
      <Hand x={hands[0][0]} y={hands[0][1]} />
      <g data-opening-arm="aero">
        <Hand x={hands[1][0]} y={hands[1][1]} point={pointing} />
      </g>
      {face === 'thinking' && <ThoughtDots />}
    </MascotFrame>
  );
}
