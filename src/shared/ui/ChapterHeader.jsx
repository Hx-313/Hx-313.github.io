import './ui.css';

/** Numbered chapter label: "02 — Selected work" followed by a blueprint rule. */
export default function ChapterHeader({ index, label, className = '' }) {
  return (
    <p className={`ui-chapter ${className}`.trim()}>
      <span className="ui-chapter__index">{index}</span>
      <span className="ui-chapter__label">{label}</span>
      <span className="ui-chapter__rule" aria-hidden="true" />
    </p>
  );
}
