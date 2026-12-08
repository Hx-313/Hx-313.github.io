import { useEffect, useRef, useState } from 'react';

// Shared drawing pieces for Dash and Aero (200 × 220 viewBox, see the Phase 4 character sheet).
export const MASCOT_EXPRESSIONS = Object.freeze(['idle', 'happy', 'thinking', 'pointing']);

export const LINE = 'var(--mascot-line)';
export const SCREEN = 'var(--mascot-screen)';
export const SHELL = 'var(--mascot-shell)';
export const ACCENT = 'var(--mascot-accent)';
export const EYE = 'var(--pastel-mint)';
export const SW = 3;

export const outline = { stroke: LINE, strokeWidth: SW };

export function normalizeExpression(expression) {
  return MASCOT_EXPRESSIONS.includes(expression) ? expression : 'idle';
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

export function BlinkEyes({ cx1, cx2, cy }) {
  return (
    <g className="mascot-eyes-blink">
      <rect x={cx1 - 8} y={cy - 2} width="16" height="4" rx="2" fill={EYE} />
      <rect x={cx2 - 8} y={cy - 2} width="16" height="4" rx="2" fill={EYE} />
    </g>
  );
}

export function HappyEyes({ cx1, cx2, cy }) {
  const arc = (c) => `M${c - 9} ${cy + 4} Q${c} ${cy - 12} ${c + 9} ${cy + 4}`;
  return (
    <g fill="none" stroke={EYE} strokeWidth="5" strokeLinecap="round">
      <path d={arc(cx1)} />
      <path d={arc(cx2)} />
    </g>
  );
}

export function Hand({ x, y, point = false }) {
  return (
    <g>
      {point && <rect x={x + 2} y={y - 4} width="17" height="8" rx="4" fill={SHELL} {...outline} />}
      <circle cx={x} cy={y} r="9" fill={SHELL} {...outline} />
    </g>
  );
}

export function ThoughtDots() {
  return (
    <g className="mascot-thought" fill={SHELL} {...outline}>
      <circle cx="158" cy="34" r="4" />
      <circle cx="170" cy="22" r="6" />
      <circle cx="185" cy="9" r="7" />
    </g>
  );
}

export function MascotFrame({ kind, expression, size, label, animated, className, children }) {
  const [ref, onScreen] = useOnScreen();
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': 'true', focusable: 'false' };
  const classes = ['mascot', `mascot--${kind}`, className].filter(Boolean).join(' ');
  return (
    <svg
      ref={ref}
      className={classes}
      viewBox="0 0 200 220"
      width={size}
      height={Math.round(size * 1.1)}
      data-expression={expression}
      data-animated={animated && onScreen ? 'true' : 'false'}
      {...a11y}
    >
      <ellipse className="mascot-shadow" cx="100" cy="210" rx={kind === 'dash' ? 44 : 36} ry="6" fill={LINE} opacity="0.16" />
      <g className="mascot-body">{children}</g>
    </svg>
  );
}
