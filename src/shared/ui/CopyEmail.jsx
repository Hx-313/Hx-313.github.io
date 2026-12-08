import { UI_TEXT } from '../../core/constants/ui/uiText.js';
import CopyButton from './CopyButton.jsx';

/** Copies an address to the clipboard; falls back to the mailto link. */
export default function CopyEmail({ address, mailto, variant = 'outline', className = '' }) {
  return (
    <CopyButton
      text={address}
      fallbackHref={mailto}
      variant={variant}
      className={`ui-copy-email ${className}`.trim()}
      labels={{
        copy: UI_TEXT.copyEmail.copy,
        copied: UI_TEXT.copyEmail.copied,
        copyAria: UI_TEXT.copyEmail.copyAria,
        copiedAria: UI_TEXT.copyEmail.copiedAria,
      }}
    />
  );
}
