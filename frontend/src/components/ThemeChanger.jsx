import React, { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';

export default function ThemeChanger() {
  // Initialize state by checking localStorage only
  // Default to false (Light Mode) if nothing is saved
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme');
      return savedTheme === 'dark'; // Returns true only if 'dark' is explicitly saved
    }
    return false; // Default: Light Mode
  });

  useEffect(() => {
    const root = window.document.documentElement;
    
    // Update HTML class and save preference to localStorage when theme changes
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  return (
    <button
      onClick={() => setDarkMode(!darkMode)}
      className="p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 cursor-pointer bg-brandLight-card dark:bg-brandDark-card text-slate-800 dark:text-slate-200 hover:border-brandGreen transition-all duration-200"
      title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
    >
      {darkMode ? <Sun size={20} className="text-brandGreen" /> : <Moon size={20} />}
    </button>
  );
}