import { useEffect, useRef, useState } from 'react';
import Aero from './Aero.jsx';
import Dash from './Dash.jsx';
import './crew-perch.css';

const CREW = Object.freeze({ dash: Dash, aero: Aero });

// How far the eyes may travel inside the face screen, in the mascot's own drawing units.
const GAZE_X = 9;
const GAZE_Y = 7;
// Pointer distance, in px, at which the eyes reach that limit.
const GAZE_REACH = 360;

const clamp = (value) => Math.max(-1, Math.min(1, value));

/** Where the eyes sit when the pointer is `dx`,`dy` px away from the face. */
export const gazeOffset = (dx, dy) => ({
  x: Math.round(clamp(dx / GAZE_REACH) * GAZE_X * 10) / 10,
  y: Math.round(clamp(dy / GAZE_REACH) * GAZE_Y * 10) / 10,
});

/**
 * One crew member at a fixed spot in a chapter. It arrives once, when the visitor reaches it, then
 * stays put; on a device with a mouse its eyes follow the pointer while it is on screen.
 * Decoration only: hidden from assistive tech, never clickable, static under reduced motion and in
 * the pre-rendered HTML (the waiting state only applies once hydrated).
 */
export default function CrewPerch({ who, expression, pose, className = '' }) {
  const perchRef = useRef(null);
  const [arrival, setArrival] = useState('static');
  const Mascot = CREW[who];

  useEffect(() => {
    const perch = perchRef.current;
    if (!perch || !('IntersectionObserver' in window)) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const canFollow = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let frame = 0;
    let pointer = null;

    const look = () => {
      frame = 0;
      const box = perch.getBoundingClientRect();
      const { x, y } = gazeOffset(pointer.x - (box.left + box.width / 2), pointer.y - (box.top + box.height * 0.42));
      perch.style.setProperty('--look-x', `${x}px`);
      perch.style.setProperty('--look-y', `${y}px`);
    };
    const onMove = (event) => {
      pointer = { x: event.clientX, y: event.clientY };
      if (!frame) frame = window.requestAnimationFrame(look);
    };
    const stopFollowing = () => {
      window.removeEventListener('pointermove', onMove);
      window.cancelAnimationFrame(frame);
      frame = 0;
    };

    // Already on screen or scrolled past at load (a deep link): be there, don't make an entrance.
    if (perch.getBoundingClientRect().top >= window.innerHeight) setArrival('waiting');

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setArrival((state) => (state === 'waiting' ? 'here' : state));
        if (canFollow) window.addEventListener('pointermove', onMove, { passive: true });
      } else {
        stopFollowing();
      }
    }, { threshold: 0.6 });
    observer.observe(perch);

    return () => {
      observer.disconnect();
      stopFollowing();
    };
  }, []);

  return (
    <span ref={perchRef} className={`crew-perch crew-perch--${who} ${className}`.trim()} data-arrival={arrival} aria-hidden="true">
      <span className="crew-perch__body">
        <Mascot expression={expression} pose={pose} size={160} />
      </span>
    </span>
  );
}
