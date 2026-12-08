import { useEffect, useId, useRef, useState } from 'react';

// Shared pieces for Dash and Aero: the v1 art (320 × 380 viewBox) on v2 tokens.
export const MASCOT_EXPRESSIONS = Object.freeze(['idle', 'happy', 'thinking', 'pointing']);

export const T = Object.freeze({
  shell: 'var(--mascot-shell)',
  shellMid: 'var(--mascot-shell-mid)',
  shellEdge: 'var(--mascot-shell-edge)',
  shellLine: 'var(--mascot-shell-line)',
  armor: 'var(--mascot-armor)',
  armorDeep: 'var(--mascot-armor-deep)',
  armorNight: 'var(--mascot-armor-night)',
  armorEdge: 'var(--mascot-armor-edge)',
  armorMuted: 'var(--mascot-armor-muted)',
  screen: 'var(--mascot-screen)',
  shadow: 'var(--mascot-shadow)',
  accent: 'var(--mascot-accent)',
  accentHi: 'var(--mascot-accent-hi)',
});

export const glowStyle = Object.freeze({ opacity: 'var(--mascot-glow)' });

// Each mascot keeps the v1 expressions it actually uses; the shared names alias onto them.
export function normalizeExpression(expression, allowed, aliases = {}) {
  const name = aliases[expression] ?? expression;
  return allowed.includes(name) ? name : 'idle';
}

// Pauses the float and blink loops while the mascot is off-screen.
export function useOnScreen() {
  const ref = useRef(null);
  const [onScreen, setOnScreen] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref, onScreen];
}

// One soft glow per mascot (v1 had two blurs on every group; this is lighter).
export function Glow({ id }) {
  return (
    <filter id={id} x="-30%" y="-30%" width="160%" height="160%" colorInterpolationFilters="sRGB">
      <feGaussianBlur stdDeviation="4" result="blur1" />
      <feGaussianBlur stdDeviation="9" result="blur2" />
      <feMerge>
        <feMergeNode in="blur2" />
        <feMergeNode in="blur1" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  );
}

// Closed-eye frame that the blink animation swaps in over the open eyes.
export function BlinkEyes({ cx1, cx2, cy, width = 28 }) {
  return (
    <g className="mascot-eyes-blink" stroke={T.accent} strokeWidth="6" strokeLinecap="round">
      <path d={`M${cx1 - width / 2} ${cy} H${cx1 + width / 2}`} />
      <path d={`M${cx2 - width / 2} ${cy} H${cx2 + width / 2}`} />
    </g>
  );
}

export function MascotFrame({ kind, expression, size, label, animated, className, children }) {
  const [ref, onScreen] = useOnScreen();
  const uid = useId().replace(/:/g, '');
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': 'true', focusable: 'false' };
  const classes = ['mascot', `mascot--${kind}`, className].filter(Boolean).join(' ');
  return (
    <svg
      ref={ref}
      className={classes}
      viewBox="0 0 320 380"
      width={size}
      height={Math.round(size * 1.1875)}
      fill="none"
      data-expression={expression}
      data-animated={animated && onScreen ? 'true' : 'false'}
      {...a11y}
    >
      <ellipse className="mascot-shadow" cx="160" cy="366" rx={kind === 'dash' ? 92 : 72} ry="8" fill={T.shadow} opacity="0.14" />
      <g className="mascot-body">{children(uid)}</g>
    </svg>
  );
}
