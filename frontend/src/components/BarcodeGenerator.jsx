import React, { useState, useEffect } from 'react';
import { Barcode, Type, Ruler, ToggleLeft, ToggleRight } from 'lucide-react';

export default function BarcodeGenerator({ onConfigChange }) {
  const [data, setData] = useState('');
  const [type, setType] = useState('code128');
  const [width, setWidth] = useState(0.2);
  const [height, setHeight] = useState(15.0);
  const [fg, setFg] = useState('#000000');
  const [bg, setBg] = useState('#FFFFFF');
  const [textToggle, setTextToggle] = useState(true);

  useEffect(() => {
    if (onConfigChange) {
      onConfigChange({
        data,
        barcode_type: type,
        width: Number(width),
        height: Number(height),
        foreground: fg,
        background: bg,
        text_toggle: textToggle
      });
    }
  }, [data, type, width, height, fg, bg, textToggle, onConfigChange]);

  return (
    <div className="space-y-6 md:space-y-8 animate-[fadeIn_0.5s_ease-out]">
      
      {/* Content Input Card */}
      <div className="bg-white dark:bg-brandDark-card/50 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm backdrop-blur-sm space-y-3 md:space-y-4">
        <h4 className="text-sm md:text-base font-bold text-slate-600 dark:text-slate-300 flex items-center space-x-2">
          <Barcode size={18} className="text-brandGreen" />
          <span>Barcode Content</span>
        </h4>
        <div className="space-y-2">
          <label className="block text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300">Target Data / Number</label>
          <input
            type="text"
            value={data}
            onChange={(e) => setData(e.target.value)}
            className="w-full px-4 py-3 md:py-3.5 rounded-xl bg-slate-50 dark:bg-brandDark-input border border-slate-200 dark:border-slate-800 outline-none focus:border-brandGreen focus:ring-2 focus:ring-brandGreen/10 text-sm font-medium text-slate-800 dark:text-slate-200 transition-all placeholder:text-slate-400"
            placeholder="E.g. 123456789012"
          />
        </div>
      </div>

      {/* Configuration Card */}
      <div className="bg-white dark:bg-brandDark-card/50 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm backdrop-blur-sm space-y-4 md:space-y-6">
        <h4 className="text-sm md:text-base font-bold text-slate-600 dark:text-slate-300 flex items-center space-x-2">
          <Type size={18} className="text-brandGreen" />
          <span>Structure & Details</span>
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          <div className="space-y-2">
            <label className="block text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300">Barcode Standard</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full bg-slate-50 dark:bg-brandDark-input border border-slate-200 dark:border-slate-800 text-sm font-semibold outline-none cursor-pointer text-slate-700 dark:text-slate-200 p-3 rounded-xl focus:border-brandGreen transition-colors"
            >
              <option value="code128">Code 128 (Alpha-Numeric)</option>
              <option value="ean13">EAN-13 (Standard Retail)</option>
              <option value="upc">UPC (A-type)</option>
              <option value="itf">ITF (Numeric)</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="block text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300">Show Text Label</label>
            <button
              onClick={() => setTextToggle(!textToggle)}
              className={`w-full cursor-pointer flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all border ${
                textToggle 
                  ? 'bg-brandGreen/10 border-brandGreen/50 text-brandGreen' 
                  : 'bg-slate-50 dark:bg-brandDark-input border-slate-200 dark:border-slate-800 text-slate-400'
              }`}
            >
              <span>{textToggle ? 'Enabled' : 'Disabled'}</span>
              {textToggle ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Dimensions Card */}
      <div className="bg-white dark:bg-brandDark-card/50 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm backdrop-blur-sm space-y-4 md:space-y-6">
        <h4 className="text-sm md:text-base font-bold text-slate-600 dark:text-slate-300 flex items-center space-x-2">
          <Ruler size={18} className="text-brandGreen" />
          <span>Dimensions & Scale</span>
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
          <div className="space-y-2 md:space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300">
                Bar Width
              </label>
              <span className="text-xs font-bold text-brandGreen bg-brandGreen/10 px-2 py-1 rounded-lg">
                {width}
              </span>
            </div>
            <div className="pt-2">
              <input
                type="range"
                min="0.1"
                max="1.0"
                step="0.05"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full appearance-none cursor-pointer accent-brandGreen focus:outline-none"
              />
              <div className="flex justify-between mt-2 text-xs font-semibold text-slate-400">
                <span>Thin</span>
                <span>Thick</span>
              </div>
            </div>
          </div>

          <div className="space-y-2 md:space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300">
                Bar Height
              </label>
              <span className="text-xs font-bold text-brandGreen bg-brandGreen/10 px-2 py-1 rounded-lg">
                {height}
              </span>
            </div>
            <div className="pt-2">
              <input
                type="range"
                min="5"
                max="30"
                step="1"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full appearance-none cursor-pointer accent-brandGreen focus:outline-none"
              />
              <div className="flex justify-between mt-2 text-xs font-semibold text-slate-400">
                <span>Short</span>
                <span>Tall</span>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}