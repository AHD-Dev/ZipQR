// App.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import Navbar from './components/Navbar';
import Preloader from './components/Preloader';
import QRGenerator from './components/QRGenerator';
import BarcodeGenerator from './components/BarcodeGenerator';
import PreviewPanel from './components/PreviewPanel';
import WelcomeModal from './components/WelcomeModal';
import { QrCode, Barcode } from 'lucide-react';

const DEBOUNCE_MS = 300;

export default function App() {
  // App Flow States: Welcome -> Preloader -> Main App
  const [showWelcome, setShowWelcome] = useState(false);
  const [showPreloader, setShowPreloader] = useState(false);
  const [appReady, setAppReady] = useState(false);

  const [activeTab, setActiveTab] = useState('qr');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedImg, setGeneratedImg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [logoFile, setLogoFile] = useState(null);
  const [qrConfig, setQrConfig] = useState(null);
  const [barcodeConfig, setBarcodeConfig] = useState(null);

  const qrAbortRef = useRef(null);
  const barcodeAbortRef = useRef(null);

  // Initial Flow Check - Decide what to show first
  useEffect(() => {
    const hasVisited = localStorage.getItem('zipqr_welcome_visited_2026');
    if (!hasVisited) {
      setShowWelcome(true);
    } else {
      setShowPreloader(true);
    }
  }, []);

  const handleWelcomeComplete = () => {
    localStorage.setItem('zipqr_welcome_visited_2026', 'true');
    setShowWelcome(false);
    setTimeout(() => setShowPreloader(true), 300);
  };

  const handlePreloaderComplete = () => {
    setShowPreloader(false);
    setAppReady(true);
  };

  // QR Generation (debounced by the effect below)
  const fetchQR = useCallback(async (config) => {
    if (!config || !config.data || config.data.trim() === '') {
      setGeneratedImg('');
      setErrorMsg('');
      setIsGenerating(false);
      return;
    }
    if (qrAbortRef.current) qrAbortRef.current.abort();
    qrAbortRef.current = new AbortController();
    setIsGenerating(true);
    try {
      const formData = new FormData();
      formData.append('data', config.data);
      formData.append('size', config.size);
      formData.append('fill_color', config.fill_color);
      formData.append('back_color', config.back_color);
      formData.append('gradient_type', config.gradient_type);
      formData.append('gradient_color', config.gradient_color);
      formData.append('style', config.style);
      formData.append('error_correction', config.error_correction);
      formData.append('format', config.format);
      if (logoFile) formData.append('logo', logoFile);

      const res = await fetch('http://127.0.0.1:8000/api/generate-qr', {
        method: 'POST',
        body: formData,
        signal: qrAbortRef.current.signal
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data && data.status === 'success') {
        setGeneratedImg(data.image);
        setErrorMsg('');
      } else {
        setGeneratedImg('');
        setErrorMsg(data?.detail || 'QR generation failed');
      }
    } catch (e) {
      if (e.name === 'AbortError') return;
      console.error(e);
      setErrorMsg('Cannot reach the local generation engine');
    } finally {
      setIsGenerating(false);
    }
  }, [logoFile]);

  // Barcode Generation (debounced by the effect below)
  const fetchBarcode = useCallback(async (config) => {
    if (!config || !config.data || config.data.trim() === '') {
      setGeneratedImg('');
      setErrorMsg('');
      setIsGenerating(false);
      return;
    }
    if (barcodeAbortRef.current) barcodeAbortRef.current.abort();
    barcodeAbortRef.current = new AbortController();
    setIsGenerating(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/generate-barcode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
        signal: barcodeAbortRef.current.signal
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data && data.status === 'success') {
        setGeneratedImg(data.image);
        setErrorMsg('');
      } else {
        setGeneratedImg('');
        setErrorMsg(data?.detail || 'Barcode generation failed');
      }
    } catch (e) {
      if (e.name === 'AbortError') return;
      console.error(e);
      setErrorMsg('Cannot reach the local generation engine');
    } finally {
      setIsGenerating(false);
    }
  }, []);

  // Debounced QR updates
  useEffect(() => {
    if (activeTab !== 'qr' || !qrConfig) return;
    const t = setTimeout(() => fetchQR(qrConfig), DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [qrConfig, logoFile, activeTab, fetchQR]);

  // Debounced Barcode updates
  useEffect(() => {
    if (activeTab !== 'barcode' || !barcodeConfig) return;
    const t = setTimeout(() => fetchBarcode(barcodeConfig), DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [barcodeConfig, activeTab, fetchBarcode]);

  // Clear image and errors when switching tabs
  useEffect(() => {
    setGeneratedImg('');
    setErrorMsg('');
    setIsGenerating(false);
  }, [activeTab]);

  // STAGE 1: Welcome Modal (first-time users only)
  if (showWelcome) {
    return <WelcomeModal onComplete={handleWelcomeComplete} />;
  }

  // STAGE 2: Preloader
  if (showPreloader) {
    return <Preloader onComplete={handlePreloaderComplete} />;
  }

  // STAGE 3: Main App
  if (!appReady) return null;

  return (
    <div className="min-h-screen flex flex-col justify-between bg-brandLight-bg dark:bg-brandDark-bg text-slate-800 dark:text-slate-100 transition-colors duration-300">
      <div className="flex-grow">
        <Navbar />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-[fadeIn_0.5s_ease-out]">
          {/* Navigation Tabs Header */}
          <div className="flex justify-center mb-8">
            <div className="bg-brandLight-card dark:bg-brandDark-card p-1.5 rounded-2xl flex space-x-2 border border-slate-200 dark:border-slate-800/80 shadow-xl w-full max-w-md transition-all">
              <button
                onClick={() => {
                  setActiveTab('qr');
                  setGeneratedImg('');
                  setErrorMsg('');
                  setLogoFile(null);
                  if (barcodeAbortRef.current) barcodeAbortRef.current.abort();
                }}
                className={`flex-1 flex items-center justify-center space-x-2 py-3 rounded-xl font-bold text-xs cursor-pointer tracking-wider transition-all duration-300 ${activeTab === 'qr' ? 'bg-brandGreen text-slate-950 shadow-lg scale-[1.02]' : 'hover:bg-slate-100 dark:hover:bg-brandDark-input text-slate-400'}`}
              >
                <QrCode size={16} />
                <span>QR Code</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab('barcode');
                  setGeneratedImg('');
                  setErrorMsg('');
                  if (qrAbortRef.current) qrAbortRef.current.abort();
                }}
                className={`flex-1 flex items-center justify-center space-x-2 py-3 rounded-xl font-bold text-xs cursor-pointer tracking-wider transition-all duration-300 ${activeTab === 'barcode' ? 'bg-brandGreen text-slate-950 shadow-lg scale-[1.02]' : 'hover:bg-slate-100 dark:hover:bg-brandDark-input text-slate-400'}`}
              >
                <Barcode size={16} />
                <span>Barcode</span>
              </button>
            </div>
          </div>

          {/* Workspace Layout Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 bg-brandLight-card dark:bg-brandDark-card rounded-3xl p-6 border border-slate-200 dark:border-slate-800/80 shadow-2xl transition-all">
              {activeTab === 'qr' ? (
                <QRGenerator onConfigChange={setQrConfig} logoFile={logoFile} setLogoFile={setLogoFile} />
              ) : (
                <BarcodeGenerator onConfigChange={setBarcodeConfig} />
              )}
            </div>
            <div className="lg:col-span-5 flex flex-col items-center">
              <PreviewPanel
                image={generatedImg}
                isGenerating={isGenerating}
                error={errorMsg}
                format={activeTab === 'qr' ? (qrConfig?.format || 'png') : 'png'}
                type={activeTab}
                size={activeTab === 'qr' ? (qrConfig?.size || 10) : 10}
              />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}