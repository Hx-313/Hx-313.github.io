import { assetPath } from '../assetPath.js';
import { UI_TEXT } from '../../core/constants/ui/uiText.js';

// The ITHX master lockup (brand kit: primary horizontal lockup, original pixels, transparent canvas).
// It always sits on the deep-green brand plate so the cream letters stay legible.
// `decorative` drops the alt text when a parent link already names the destination.
const SOURCES = Object.freeze({
  small: assetPath('/brand/ithx-logo-360.webp'),
  large: assetPath('/brand/ithx-logo-720.webp'),
});

export default function BrandLogo({ size = 'sm', decorative = false, className = '' }) {
  return (
    <span className={`ui-brand ui-brand--${size}${className ? ` ${className}` : ''}`}>
      <img
        className="ui-brand__image"
        src={SOURCES.small}
        srcSet={`${SOURCES.small} 360w, ${SOURCES.large} 720w`}
        sizes={size === 'lg' ? '(min-width: 700px) 320px, 240px' : '120px'}
        width="360"
        height="120"
        alt={decorative ? '' : UI_TEXT.brandLogo.alt}
        loading={size === 'lg' ? 'lazy' : undefined}
        decoding="async"
        draggable="false"
      />
    </span>
  );
}
