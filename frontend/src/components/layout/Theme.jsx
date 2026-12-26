import React, { useState, useEffect } from 'react';
import { Moon, Sun } from 'lucide-react';

export default function Theme() {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('theme', document.documentElement.dataset.theme);
  }, [dark]);

  return (
    <button
      type="button"
      className="p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-muted"
      aria-label="Switch color theme"
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={() => setDark((prev) => !prev)}
    >
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
