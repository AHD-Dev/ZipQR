import React, { useEffect, useState } from 'react';

export default function Preloader({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [shouldRender, setShouldRender] = useState(true);

  useEffect(() => {
    // Set body background to white to prevent black flash
    document.body.style.backgroundColor = 'white';
    
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        const increment = Math.floor(Math.random() * 8) + 4;
        return Math.min(prev + increment, 100);
      });
    }, 80);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (progress === 100) {
      const delay = setTimeout(() => {
        setIsLoaded(true);
        const unmountDelay = setTimeout(() => {
          onComplete();
          setShouldRender(false);
          // Reset body background
          document.body.style.backgroundColor = '';
        }, 750);
        return () => clearTimeout(unmountDelay);
      }, 300);
      return () => clearTimeout(delay);
    }
  }, [progress, onComplete]);

  if (!shouldRender) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden select-none pointer-events-none bg-white">
      
      {/* 🎬 Left Panel - Pure white for light theme */}
      <div 
        className={`absolute top-0 bottom-0 left-0 w-[51%] bg-white transition-transform duration-750 ease-in-out ${isLoaded ? '-translate-x-full' : 'translate-x-0'}`} 
      />

      {/* 🎬 Right Panel - Pure white for light theme */}
      <div 
        className={`absolute top-0 bottom-0 right-0 w-[51%] bg-white transition-transform duration-750 ease-in-out ${isLoaded ? 'translate-x-full' : 'translate-x-0'}`} 
      />

      {/* ⚡ Center Content */}
      <div className={`absolute inset-0 flex flex-col items-center justify-center transition-all duration-300 ${isLoaded ? 'opacity-0 scale-95' : 'opacity-100 scale-100'}`}>
        
        {/* Animation - Concentric Pulsing Rings */}
        <div className="relative w-36 h-36 sm:w-40 sm:h-40 md:w-44 md:h-44 flex items-center justify-center mb-6 md:mb-8">
          
          {/* Outermost ring */}
          <div className="absolute inset-0 rounded-full border-2 border-brandGreen/10 animate-[spin_8s_linear_infinite]" />
          
          {/* Second ring */}
          <div className="absolute inset-3 rounded-full border-2 border-transparent border-t-brandGreen/40 border-r-brandGreen/20 animate-[spin_3s_linear_infinite_reverse]" />
          
          {/* Third ring */}
          <div className="absolute inset-6 rounded-full border border-dashed border-brandGreen/30 animate-pulse" />
          
          {/* Inner glow */}
          <div className="absolute inset-8 rounded-full bg-brandGreen/5 blur-2xl animate-pulse" />
          
          {/* Rotating arc segments */}
          <div className="absolute inset-0 animate-[spin_2s_linear_infinite]">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1 h-3 bg-brandGreen/60 rounded-full" />
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-3 bg-brandGreen/60 rounded-full" />
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-3 h-1 bg-brandGreen/60 rounded-full" />
            <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-1 bg-brandGreen/60 rounded-full" />
          </div>
          
          {/* Logo - INCREASED SIZE */}
          <div className="relative w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-3.5 md:p-4 flex items-center justify-center border border-slate-200 shadow-2xl animate-float">
            <img 
              src="./logo.png" 
              alt="ZipQR Studio" 
              className="w-full h-full object-contain" 
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.parentNode.innerHTML = '<span class="text-brandGreen text-3xl sm:text-4xl font-black">ZQ</span>';
              }}
            />
          </div>
        </div>

        {/* Brand Information */}
        <div className="text-center space-y-1.5 sm:space-y-2">
          <h2 className="text-xl sm:text-2xl font-bold tracking-wider text-slate-800">
            ZIP<span className="text-brandGreen">QR</span>
          </h2>
          <p className="text-[9px] sm:text-[10px] text-slate-500 tracking-widest font-semibold">
            QR & Barcode Studio
          </p>
        </div>

        {/* Progress Section */}
        <div className="mt-8 sm:mt-10 w-56 sm:w-64 md:w-72 space-y-2.5 sm:space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[10px] sm:text-xs text-slate-500 font-semibold tracking-wider">Loading</span>
            <span className="font-mono text-xs sm:text-sm font-bold text-brandGreen tracking-wider">
              {progress}%
            </span>
          </div>
          
          {/* Progress Bar */}
          <div className="relative w-full h-1 bg-slate-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-brandGreen via-brandGreen to-brandGreen/80 rounded-full transition-all duration-100 ease-out relative"
              style={{ width: `${progress}%` }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-[shimmer_1.5s_infinite]" />
            </div>
            <div 
              className="absolute top-0 h-full bg-brandGreen/50 blur-md rounded-full transition-all duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>
          
          {/* Loading status */}
          <div className="flex items-center justify-center space-x-2">
            <div className="flex space-x-1">
              <div className="w-1 h-1 bg-brandGreen rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
              <div className="w-1 h-1 bg-brandGreen rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
              <div className="w-1 h-1 bg-brandGreen rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
            </div>
            <span className="text-[9px] sm:text-[10px] text-slate-500 font-semibold tracking-wider">
              Initializing Engine
            </span>
          </div>
        </div>

        <style>{`
          @keyframes shimmer {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(100%); }
          }
        `}</style>

      </div>
    </div>
  );
}