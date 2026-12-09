import './ui.css';

/**
 * v2 button. Renders <a> when `href` is set, otherwise <button>.
 * variant: 'glossy' (primary action) | 'ink' (filled 3D) | 'outline' (outlined 3D)
 * size: 'md' (44px target) | 'sm' (compact, header use)
 */
export default function Button({
  variant = 'outline',
  size = 'md',
  href,
  external = false,
  trailing,
  className = '',
  children,
  type = 'button',
  ...rest
}) {
  const classes = `ui-button ui-button--${variant} ui-button--${size} ${className}`.trim();
  const content = (
    <>
      <span className="ui-button__label">{children}</span>
      {trailing ? <span className="ui-button__trailing" aria-hidden="true">{trailing}</span> : null}
    </>
  );

  if (href) {
    return (
      <a
        className={classes}
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        {...rest}
      >
        {content}
      </a>
    );
  }

  return (
    <button className={classes} type={type} {...rest}>
      {content}
    </button>
  );
}
