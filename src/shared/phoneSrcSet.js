// Covers that have a 720px copy for phones, listed by `npm run phone-images`.
import phoneImages from '../data/phoneImages.json';
import { assetPath } from './assetPath.js';

const withCopy = new Set(phoneImages.map(assetPath));

/** `srcSet` and `sizes` for a project cover, or nothing when it has no phone copy. Desktop keeps the original. */
export function phoneSrcSet(src, width) {
  if (!withCopy.has(src)) return {};
  return { srcSet: `${src.replace(/\.webp$/, '-720.webp')} 720w, ${src} ${width}w`, sizes: `(max-width: 767px) 80vw, ${width}px` };
}
