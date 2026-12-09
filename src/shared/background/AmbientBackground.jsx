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

function readColors() {
  const style = getComputedStyle(document.documentElement);
  const surface = toRgb(style.getPropertyValue('--surface'));
  const isLight = surface[0] * 0.3 + surface[1] * 0.6 + surface[2] * 0.1 > 0.5;
  return {
    a: toRgb(style.getPropertyValue('--on-surface-muted')),
    b: toRgb(style.getPropertyValue('--primary')),
    alpha: isLight ? 0.42 : 0.55,
  };
}

/** Fixed site background: a static poster, upgraded to the particle field when the budget allows. */
export default function AmbientBackground() {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !canAnimate()) return undefined;

    let cancelled = false;
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 1200));
    const cancelIdle = window.cancelIdleCallback || clearTimeout;
    const refreshColors = () => engineRef.current?.setColors(readColors());
    const themeObserver = new MutationObserver(refreshColors);
    const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotionChange = () => {
      if (!motionQuery.matches) return;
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
    <div className="ambient-background" aria-hidden="true">
      <canvas ref={canvasRef} className="ambient-background__canvas" />
    </div>
  );
}
