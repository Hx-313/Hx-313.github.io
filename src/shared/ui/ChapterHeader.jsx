import './ui.css';

/**
 * Numbered chapter label: "02 — Selected work" followed by a blueprint rule.
 * `perch` is an optional decoration that stands on the rule (a CrewPerch).
 */
export default function ChapterHeader({ index, label, className = '', perch = null }) {
  return (
    <p className={`ui-chapter ${className}`.trim()}>
      <span className="ui-chapter__index">{index}</span>
      <span className="ui-chapter__label">{label}</span>
      <span className="ui-chapter__rule" aria-hidden="true">{perch}</span>
    </p>
  );
}
