import { create } from 'zustand';

interface ThemeState {
  isDark: boolean;
  theme: 'light' | 'dark' | 'system';
  toggle: () => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
}

export const useThemeStore = create<ThemeState>((set) => {
  const stored = localStorage.getItem('theme') as 'light' | 'dark' | 'system' | null;
  const initialTheme = stored || 'system';
  
  const getSystemTheme = () => window.matchMedia('(prefers-color-scheme: dark)').matches;
  
  const isDark = initialTheme === 'system' ? getSystemTheme() : initialTheme === 'dark';

  if (isDark) {
    document.documentElement.classList.add('dark');
  }

  return {
    isDark,
    theme: initialTheme,
    toggle: () => {
      set((state) => {
        const newDark = !state.isDark;
        if (newDark) {
          document.documentElement.classList.add('dark');
          localStorage.setItem('theme', 'dark');
        } else {
          document.documentElement.classList.remove('dark');
          localStorage.setItem('theme', 'light');
        }
        return { isDark: newDark, theme: newDark ? 'dark' : 'light' };
      });
    },
    setTheme: (newTheme: 'light' | 'dark' | 'system') => {
      set((state) => {
        const dark = newTheme === 'system' ? getSystemTheme() : newTheme === 'dark';
        if (dark) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
        localStorage.setItem('theme', newTheme);
        return { isDark: dark, theme: newTheme };
      });
    }
  };
});
