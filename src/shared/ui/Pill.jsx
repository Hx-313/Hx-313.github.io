import './ui.css';

/** Outlined 3D container for grouped controls (theme switch, segmented links). */
export default function Pill({ as: Tag = 'div', className = '', children, ...rest }) {
  return (
    <Tag className={`ui-pill ${className}`.trim()} {...rest}>
      {children}
    </Tag>
  );
}
