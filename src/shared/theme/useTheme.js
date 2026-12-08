import { useEffect, useState } from 'react';

const THEME_VALUES = new Set(['system', 'light', 'dark']);

function getInitialTheme() {
  if (typeof window === 'undefined') return 'dark';
  try {
    const storedTheme = window.localStorage.getItem('portfolio-theme');
    return THEME_VALUES.has(storedTheme) ? storedTheme : 'dark';
  } catch {
    return 'dark';
  }
}

export function useTheme() {
  // Start from the server-rendered default so hydration matches, then adopt the stored choice.
  // The inline script in index.html has already applied it to <html>, so nothing flashes.
  const [theme, setTheme] = useState('dark');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setTheme(getInitialTheme());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return undefined;
    const root = document.documentElement;
    root.dataset.theme = theme;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const updateThemeColor = () => {
      const resolvedTheme = theme === 'system' ? (mediaQuery.matches ? 'dark' : 'light') : theme;
      root.style.colorScheme = resolvedTheme;
      const background = getComputedStyle(root).getPropertyValue('--color-background').trim();
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', background);
    };

    updateThemeColor();
    mediaQuery.addEventListener('change', updateThemeColor);
    try {
      window.localStorage.setItem('portfolio-theme', theme);
    } catch {
      // A blocked storage API should not prevent the theme from applying.
    }
    return () => mediaQuery.removeEventListener('change', updateThemeColor);
  }, [theme, hydrated]);

  return { theme, setTheme };
}
