import { useCallback, useEffect, useRef, useState } from 'react';
import './ui.css';

/**
 * Copies `text` to the clipboard and confirms inline for a moment.
 * labels: { copy, copied, copyAria, copiedAria } from a constants file.
 * fallbackHref: where to send the user when the clipboard is unavailable (optional).
 */
export default function CopyButton({ text, labels, fallbackHref, variant = 'outline', size = 'sm', className = '' }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef();

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2400);
    } catch {
      if (fallbackHref) window.location.href = fallbackHref;
    }
  }, [text, fallbackHref]);

  return (
    <>
      <button
        type="button"
        className={`ui-button ui-button--${variant} ui-button--${size} ui-copy ${className}`.trim()}
        onClick={handleCopy}
        aria-label={labels.copyAria}
        data-copied={copied || undefined}
      >
        <span className="ui-button__label">{copied ? labels.copied : labels.copy}</span>
      </button>
      <span className="ui-visually-hidden" role="status">
        {copied ? labels.copiedAria : ''}
      </span>
    </>
  );
}
