import { useCallback, useEffect, useRef, useState } from 'react';
import { UI_TEXT } from '../../core/constants/ui/uiText.js';
import './ui.css';

/** Copies an address to the clipboard; falls back to the mailto link. */
export default function CopyEmail({ address, mailto, variant = 'outline', className = '' }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef();

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = mailto;
    }
  }, [address, mailto]);

  return (
    <>
      <button
        type="button"
        className={`ui-button ui-button--${variant} ui-button--sm ui-copy-email ${className}`.trim()}
        onClick={handleCopy}
        aria-label={UI_TEXT.copyEmail.copyAria}
        data-copied={copied || undefined}
      >
        <span className="ui-button__label">
          {copied ? UI_TEXT.copyEmail.copied : UI_TEXT.copyEmail.copy}
        </span>
      </button>
      <span className="ui-visually-hidden" role="status">
        {copied ? UI_TEXT.copyEmail.copiedAria : ''}
      </span>
    </>
  );
}
