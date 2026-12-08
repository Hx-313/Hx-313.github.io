import { HEADER_TEXT } from '../../core/constants/navigation/headerText.js';
import Pill from '../ui/Pill.jsx';

const { aria, options } = HEADER_TEXT.themeToggle;

export default function ThemeToggle({ theme, onChange }) {
  return (
    <Pill className="theme-toggle" role="group" aria-label={aria}>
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
    </Pill>
  );
}
