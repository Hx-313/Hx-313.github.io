import { HEADER_TEXT } from '../../core/constants/navigation/headerText.js';

const { aria, options } = HEADER_TEXT.themeToggle;

export default function ThemeToggle({ theme, onChange }) {
  return (
    <div className="theme-toggle" role="group" aria-label={aria}>
      {options.map((option) => (
        <button
          key={option.value}
          className={theme === option.value ? 'is-active' : ''}
          type="button"
          aria-pressed={theme === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
