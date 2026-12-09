import { useEffect, useRef, useState } from 'react';
import './copy-guard.css';

// Copy and screenshot guard. A browser cannot block an OS screenshot or a determined copy, so this
// only raises the cost:
// - images marked [data-guard-media] get no context menu, no drag and no long-press callout, and a
//   watermark layer covers them (CSS reads the text from data-watermark);
// - copied text is capped and carries the source notice;
// - media blur while the window is out of focus (snipping tools take focus) or after PrintScreen,
//   and PrintScreen overwrites the clipboard with the notice where the browser allows it;
// - print hides the media.
// Keyboard use, links, alt text and screen readers are untouched. All listeners attach after mount (SSR-safe).
const COPY_LIMIT = 240;
const PRINT_SCREEN_HOLD_MS = 1500;

export default function CopyGuard({ notice, className = '', children }) {
  const ref = useRef(null);
  const [shielded, setShielded] = useState(false);

  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    let timer;

    const inMedia = (target) => target instanceof Element && Boolean(target.closest('[data-guard-media]'));
    const onContextMenu = (event) => { if (inMedia(event.target)) event.preventDefault(); };
    const onDragStart = (event) => { if (inMedia(event.target) || event.target instanceof HTMLImageElement) event.preventDefault(); };
    const onCopy = (event) => {
      const text = String(window.getSelection() ?? '').trim();
      if (!text || !event.clipboardData) return;
      event.preventDefault();
      const excerpt = text.length > COPY_LIMIT ? `${text.slice(0, COPY_LIMIT)}…` : text;
      event.clipboardData.setData('text/plain', `${excerpt}\n\n${notice}`);
    };

    const shield = () => { window.clearTimeout(timer); setShielded(true); };
    const release = (delay = 0) => { window.clearTimeout(timer); timer = window.setTimeout(() => setShielded(false), delay); };
    const onKeyUp = (event) => {
      if (event.key !== 'PrintScreen') return;
      shield();
      navigator.clipboard?.writeText(notice).catch(() => {});
      release(PRINT_SCREEN_HOLD_MS);
    };
    const onBlur = () => shield();
    const onFocus = () => release(150);
    const onVisibility = () => (document.hidden ? shield() : release(150));

    root.addEventListener('contextmenu', onContextMenu);
    root.addEventListener('dragstart', onDragStart);
    root.addEventListener('copy', onCopy);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.clearTimeout(timer);
      root.removeEventListener('contextmenu', onContextMenu);
      root.removeEventListener('dragstart', onDragStart);
      root.removeEventListener('copy', onCopy);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [notice]);

  return (
    <div ref={ref} className={`copy-guard${shielded ? ' is-shielded' : ''}${className ? ` ${className}` : ''}`}>
      {children}
    </div>
  );
}
