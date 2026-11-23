import React from 'react';
import ThemeChanger from './ThemeChanger';

export default function Navbar() {
  return (
    <header className="border-b border-slate-200/50 dark:border-slate-800/80 bg-white/80 dark:bg-brandDark-card/80 backdrop-blur-md sticky top-0 z-40 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
        
        {/* Brand Logo & Name Area */}
        <div className="flex items-center space-x-3">
          
          {/* 🎯 Transparent Logo - Increased size for better visibility */}
          <div className="w-12 h-12 flex items-center justify-center">
            <img 
              src="./logo.png" 
              alt="ZipQR Logo" 
              className="w-full h-full object-contain"
              onError={(e) => {
                // Safe text fallback if logo.png is not found
                e.target.style.display = 'none';
                e.target.parentNode.innerHTML = '<span class="text-brandGreen text-3xl font-black">ZQ</span>';
              }}
            />
          </div>

          <div>
            <h1 className="text-xl font-extrabold tracking-wider text-slate-800 dark:text-white">
              Zip<span className="text-brandGreen font-black">QR</span>
            </h1>
          </div>
        </div>

        {/* Action controls (Theme Toggle Button) */}
        <div className="flex items-center space-x-3">
          <ThemeChanger />
        </div>

      </div>
    </header>
  );
}