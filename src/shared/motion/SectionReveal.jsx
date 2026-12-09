import { useEffect, useRef, useState } from 'react';
import './section-motion.css';

/**
 * Reveals its children once, the first time they enter the viewport:
 * opacity + translate, 600ms expo-out. Static under reduced motion and
 * in the pre-rendered HTML (the hidden state only applies once hydrated).
 */
export default function SectionReveal({ className = '', id, children, ...rest }) {
  const sectionRef = useRef(null);
  const [state, setState] = useState('static');

  useEffect(() => {
    const element = sectionRef.current;
    if (!element) return undefined;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) return undefined;

    // Already on screen at load (hero handles its own entry): skip the reveal.
    if (element.getBoundingClientRect().top < window.innerHeight) return undefined;

    setState('hidden');
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setState('visible');
        observer.disconnect();
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.04 }
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={sectionRef}
      id={id}
      className={`section-reveal ${className}`.trim()}
      data-reveal={state}
      {...rest}
    >
      {children}
    </div>
  );
}
