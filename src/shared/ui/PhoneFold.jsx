import { useRef, useState } from 'react';
import { UI_TEXT } from '../../core/constants/ui/uiText.js';
import './phone-fold.css';

/**
 * Shortens a long section on phones: the first part shows, a button opens the rest.
 * Spread `fold` on the container and `button` on <PhoneFoldButton>. With `show`, the container's
 * children after that number fold away; without it the section's own CSS decides what folds.
 * Everything stays in the HTML, and from 768px up (or without scripts) nothing is folded.
 */
export function usePhoneFold(id, show) {
  const [open, setOpen] = useState(false);
  return {
    fold: { id, 'data-fold': show, 'data-open': open },
    button: { controls: id, open, onToggle: () => setOpen((current) => !current) },
  };
}

export function PhoneFoldButton({ controls, open, onToggle, more }) {
  const ref = useRef(null);

  const toggle = () => {
    onToggle();
    // Closing removes a lot of height above the button; bring it back under the visitor's thumb.
    if (open) window.requestAnimationFrame(() => ref.current?.scrollIntoView({ block: 'center' }));
  };

  return (
    <button ref={ref} type="button" className="phone-fold__button" aria-expanded={open} aria-controls={controls} onClick={toggle}>
      {open ? UI_TEXT.phoneFold.less : more} <span aria-hidden="true">{open ? '↑' : '↓'}</span>
    </button>
  );
}
