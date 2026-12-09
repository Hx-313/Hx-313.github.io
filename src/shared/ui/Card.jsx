import './ui.css';

/**
 * M3-style card: one unit of content with a destination.
 * variant: 'filled' (pastel, needs `tone`) | 'outlined' (surface + hairline).
 * tone: 'lime' | 'yellow' | 'pink' | 'sky' | 'mint' | 'periwinkle' | 'peach' | 'aqua' | 'coral' (filled only).
 * interactive: the card lifts on hover/press; put a `.ui-card__link` inside the title so the
 * whole card becomes the target and the title stays the accessible name.
 */
export default function Card({
  as: Tag = 'article',
  variant = 'outlined',
  tone,
  interactive = false,
  className = '',
  children,
  ...rest
}) {
  const classes = [
    'ui-card',
    `ui-card--${variant}`,
    tone ? `ui-card--${tone}` : '',
    interactive ? 'ui-card--interactive' : '',
    className,
  ].filter(Boolean).join(' ');

  return (
    <Tag className={classes} {...rest}>
      {children}
    </Tag>
  );
}
