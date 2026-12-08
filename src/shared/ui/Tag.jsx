import './ui.css';

/** Static label chip. tone: 'neutral' | 'lime' | 'yellow' | 'pink' | 'sky' | 'mint' | 'periwinkle' | 'peach' | 'aqua' | 'coral' */
export default function Tag({ tone = 'neutral', className = '', children }) {
  return <span className={`ui-tag ui-tag--${tone} ${className}`.trim()}>{children}</span>;
}
