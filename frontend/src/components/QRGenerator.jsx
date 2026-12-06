import React, { useState, useEffect, useRef } from 'react';
import {
  Link as LinkIcon, Wifi, FileText, MapPin, Mail, Contact, Share2,
  UploadCloud, Trash2, LayoutGrid, Award, HardDriveDownload,
  ChevronLeft, ChevronRight, Eye, EyeOff, Sparkles
} from 'lucide-react';

// Escape special characters per the WIFI QR (MECARD-style) spec
const escapeWifi = (value) => value.replace(/([\\;,:"])/g, '\\$1');

// Escape special characters per the vCard 3.0 spec
const escapeVCard = (value) =>
  value.replace(/([,;\\])/g, '\\$1').replace(/\r?\n/g, '\\n');

// Build a clean social profile URL per platform
const buildSocialUrl = (platform, raw) => {
  const handle = raw.trim().replace(/^@+/, '');
  switch (platform) {
    case 'whatsapp':  return `https://wa.me/${handle.replace(/\D/g, '')}`;
    case 'instagram': return `https://instagram.com/${handle}`;
    case 'youtube':   return `https://youtube.com/@${handle}`;
    case 'facebook':  return `https://facebook.com/${handle}`;
    case 'twitter':   return `https://x.com/${handle}`;
    case 'telegram':  return `https://t.me/${handle}`;
    case 'tiktok':    return `https://tiktok.com/@${handle}`;
    default:          return '';
  }
};

export default function QRGenerator({ onConfigChange, logoFile, setLogoFile }) {
  const [type, setType] = useState('url');
  const [showWifiPass, setShowWifiPass] = useState(false);
  const scrollContainerRef = useRef(null);
  const [showLeftBtn, setShowLeftBtn] = useState(false);
  const [showRightBtn, setShowRightBtn] = useState(false);

  // Managed object URL for the logo preview (no memory leaks)
  const [logoPreviewUrl, setLogoPreviewUrl] = useState('');
  useEffect(() => {
    if (!logoFile) {
      setLogoPreviewUrl('');
      return;
    }
    const url = URL.createObjectURL(logoFile);
    setLogoPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [logoFile]);

  const checkScroll = () => {
    const container = scrollContainerRef.current;
    if (container) {
      const isScrollable = container.scrollWidth > container.clientWidth;
      setShowLeftBtn(isScrollable && container.scrollLeft > 10);
      setShowRightBtn(isScrollable && container.scrollLeft < container.scrollWidth - container.clientWidth - 10);
    }
  };

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (container) {
      checkScroll();
      container.addEventListener('scroll', checkScroll);
      window.addEventListener('resize', checkScroll);
      return () => {
        container.removeEventListener('scroll', checkScroll);
        window.removeEventListener('resize', checkScroll);
      };
    }
  }, []);

  const scroll = (direction) => {
    const container = scrollContainerRef.current;
    if (container) {
      container.scrollBy({ left: direction === 'left' ? -200 : 200, behavior: 'smooth' });
    }
  };

  const [url, setUrl] = useState('');
  const [text, setText] = useState('');
  const [wifi, setWifi] = useState({ ssid: '', pass: '', sec: 'WPA' });
  const [email, setEmail] = useState({ to: '', subject: '', body: '' });
  const [vcard, setVcard] = useState({ name: '', phone: '', email: '', org: '' });
  const [social, setSocial] = useState({ platform: 'whatsapp', handle: '' });
  const [map, setMap] = useState({ lat: '', lng: '' });
  const [fillColor, setFillColor] = useState('#000000');
  const [backColor, setBackColor] = useState('#FFFFFF');
  const [gradType, setGradType] = useState('none');
  const [gradColor, setGradColor] = useState('#000000');
  const [style, setStyle] = useState('square');
  const [size, setSize] = useState(10);
  const [ecc, setEcc] = useState('H');
  const [expFormat, setExpFormat] = useState('png');

  const calculateResolution = (scale) => {
    const baseModules = 25;
    const resolution = baseModules * scale;
    return `${resolution} × ${resolution} px`;
  };

  const getByteSize = (str) => new Blob([str]).size;

  useEffect(() => {
    let payload = '';
    if (type === 'url') payload = url;
    else if (type === 'text') payload = text;
    else if (type === 'wifi') {
      payload = `WIFI:T:${wifi.sec};S:${escapeWifi(wifi.ssid)};P:${escapeWifi(wifi.pass)};;`;
    }
    else if (type === 'email') {
      payload = `mailto:${email.to}?subject=${encodeURIComponent(email.subject)}&body=${encodeURIComponent(email.body)}`;
    }
    else if (type === 'vcard') {
      payload =
        `BEGIN:VCARD\nVERSION:3.0\n` +
        `N:${escapeVCard(vcard.name)}\n` +
        `TEL:${escapeVCard(vcard.phone)}\n` +
        `EMAIL:${escapeVCard(vcard.email)}\n` +
        `ORG:${escapeVCard(vcard.org)}\n` +
        `END:VCARD`;
    }
    else if (type === 'social') payload = buildSocialUrl(social.platform, social.handle);
    else if (type === 'map') payload = `geo:${map.lat.trim()},${map.lng.trim()}`;

    if (onConfigChange) {
      onConfigChange({
        data: payload,
        size,
        fill_color: fillColor,
        back_color: backColor,
        gradient_type: gradType,
        gradient_color: gradColor,
        style,
        error_correction: ecc,
        format: expFormat
      });
    }
  }, [type, url, text, wifi, email, vcard, social, map, fillColor, backColor, gradType, gradColor, style, size, ecc, expFormat, onConfigChange]);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setLogoFile(e.target.files[0]);
    }
  };

  const colorPalettes = [
    { name: 'Classic', fill: '#000000', back: '#FFFFFF', gradient: 'from-slate-900 to-slate-100' },
    { name: 'Neon', fill: '#A3E635', back: '#020617', gradient: 'from-lime-400 to-slate-950' },
    { name: 'Ocean', fill: '#0EA5E9', back: '#F0F9FF', gradient: 'from-sky-500 to-sky-50' },
    { name: 'Sunset', fill: '#F43F5E', back: '#FFF1F2', gradient: 'from-rose-500 to-rose-50' },
    { name: 'Royal', fill: '#8B5CF6', back: '#FAF5FF', gradient: 'from-violet-500 to-violet-50' },
    { name: 'Midnight', fill: '#1E293B', back: '#F8FAFC', gradient: 'from-slate-800 to-slate-50' },
  ];

  return (
    <div className="space-y-6 md:space-y-8 animate-[fadeIn_0.5s_ease-out]">
      {/* Tab Selectors */}
      <div className="relative group">
        {showLeftBtn && (
          <button
            onClick={() => scroll('left')}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 md:w-9 md:h-9 rounded-full bg-white/90 dark:bg-brandDark-card/90 backdrop-blur-sm border border-slate-200 dark:border-slate-800 shadow-lg flex items-center justify-center text-brandGreen hover:scale-110 transition-transform duration-200 cursor-pointer"
            aria-label="Scroll Left"
          >
            <ChevronLeft size={16} />
          </button>
        )}
        <div
          ref={scrollContainerRef}
          className="flex space-x-2 overflow-x-auto pb-2 scrollbar-none scroll-smooth px-10 md:px-12"
        >
          {[
            { id: 'url', label: 'Link', icon: <LinkIcon size={14} /> },
            { id: 'text', label: 'Text', icon: <FileText size={14} /> },
            { id: 'wifi', label: 'WiFi', icon: <Wifi size={14} /> },
            { id: 'email', label: 'Email', icon: <Mail size={14} /> },
            { id: 'vcard', label: 'vCard', icon: <Contact size={14} /> },
            { id: 'social', label: 'Socials', icon: <Share2 size={14} /> },
            { id: 'map', label: 'Map', icon: <MapPin size={14} /> },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setType(item.id)}
              className={`flex items-center space-x-2 px-4 md:px-5 py-2 md:py-2.5 rounded-full text-xs md:text-[11px] font-semibold whitespace-nowrap transition-all duration-300 cursor-pointer ${
                type === item.id
                  ? 'bg-brandGreen text-slate-950 shadow-[0_4px_20px_rgba(153,255,0,0.3)] scale-105'
                  : 'bg-white dark:bg-brandDark-card text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 border border-slate-200 dark:border-slate-800'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
        {showRightBtn && (
          <button
            onClick={() => scroll('right')}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 md:w-9 md:h-9 rounded-full bg-white/90 dark:bg-brandDark-card/90 backdrop-blur-sm border border-slate-200 dark:border-slate-800 shadow-lg flex items-center justify-center text-brandGreen hover:scale-110 transition-transform duration-200 cursor-pointer"
            aria-label="Scroll Right"
          >
            <ChevronRight size={16} />
          </button>
        )}
      </div>

      {/* Content Inputs Area */}
      <div className="bg-white dark:bg-brandDark-card/50 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm backdrop-blur-sm">
        {type === 'url' && (
          <div className="space-y-2">
            <label className="block text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300">Target Website URL</label>
            <input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full px-4 py-3 md:py-3.5 rounded-xl bg-slate-50 dark:bg-brandDark-input border border-slate-200 dark:border-slate-800 outline-none focus:border-brandGreen focus:ring-2 focus:ring-brandGreen/10 text-sm font-medium text-slate-800 dark:text-slate-200 transition-all placeholder:text-slate-400"
              placeholder="https://your-website.com"
            />
          </div>
        )}
        {type === 'text' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300">Plain Text / Notes</label>
              {text && (
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg">
                  {text.length} chars • {getByteSize(text)} bytes
                </span>
              )}
            </div>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows="4"
              className="w-full px-4 py-3 md:py-3.5 rounded-xl bg-slate-50 dark:bg-brandDark-input border border-slate-200 dark:border-slate-800 outline-none focus:border-brandGreen focus:ring-2 focus:ring-brandGreen/10 text-sm font-medium text-slate-800 dark:text-slate-200 transition-all placeholder:text-slate-400 resize-none"
              placeholder="Enter your text or notes here..."
            />
            <p className="text-xs text-slate-400 mt-1">✓ Full Unicode support for all scripts and emojis</p>
          </div>
        )}
        {type === 'wifi' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
            <div className="sm:col-span-2 space-y-2">
              <label className="block text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300">Network Name (SSID)</label>
              <input
                type="text"
                value={wifi.ssid}
                onChange={(e) => setWifi({ ...wifi, ssid: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-brandDark-input border border-slate-200 dark:border-slate-800 text-sm font-medium outline-none focus:border-brandGreen focus:ring-2 focus:ring-brandGreen/10 transition-all placeholder:text-slate-400"
                placeholder="My Wi-Fi Network"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300">Security</label>
              <select
                value={wifi.sec}
                onChange={(e) => setWifi({ ...wifi, sec: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-brandDark-input border border-slate-200 dark:border-slate-800 text-sm font-semibold outline-none cursor-pointer focus:border-brandGreen transition-all"
              >
                <option value="WPA">WPA / WPA2</option>
                <option value="WEP">WEP</option>
                <option value="nopass">None</option>
              </select>
            </div>
            <div className="sm:col-span-3 space-y-2">
              <label className="block text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300">Password</label>
              <div className="relative">
                <input
                  type={showWifiPass ? 'text' : 'password'}
                  value={wifi.pass}
                  onChange={(e) => setWifi({ ...wifi, pass: e.target.value })}
                  className="w-full px-4 py-3 pr-12 rounded-xl bg-slate-50 dark:bg-brandDark-input border border-slate-200 dark:border-slate-800 text-sm font-medium outline-none focus:border-brandGreen focus:ring-2 focus:ring-brandGreen/10 transition-all placeholder:text-slate-400"
                  placeholder="Enter network password"
                />
                <button
                  type="button"
                  onClick={() => setShowWifiPass(!showWifiPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-brandGreen transition-colors cursor-pointer focus:outline-none"
                  tabIndex={-1}
                >
                  {showWifiPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          </div>
        )}
        {type === 'email' && (
          <div className="space-y-3 md:space-y-4">
            <div className="space-y-2">
              <label className="block text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300">Recipient Email</label>
              <input
                type="email"
                value={email.to}
                onChange={(e) => setEmail({ ...email, to: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-brandDark-input border border-slate-200 dark:border-slate-800 text-sm font-medium outline-none focus:border-brandGreen focus:ring-2 focus:ring-brandGreen/10 transition-all placeholder:text-slate-400"
                placeholder="recipient@example.com"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300">Subject Line</label>
              <input
                type="text"
                value={email.subject}
                onChange={(e) => setEmail({ ...email, subject: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-brandDark-input border border-slate-200 dark:border-slate-800 text-sm font-medium outline-none focus:border-brandGreen focus:ring-2 focus:ring-brandGreen/10 transition-all placeholder:text-slate-400"
                placeholder="Email subject (supports all languages)"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300">Message</label>
                {email.body && (
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg">
                    {email.body.length} chars • {getByteSize(email.body)} bytes
                  </span>
                )}
              </div>
              <textarea
                value={email.body}
                onChange={(e) => setEmail({ ...email, body: e.target.value })}
                rows="4"
                className="w-full px-4 py-3 md:py-3.5 rounded-xl bg-slate-50 dark:bg-brandDark-input border border-slate-200 dark:border-slate-800 outline-none focus:border-brandGreen focus:ring-2 focus:ring-brandGreen/10 text-sm font-medium text-slate-800 dark:text-slate-200 transition-all placeholder:text-slate-400 resize-none"
                placeholder="Type your message in any language..."
              />
            </div>
          </div>
        )}
        {type === 'vcard' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
            <div className="space-y-2">
              <label className="block text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300">Full Name</label>
              <input
                type="text"
                value={vcard.name}
                onChange={(e) => setVcard({ ...vcard, name: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-brandDark-input border border-slate-200 dark:border-slate-800 text-sm font-medium outline-none focus:border-brandGreen focus:ring-2 focus:ring-brandGreen/10 transition-all placeholder:text-slate-400"
                placeholder="Alex Johnson"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300">Phone Number</label>
              <input
                type="text"
                value={vcard.phone}
                onChange={(e) => setVcard({ ...vcard, phone: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-brandDark-input border border-slate-200 dark:border-slate-800 text-sm font-medium outline-none focus:border-brandGreen focus:ring-2 focus:ring-brandGreen/10 transition-all placeholder:text-slate-400"
                placeholder="+1 234 567 890"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300">Email</label>
              <input
                type="email"
                value={vcard.email}
                onChange={(e) => setVcard({ ...vcard, email: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-brandDark-input border border-slate-200 dark:border-slate-800 text-sm font-medium outline-none focus:border-brandGreen focus:ring-2 focus:ring-brandGreen/10 transition-all placeholder:text-slate-400"
                placeholder="alex@example.com"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300">Organization</label>
              <input
                type="text"
                value={vcard.org}
                onChange={(e) => setVcard({ ...vcard, org: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-brandDark-input border border-slate-200 dark:border-slate-800 text-sm font-medium outline-none focus:border-brandGreen focus:ring-2 focus:ring-brandGreen/10 transition-all placeholder:text-slate-400"
                placeholder="Company name"
              />
            </div>
          </div>
        )}
        {type === 'social' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
            <div className="space-y-2">
              <label className="block text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300">Platform</label>
              <select
                value={social.platform}
                onChange={(e) => setSocial({ ...social, platform: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-brandDark-input border border-slate-200 dark:border-slate-800 text-sm font-semibold outline-none cursor-pointer focus:border-brandGreen transition-all"
              >
                <option value="whatsapp">WhatsApp</option>
                <option value="instagram">Instagram</option>
                <option value="youtube">YouTube</option>
                <option value="facebook">Facebook</option>
                <option value="twitter">X (Twitter)</option>
                <option value="telegram">Telegram</option>
                <option value="tiktok">TikTok</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300">Username / Phone</label>
              <input
                type="text"
                value={social.handle}
                onChange={(e) => setSocial({ ...social, handle: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-brandDark-input border border-slate-200 dark:border-slate-800 text-sm font-medium outline-none focus:border-brandGreen focus:ring-2 focus:ring-brandGreen/10 transition-all placeholder:text-slate-400"
                placeholder="E.g. @username"
              />
            </div>
          </div>
        )}
        {type === 'map' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
            <div className="space-y-2">
              <label className="block text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300">Latitude</label>
              <input
                type="text"
                value={map.lat}
                onChange={(e) => setMap({ ...map, lat: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-brandDark-input border border-slate-200 dark:border-slate-800 text-sm font-medium outline-none focus:border-brandGreen focus:ring-2 focus:ring-brandGreen/10 transition-all placeholder:text-slate-400"
                placeholder="E.g. 6.9271"
              />
            </div>
            <div className="space-y-2">
              <label className="block text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300">Longitude</label>
              <input
                type="text"
                value={map.lng}
                onChange={(e) => setMap({ ...map, lng: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-brandDark-input border border-slate-200 dark:border-slate-800 text-sm font-medium outline-none focus:border-brandGreen focus:ring-2 focus:ring-brandGreen/10 transition-all placeholder:text-slate-400"
                placeholder="E.g. 79.8612"
              />
            </div>
          </div>
        )}
      </div>

      {/* Aesthetics Controls */}
      <div className="border-t border-slate-100 dark:border-slate-800/80 pt-6 md:pt-8 space-y-6 md:space-y-8">
        {/* Color Palettes */}
        <div className="bg-white dark:bg-brandDark-card/50 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm backdrop-blur-sm space-y-4 md:space-y-6">
          <h4 className="text-sm md:text-base font-bold text-slate-600 dark:text-slate-300 flex items-center space-x-2">
            <Sparkles size={18} className="text-brandGreen" />
            <span>Color Palettes</span>
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 md:gap-4">
            {colorPalettes.map((palette, idx) => (
              <button
                key={idx}
                onClick={() => { setFillColor(palette.fill); setBackColor(palette.back); setGradType('none'); }}
                className={`group relative flex flex-col items-center p-3 md:p-4 rounded-xl md:rounded-2xl transition-all duration-300 cursor-pointer ${
                  fillColor === palette.fill && backColor === palette.back
                    ? 'ring-2 ring-brandGreen ring-offset-2 ring-offset-white dark:ring-offset-brandDark-card shadow-xl scale-105 bg-white dark:bg-brandDark-card'
                    : 'hover:scale-105 hover:shadow-lg bg-slate-50/50 dark:bg-brandDark-input/30 border border-slate-200/50 dark:border-slate-700/50'
                }`}
              >
                <div className="relative w-12 h-12 md:w-16 md:h-16 mb-2 md:mb-3">
                  <div
                    className={`absolute inset-0 rounded-full bg-gradient-to-br ${palette.gradient} shadow-lg group-hover:shadow-xl transition-shadow`}
                    style={{ background: `linear-gradient(135deg, ${palette.fill} 0%, ${palette.back} 100%)` }}
                  ></div>
                  <div className="absolute inset-2 rounded-full border-2 border-white/30 dark:border-white/20"></div>
                </div>
                <div className="text-center space-y-1">
                  <span className="block text-xs md:text-[10px] font-bold text-slate-700 dark:text-slate-200">{palette.name}</span>
                  <div className="flex items-center justify-center space-x-1">
                    <div className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full border border-slate-200 dark:border-slate-600" style={{ backgroundColor: palette.fill }}></div>
                    <div className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full border border-slate-200 dark:border-slate-600" style={{ backgroundColor: palette.back }}></div>
                  </div>
                </div>
                {fillColor === palette.fill && backColor === palette.back && (
                  <div className="absolute top-1 right-1 md:top-2 md:right-2 w-4 h-4 md:w-5 md:h-5 bg-brandGreen rounded-full flex items-center justify-center shadow-lg">
                    <svg className="w-2.5 h-2.5 md:w-3 md:h-3 text-slate-950" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
              </button>
            ))}
          </div>
          <div className="pt-4 md:pt-6 border-t border-slate-100 dark:border-slate-800/50">
            <p className="text-xs md:text-sm font-semibold text-slate-500 dark:text-slate-400 mb-3 md:mb-4">Custom Colors</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
              <div className="flex items-center space-x-3 md:space-x-4 bg-slate-50 dark:bg-brandDark-input p-3 md:p-4 rounded-xl md:rounded-2xl border border-slate-200/50 dark:border-slate-800">
                <input
                  type="color"
                  value={fillColor}
                  onChange={(e) => setFillColor(e.target.value)}
                  className="w-10 h-10 md:w-12 md:h-12 rounded-lg md:rounded-xl cursor-pointer border-2 border-slate-100 dark:border-slate-700 overflow-hidden shadow-inner"
                />
                <div>
                  <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400">Foreground</span>
                  <span className="text-sm font-mono font-bold text-slate-700 dark:text-slate-200">{fillColor.toUpperCase()}</span>
                </div>
              </div>
              <div className="flex items-center space-x-3 md:space-x-4 bg-slate-50 dark:bg-brandDark-input p-3 md:p-4 rounded-xl md:rounded-2xl border border-slate-200/50 dark:border-slate-800">
                <input
                  type="color"
                  value={backColor}
                  onChange={(e) => setBackColor(e.target.value)}
                  className="w-10 h-10 md:w-12 md:h-12 rounded-lg md:rounded-xl cursor-pointer border-2 border-slate-100 dark:border-slate-700 overflow-hidden shadow-inner"
                />
                <div>
                  <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400">Background</span>
                  <span className="text-sm font-mono font-bold text-slate-700 dark:text-slate-200">{backColor.toUpperCase()}</span>
                </div>
              </div>
              <div className="bg-slate-50 dark:bg-brandDark-input p-3 md:p-4 rounded-xl md:rounded-2xl border border-slate-200/50 dark:border-slate-800 flex flex-col justify-center">
                <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">Gradient Effect</span>
                <select
                  value={gradType}
                  onChange={(e) => setGradType(e.target.value)}
                  className="bg-white dark:bg-brandDark-card text-sm font-semibold outline-none cursor-pointer text-slate-700 dark:text-slate-200 p-2 rounded-lg border border-slate-100 dark:border-slate-700"
                >
                  <option value="none">None (Solid)</option>
                  <option value="vertical">Vertical</option>
                  <option value="radial">Radial</option>
                </select>
              </div>
            </div>
            {gradType !== 'none' && (
              <div className="animate-[fadeIn_0.4s_ease-out] mt-3 md:mt-4 flex items-center space-x-3 md:space-x-4 bg-slate-50 dark:bg-brandDark-input p-3 md:p-4 rounded-xl md:rounded-2xl border border-slate-200/50 dark:border-slate-800">
                <input
                  type="color"
                  value={gradColor}
                  onChange={(e) => setGradColor(e.target.value)}
                  className="w-10 h-10 md:w-12 md:h-12 rounded-lg md:rounded-xl cursor-pointer border-2 border-slate-100 dark:border-slate-700 overflow-hidden shadow-inner"
                />
                <div>
                  <span className="block text-xs font-semibold text-slate-500 dark:text-slate-400">Gradient Mix</span>
                  <span className="text-sm font-mono font-bold text-slate-700 dark:text-slate-200">{gradColor.toUpperCase()}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Shape patterns card */}
        <div className="bg-white dark:bg-brandDark-card/50 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm backdrop-blur-sm space-y-4 md:space-y-6">
          <h4 className="text-sm md:text-base font-bold text-slate-600 dark:text-slate-300 flex items-center space-x-2">
            <LayoutGrid size={18} className="text-brandGreen" />
            <span>Structure & Details</span>
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            <div className="space-y-2">
              <label className="block text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300">Dot Pattern</label>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                className="w-full bg-slate-50 dark:bg-brandDark-input border border-slate-200 dark:border-slate-800 text-sm font-semibold outline-none cursor-pointer text-slate-700 dark:text-slate-200 p-3 rounded-xl focus:border-brandGreen transition-colors"
              >
                <option value="square">Classic Square</option>
                <option value="circle">Dots / Circles</option>
                <option value="rounded">Rounded Dots</option>
                <option value="gapped">Gapped Square</option>
                <option value="hbars">Horizontal Bars</option>
                <option value="vbars">Vertical Bars</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="block text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300">Error Correction</label>
              <select
                value={ecc}
                onChange={(e) => setEcc(e.target.value)}
                className="w-full bg-slate-50 dark:bg-brandDark-input border border-slate-200 dark:border-slate-800 text-sm font-semibold outline-none cursor-pointer text-slate-700 dark:text-slate-200 p-3 rounded-xl focus:border-brandGreen transition-colors"
              >
                <option value="L">L (7% Recovery)</option>
                <option value="M">M (15% Recovery)</option>
                <option value="Q">Q (25% Recovery)</option>
                <option value="H">H (30% Best for Logo)</option>
              </select>
            </div>
            <div className="space-y-2 md:space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300">Scale Factor</label>
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold text-brandGreen bg-brandGreen/10 px-2 py-1 rounded-lg">{calculateResolution(size)}</span>
                </div>
              </div>
              <div className="pt-2">
                <input
                  type="range"
                  min="1"
                  max="40"
                  value={size}
                  onChange={(e) => setSize(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full appearance-none cursor-pointer accent-brandGreen focus:outline-none"
                />
                <div className="flex justify-between mt-2 text-xs font-semibold text-slate-400">
                  <span>Low</span>
                  <span className="text-brandGreen font-mono text-sm">{size}</span>
                  <span>High</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Brand identity center logo panel */}
        <div className="bg-white dark:bg-brandDark-card/50 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm backdrop-blur-sm space-y-3 md:space-y-4">
          <h4 className="text-sm md:text-base font-bold text-slate-600 dark:text-slate-300 flex items-center space-x-2">
            <Award size={18} className="text-brandGreen" />
            <span>Center Logo Identity</span>
          </h4>
          {logoFile ? (
            <div className="flex items-center justify-between p-3 md:p-4 bg-slate-50 dark:bg-brandDark-input/50 rounded-xl md:rounded-2xl border border-slate-200 dark:border-slate-800">
              <div className="flex items-center space-x-3 md:space-x-4">
                <div className="w-10 h-10 md:w-12 md:w-12 rounded-lg md:rounded-xl bg-white dark:bg-brandDark-card overflow-hidden flex items-center justify-center p-2 border border-slate-100 dark:border-slate-700 shadow-sm">
                  <img src={logoPreviewUrl} alt="Logo Preview" className="w-full h-full object-contain" />
                </div>
                <div>
                  <span className="block text-sm font-bold text-slate-800 dark:text-slate-200 truncate max-w-[140px] sm:max-w-[200px] md:max-w-[240px]">{logoFile.name}</span>
                  <span className="text-xs font-semibold text-brandGreen">Ready to Embed</span>
                </div>
              </div>
              <button
                onClick={() => setLogoFile(null)}
                className="p-2 md:p-2.5 rounded-lg md:rounded-xl hover:bg-red-500/10 text-red-400 hover:text-red-500 transition-all cursor-pointer"
                title="Remove Logo"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center py-8 md:py-10 border-2 border-dashed border-slate-200 dark:border-slate-800 hover:border-brandGreen dark:hover:border-brandGreen/50 bg-slate-50/50 dark:bg-brandDark-input/20 rounded-xl md:rounded-2xl transition-all cursor-pointer group">
              <div className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-brandGreen/10 flex items-center justify-center mb-2 md:mb-3 group-hover:scale-110 transition-transform">
                <UploadCloud size={20} className="text-brandGreen md:w-6 md:h-6" />
              </div>
              <span className="text-sm font-semibold text-slate-500 dark:text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200 transition-colors">
                Click to upload your brand logo
              </span>
              <span className="text-xs font-medium text-slate-400 mt-1">PNG or JPG (max 5 MB)</span>
              <input type="file" accept="image/png,image/jpeg" onChange={handleFileChange} className="hidden" />
            </label>
          )}
        </div>

        {/* Export formatting panel card */}
        <div className="bg-white dark:bg-brandDark-card/50 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm backdrop-blur-sm space-y-3 md:space-y-4">
          <h4 className="text-sm md:text-base font-bold text-slate-600 dark:text-slate-300 flex items-center space-x-2">
            <HardDriveDownload size={18} className="text-brandGreen" />
            <span>Export Configuration</span>
          </h4>
          <div className="space-y-2">
            <label className="block text-xs md:text-sm font-semibold text-slate-600 dark:text-slate-300">File Format</label>
            <select
              value={expFormat}
              onChange={(e) => setExpFormat(e.target.value)}
              className="w-full bg-slate-50 dark:bg-brandDark-input border border-slate-200 dark:border-slate-800 text-sm font-semibold outline-none cursor-pointer text-slate-700 dark:text-slate-200 p-3 rounded-xl focus:border-brandGreen transition-colors"
            >
              <option value="png">PNG (Standard Digital Use)</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}