import { useEffect, useRef, useState } from 'react';
import './copy-guard.css';

// A picture drawn into a <canvas> instead of placed as an <img>. The page's HTML then carries no
// image address for it, so "Save image as", drag-out, image-grabber extensions that list a page's
// <img> elements and crawlers that read the HTML find nothing to take. Use it inside <CopyGuard>,
// in a [data-guard-media] box (context menu, watermark layer, blur and print rules come from there).
// It is a deterrent, not a lock: the file is still fetched by the browser and shows in its network log.
// The alt text is kept for screen readers as the canvas's accessible name. Loads when near the viewport.
const NEAR_VIEWPORT = '400px';

export default function GuardedImage({ src, width, height, alt, className = '' }) {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    let cancelled = false;

    const load = () => {
      const image = new window.Image();
      image.decoding = 'async';
      image.onload = () => {
        if (cancelled) return;
        canvas.getContext('2d')?.drawImage(image, 0, 0, width, height);
        setReady(true);
      };
      image.src = src;
    };

    if (!('IntersectionObserver' in window)) {
      load();
      return () => { cancelled = true; };
    }

    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      load();
    }, { rootMargin: NEAR_VIEWPORT });
    observer.observe(canvas);

    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [src, width, height]);

  return (
    <canvas
      ref={ref}
      className={`guarded-image${ready ? ' is-ready' : ''}${className ? ` ${className}` : ''}`}
      width={width}
      height={height}
      role="img"
      aria-label={alt}
    />
  );
}
