// WelcomeModal.jsx - Updated to accept onComplete prop
import React from 'react';
import { Sparkles, ShieldCheck, Zap, Download } from 'lucide-react';

export default function WelcomeModal({ onComplete }) {

  const handleGetStarted = () => {
    // Call parent callback to trigger preloader
    if (onComplete) onComplete();
  };

  return (
    /* 🎬 Fullscreen Light Glassmorphism Backdrop Blur Overlay */
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-white/95 dark:bg-brandDark-bg/95 backdrop-blur-2xl animate-[fadeIn_0.3s_ease-out]">
      
      {/* 🔮 Center Premium Welcome Card Container */}
      <div className="relative bg-white dark:bg-brandDark-card border border-slate-200 dark:border-slate-800/80 rounded-2xl sm:rounded-[2rem] md:rounded-[2.5rem] w-full max-w-lg p-5 sm:p-6 md:p-8 shadow-2xl flex flex-col items-center text-center transition-all duration-300 transform scale-100 animate-[fadeIn_0.4s_ease-out] hover:border-brandGreen/25 max-h-[95vh] overflow-y-auto">
        
        {/* Soft background ambient neon glow circles */}
        <div className="absolute top-0 right-0 w-24 h-24 sm:w-32 sm:h-32 bg-brandGreen/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-24 h-24 sm:w-32 sm:h-32 bg-brandGreen/5 rounded-full blur-2xl pointer-events-none" />

        {/* Floating brand logo ring wrapper */}
        <div className="relative w-32 h-32 sm:w-36 sm:h-36 md:w-40 md:h-40 flex items-center justify-center mb-5 sm:mb-6">
          <div className="absolute inset-0 rounded-3xl border border-brandGreen/25 animate-[spin_10s_linear_infinite]" />
          <div className="absolute inset-2 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 animate-[spin_15s_linear_infinite_reverse]" />
          <div className="absolute w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-brandGreen/10 blur-xl animate-pulse" />
          
          {/* Centered logo.png */}
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 bg-slate-50 dark:bg-[#121417]/90 rounded-2xl sm:rounded-3xl p-3 sm:p-3.5 md:p-4 flex items-center justify-center border border-slate-200 dark:border-slate-800 shadow-xl animate-float">
            <img 
              src="./logo.png" 
              alt="ZipQR Logo" 
              className="w-full h-full object-contain" 
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.parentNode.innerHTML = '<span class="text-brandGreen text-3xl sm:text-4xl font-black">ZQ</span>';
              }}
            />
          </div>
        </div>

        {/* Main Welcome Slogan Headers */}
        <div className="space-y-1.5 sm:space-y-2 select-none">
          <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-800 dark:text-white tracking-wide">
            Welcome to Zip<span className="text-brandGreen">QR</span> Studio
          </h2>
          <p className="text-[8px] sm:text-[9px] font-bold text-slate-400 dark:text-slate-500 tracking-widest">
            Your Premium Offline Generation Engine
          </p>
        </div>

        {/* Minimalist Divider */}
        <div className="w-16 sm:w-20 h-0.5 bg-brandGreen/20 dark:bg-brandGreen/10 rounded-full my-4 sm:my-5" />

        {/* Core Features list */}
        <div className="w-full space-y-3 sm:space-y-4 text-left mb-6 sm:mb-8 max-w-sm sm:max-w-md">
          
          <div className="flex items-start space-x-3 sm:space-x-3.5 group">
            <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-brandGreen/10 border border-brandGreen/20 text-brandGreen mt-0.5 shrink-0 transition-all group-hover:scale-105">
              <Zap size={12} className="sm:w-3.5 sm:h-3.5" />
            </div>
            <div>
              <h4 className="text-[9px] sm:text-[10px] font-bold text-slate-700 dark:text-slate-200 tracking-wider">Premium Customizations</h4>
              <p className="text-[10px] sm:text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 leading-relaxed">
                Embed custom logos, apply gradient colors, and select unique dot patterns in real-time.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3 sm:space-x-3.5 group">
            <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-brandGreen/10 border border-brandGreen/20 text-brandGreen mt-0.5 shrink-0 transition-all group-hover:scale-105">
              <ShieldCheck size={12} className="sm:w-3.5 sm:h-3.5" />
            </div>
            <div>
              <h4 className="text-[9px] sm:text-[10px] font-bold text-slate-700 dark:text-slate-200 tracking-wider">Dynamic Formats</h4>
              <p className="text-[10px] sm:text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 leading-relaxed">
                Encode WiFi, vCard, and social links. Generate Code-128, EAN, or UPC standard barcodes.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3 sm:space-x-3.5 group">
            <div className="p-1.5 sm:p-2 rounded-lg sm:rounded-xl bg-brandGreen/10 border border-brandGreen/20 text-brandGreen mt-0.5 shrink-0 transition-all group-hover:scale-105">
              <Download size={12} className="sm:w-3.5 sm:h-3.5" />
            </div>
            <div>
              <h4 className="text-[9px] sm:text-[10px] font-bold text-slate-700 dark:text-slate-200 tracking-wider">High-Res Vector Exports</h4>
              <p className="text-[10px] sm:text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 leading-relaxed">
                Download and print your creations directly in PNG, scale-free SVG, or document PDF formats.
              </p>
            </div>
          </div>

        </div>

        {/* Glowing Launch Action Button */}
        <button
          onClick={handleGetStarted}
          className="w-full bg-brandGreen text-slate-950 font-bold py-3.5 sm:py-4 px-5 sm:px-6 rounded-xl sm:rounded-2xl flex items-center justify-center space-x-2 sm:space-x-2.5 hover:bg-brandGreen-hover transition-all duration-300 shadow-[0_4px_25px_rgba(153,255,0,0.45)] hover:shadow-[0_8px_35px_rgba(153,255,0,0.65)] transform hover:-translate-y-1 active:translate-y-0 cursor-pointer select-none"
        >
          <Sparkles size={14} className="sm:w-[15px] sm:h-[15px]" />
          <span className="text-[11px] sm:text-xs tracking-wider font-bold">Launch Studio & Begin</span>
        </button>

      </div>
    </div>
  );
}