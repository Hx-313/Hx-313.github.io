import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import './ambient-background.css';

// Chapter → formation (0 noise, 1 core, 2 ring, 3 wave, 4 helix), in the locked section order.
const CHAPTERS = [
  ['.hero', 0],
  ['#about', 1],
  ['#projects', 2],
  ['#services', 3],
  ['#domains', 4],
  ['#certifications', 1],
  ['#tools', 3],
  ['#contact', 2],
];

function canAnimate() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (navigator.connection?.saveData) return false;
  if ((navigator.hardwareConcurrency || 8) <= 4) return false;
  return true;
}

function toRgb(value) {
  const hex = value.trim().replace('#', '');
  if (hex.length !== 6) return [0.5, 0.5, 0.5];
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
}

// Particle palette and strength come from the --ambient-particle-* tokens of the active theme.
function readColors() {
  const style = getComputedStyle(document.documentElement);
  const color = (name) => toRgb(style.getPropertyValue(`--ambient-particle-${name}`));
  return {
    a: color('a'),
    b: color('b'),
    c: color('c'),
    d: color('d'),
    alpha: Number.parseFloat(style.getPropertyValue('--ambient-particle-alpha')) || 0.6,
  };
}

/** Fixed site background: drifting colour glows, plus the particle field when the budget allows. */
export default function AmbientBackground() {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !canAnimate()) return undefined;

    // Same budget switches the slow glow drift on (CSS, transform only).
    const root = rootRef.current;
    if (root) root.dataset.motion = 'on';
    let cancelled = false;
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 1200));
    const cancelIdle = window.cancelIdleCallback || clearTimeout;
    const refreshColors = () => engineRef.current?.setColors(readColors());
    const themeObserver = new MutationObserver(refreshColors);
    const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = () => {
      if (!motionQuery.matches) return;
      if (root) delete root.dataset.motion;
      engineRef.current?.destroy();
      engineRef.current = null;
      canvas.dataset.state = 'off';
    };

    const handle = idle(async () => {
      const { createParticleField } = await import('./particleField.js');
      if (cancelled) return;
      const engine = createParticleField(canvas, readColors());
      if (!engine) return;
      engineRef.current = engine;
      canvas.dataset.state = 'live';
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      darkQuery.addEventListener('change', refreshColors);
      motionQuery.addEventListener('change', onMotionChange);
      window.dispatchEvent(new Event('ambient:ready'));
    }, { timeout: 2500 });

    return () => {
      cancelled = true;
      if (root) delete root.dataset.motion;
      cancelIdle(handle);
      themeObserver.disconnect();
      darkQuery.removeEventListener('change', refreshColors);
      motionQuery.removeEventListener('change', onMotionChange);
      engineRef.current?.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    let observer;
    const connect = () => {
      observer?.disconnect();
      engineRef.current?.setFormation(0);
      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) engineRef.current?.setFormation(Number(entry.target.dataset.formation));
        });
      }, { rootMargin: '-45% 0px -45% 0px' });
      CHAPTERS.forEach(([selector, formation]) => {
        const element = document.querySelector(selector);
        if (!element) return;
        element.dataset.formation = String(formation);
        observer.observe(element);
      });
    };
    const frame = requestAnimationFrame(connect);
    window.addEventListener('ambient:ready', connect);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('ambient:ready', connect);
      observer?.disconnect();
    };
  }, [pathname]);

  return (
    <div ref={rootRef} className="ambient-background" aria-hidden="true">
      <span className="ambient-background__glow ambient-background__glow--a" />
      <span className="ambient-background__glow ambient-background__glow--b" />
      <span className="ambient-background__glow ambient-background__glow--c" />
      <canvas ref={canvasRef} className="ambient-background__canvas" />
    </div>
  );
}
