import { useEffect, useState } from 'react';

export function useTheme() {
  // A fresh app load always starts in light mode, regardless of browser settings
  // or a theme saved for a different origin (for example localhost vs LAN IP).
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
  };

  return { isDark, toggleTheme };
}
