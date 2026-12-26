import React, {useState, useEffect} from 'react';
import {Moon, Sun} from 'lucide-react';

export default function Theme() {
  const [dark, setDark] = useState(() => localStorage.getItem('theme') === 'dark');
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem('theme', document.documentElement.dataset.theme);
  }, [dark]);
  return <button className="p-2 rounded-lg hover:bg-primary" aria-label="Switch color theme" onClick={() => setDark(!dark)}>
    {dark ? <Sun size={19}/> : <Moon size={19}/>}
  </button>;
}
