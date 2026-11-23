import React, { useState, useEffect, useRef } from 'react';
import { Download, FileImage, Maximize2, QrCode, Barcode } from 'lucide-react';

export default function PreviewPanel({ image, isGenerating, format, type = 'qr', size = 10 }) {
  const handleDownload = () => {
    if (!image) return;
    const link = document.createElement('a');
    link.href = image;
    link.download = `ZipQR-Export.${format}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Check if the current type is a barcode to apply landscape shape
  const isBarcode = type?.toLowerCase().includes('barcode');
  
  // Calculate dynamic width based on scale factor (size 1-40)
  const dynamicWidth = isBarcode ? `${180 + size * 12}px` : `${160 + size * 10}px`;

  return (
    <div className="w-full flex flex-col items-center space-y-4 md:space-y-6">
      <div className="w-full bg-brandLight-card dark:bg-brandDark-card rounded-2xl md:rounded-3xl p-4 md:p-6 border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col items-center justify-center min-h-[300px] md:min-h-[350px] relative transition-all duration-300">
        
        {isGenerating ? (
          <div className="flex flex-col items-center space-y-4 animate-pulse">
            {/* Enhanced Loading Animation */}
            <div className="relative w-16 h-16 md:w-20 md:h-20">
              <div className="absolute inset-0 border-4 border-brandGreen/20 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-transparent border-t-brandGreen border-r-brandGreen/50 rounded-full animate-spin"></div>
              <div className="absolute inset-2 border-2 border-transparent border-b-brandGreen/60 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
              <div className="absolute inset-0 flex items-center justify-center">
                {isBarcode ? <Barcode size={20} className="text-brandGreen animate-pulse" /> : <QrCode size={20} className="text-brandGreen animate-pulse" />}
              </div>
            </div>
            <div className="text-center">
              <p className="text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300">Generating</p>
              <p className="text-[10px] md:text-xs text-slate-400 mt-1">Creating your {isBarcode ? 'barcode' : 'QR code'}...</p>
            </div>
          </div>
        ) : image ? (
          <div className="flex flex-col items-center space-y-4 md:space-y-6 w-full animate-[fadeIn_0.3s_ease-out]">
            
            {/* Live Scale Factor Indicator */}
            <div className="flex items-center space-x-2 bg-slate-100 dark:bg-brandDark-input px-3 md:px-4 py-1.5 md:py-2 rounded-full border border-slate-200 dark:border-slate-800 shadow-sm">
              <Maximize2 size={12} className="text-brandGreen md:w-3.5 md:h-3.5" />
              <span className="text-[10px] md:text-xs font-semibold text-slate-600 dark:text-slate-300">
                Scale: <span className="text-brandGreen font-mono font-bold">{size}</span>
              </span>
            </div>

            {/* Dynamic Shape Container */}
            <div 
              className={`
                flex items-center justify-center rounded-xl md:rounded-2xl shadow-inner transition-all duration-300 ease-out overflow-hidden bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800
                ${isBarcode ? 'aspect-[2.5/1]' : 'aspect-square'}
              `}
              style={{ width: dynamicWidth, maxWidth: '90%' }}
            >
              <img 
                src={image} 
                alt="ZipQR Premium Live Preview" 
                className="w-full h-full object-contain transition-all duration-300" 
              />
            </div>

            <button
              onClick={handleDownload}
              className="w-full max-w-xs bg-brandGreen text-slate-950 font-bold py-3 md:py-4 px-4 md:px-6 rounded-xl md:rounded-2xl flex items-center justify-center space-x-2 hover:bg-brandGreen-hover transition-all duration-300 shadow-lg transform hover:-translate-y-1 active:translate-y-0 cursor-pointer"
            >
              <Download size={16} className="md:w-[18px] md:h-[18px]" />
              <span className="text-xs md:text-sm tracking-wide">Download ({format.toUpperCase()})</span>
            </button>
          </div>
        ) : (
          <div className="text-center space-y-3 md:space-y-4 py-6 md:py-8">
            <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl md:rounded-2xl bg-slate-100 dark:bg-brandDark-bg flex items-center justify-center mx-auto text-slate-400 dark:text-slate-600 border border-slate-200 dark:border-slate-800">
              <FileImage size={32} className="md:w-10 md:h-10" />
            </div>
            <div className="space-y-1">
              <p className="text-sm md:text-base font-semibold text-slate-600 dark:text-slate-300">Your live preview is waiting</p>
              <p className="text-[10px] md:text-xs text-slate-400">Type to generate instantly</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}