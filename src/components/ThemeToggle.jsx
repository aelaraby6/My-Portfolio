import React, { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('portfolio-theme');
      if (stored) return stored;
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'dark'; // Dark mode is default
    }
    return 'dark';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      localStorage.setItem('portfolio-theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('portfolio-theme', 'light');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <button
      onClick={toggleTheme}
      type="button"
      className="relative flex items-center justify-center w-7 h-7 min-[360px]:w-8 min-[360px]:h-8 sm:w-9 sm:h-9 rounded-full text-slate-600 dark:text-[#b2bfd4] hover:text-[#162238] dark:hover:text-[#eaeef3] bg-white/90 dark:bg-[#172035]/90 hover:bg-[#e8eef7] dark:hover:bg-[#203252]/80 border border-slate-200/90 dark:border-[#2e3d59]/85 hover:border-[#cfd9e8] dark:hover:border-[#40567d] transition-all duration-200 focus-visible:ring-2 focus-visible:ring-[#5674a8] focus-visible:outline-none cursor-pointer"
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <div className="relative flex items-center justify-center">
        {theme === 'dark' ? (
          <Sun strokeWidth={1.65} className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-300 rotate-0 hover:rotate-45" />
        ) : (
          <Moon strokeWidth={1.65} className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform duration-300 rotate-0 hover:-rotate-12" />
        )}
      </div>
    </button>
  );
}
