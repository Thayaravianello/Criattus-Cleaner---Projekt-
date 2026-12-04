import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Mail, Check, MessageSquare, Sparkles, Gift } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function FloatingDiscount() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Show the floating discount with a small delay for an elegant entrance
    const timer = setTimeout(() => {
      const hasSeenDiscount = localStorage.getItem('hasSeenPromoDiscount');
      if (!hasSeenDiscount) {
        setIsOpen(true);
      } else {
        setIsMinimized(true);
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(false);
    setIsMinimized(true);
    localStorage.setItem('hasSeenPromoDiscount', 'true');
  };

  const handleExpand = () => {
    setIsOpen(true);
    setIsMinimized(false);
  };

  const handleContactClick = () => {
    // Redirect to contact page with pre-filled query param or just navigate
    navigate('/kontakt?promo=50');
    // Scroll to top or specific section if needed
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <AnimatePresence>
        {/* Minimized floating badge - Pulsating blue badge on the bottom-left */}
        {isMinimized && !isOpen && (
          <motion.button
            id="floating-discount-badge"
            initial={{ opacity: 0, scale: 0.6, x: -50 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.6, x: -50 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleExpand}
            className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-40 bg-brand-blue text-white p-3 sm:p-4 rounded-full shadow-[0_10px_30px_rgba(0,119,255,0.4)] flex items-center gap-2 font-display font-bold group cursor-pointer border-2 border-white"
          >
            <div className="relative">
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-accent opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-brand-accent"></span>
              </span>
              <Gift size={20} className="sm:w-[22px] sm:h-[22px] group-hover:rotate-12 transition-transform duration-300" />
            </div>
            <span className="text-xs sm:text-sm tracking-wide hidden sm:inline">-50% Erstreinigung</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {/* Full Flyer Layout floating card */}
        {isOpen && (
          <motion.div
            id="floating-discount-card"
            initial={{ opacity: 0, y: 100, scale: 0.9, x: -50 }}
            animate={{ opacity: 1, y: 0, scale: 1, x: 0 }}
            exit={{ opacity: 0, y: 100, scale: 0.9, x: -50 }}
            transition={{ type: 'spring', damping: 20, stiffness: 100 }}
            className="fixed bottom-4 left-4 right-4 sm:right-auto sm:bottom-6 sm:left-6 z-40 w-auto sm:w-[410px] bg-white rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(15,23,42,0.3)] border border-slate-100 flex flex-col max-h-[85vh] overflow-y-auto"
          >
            {/* White top row - Logo & Close bar */}
            <div className="relative p-5 pb-2 bg-white flex flex-col items-center">
              {/* Close Button */}
              <button
                id="close-discount-btn"
                onClick={handleClose}
                className="absolute top-4 right-4 p-1.5 bg-slate-100 text-slate-500 rounded-full hover:bg-slate-200 transition-colors cursor-pointer z-10"
                title="Minimieren"
              >
                <X size={16} />
              </button>

              {/* Logo Layout similar to the image */}
              <div className="flex flex-col items-center mt-2">
                <div className="flex items-center gap-1.5">
                  <div className="relative">
                    {/* Tiny water spray icon */}
                    <svg className="w-8 h-8 text-brand-blue" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-1.5 1.5M16.5 11.25l1.5-1.5M21 3v3.75c0 .621-.504 1.125-1.125 1.125H18m0 0a3.375 3.375 0 00-6.75 0V8.25m6.75 0v3.75c0 .621-.504 1.125-1.125 1.125H15m0 0V8.25m-3 0h3m-3 0V4.5a1.5 1.5 0 011.5-1.5V3H13.5m0 0a1.5 1.5 0 001.5 1.5V18a3 3 0 01-3 3H4.5a3 3 0 01-3-3v-5.25a3 3 0 013-3H9M15 18a3 3 0 11-6 0c0-1.657 1.343-3 3-3s3 1.343 3 3z" />
                    </svg>
                    <span className="absolute -top-1 -right-1 text-brand-accent animate-pulse font-bold text-xs">✨</span>
                  </div>
                  <span className="font-display text-2xl font-black italic text-brand-dark tracking-tighter">
                    Criattus
                  </span>
                </div>
                <div className="text-[11px] font-sans font-bold text-brand-blue uppercase tracking-[0.2em] -mt-1 leading-none plan-label">
                  Cleaner
                </div>
              </div>
            </div>

            {/* Split row - Massive "50%" & "Perfekte Sauberkeit, effiziente Umgebung" */}
            <div className="px-6 py-4 bg-white flex items-center justify-between gap-4 overflow-visible">
              {/* Highlight - 50% Graphic */}
              <div className="relative select-none overflow-visible py-1">
                <span className="inline-block overflow-visible px-2 pb-1 font-display font-black text-7xl italic text-transparent bg-clip-text bg-gradient-to-br from-brand-blue to-blue-700 tracking-normal leading-none drop-shadow-[0_2px_4px_rgba(0,119,255,0.15)]">
                  50%
                </span>
              </div>

              {/* Slogan Side */}
              <div className="text-right flex-1 border-r-2 border-slate-100 pr-1 py-1 mr-1">
                <p className="font-display italic text-xs font-semibold text-slate-500 leading-tight block">
                  &ldquo;Perfekte Sauberkeit,
                </p>
                <p className="font-display italic text-xs font-semibold text-slate-500 leading-tight block">
                  effiziente Umgebung&rdquo;
                </p>
              </div>
            </div>

            {/* Accent Section - Blue wave styling with content */}
            <div className="bg-brand-blue text-white px-6 py-5 flex flex-col items-center text-center relative overflow-hidden">
              {/* Background bubble effects matching the image */}
              <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-xl"></div>
              <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>

              <h3 className="font-display text-xl font-bold leading-tight mb-4 tracking-tight drop-shadow-sm px-2">
                Kennenlern-Rabatt auf die Erstreinigung!
              </h3>

              {/* Status bullet indicators as highlighted in the picture */}
              <div className="flex flex-col gap-2.5 w-full max-w-[280px] mb-4">
                <div className="flex items-center justify-center gap-2 py-2 px-4 bg-white/15 backdrop-blur-md rounded-xl border border-white/10 shadow-sm">
                  <Check size={14} className="text-brand-accent shrink-0" />
                  <span className="font-sans font-bold text-sm tracking-wide">Gratis-Besichtigung</span>
                </div>
                <div className="flex items-center justify-center gap-2 py-2 px-4 bg-white/15 backdrop-blur-md rounded-xl border border-white/10 shadow-sm">
                  <Check size={14} className="text-brand-accent shrink-0" />
                  <span className="font-sans font-medium text-sm tracking-wide">Völlig unverbindlich</span>
                </div>
              </div>

              {/* Direct terms clarification in the blue core box */}
              <p className="text-[11px] leading-snug font-sans font-semibold text-sky-100 bg-blue-900/30 py-2 px-3 rounded-xl border border-white/5 mb-4 max-w-[320px]">
                Gilt ausschließlich für feste monatliche Verträge (Gebäudereinigung &amp; Hausmeisterservice). Nicht anwendbar auf Wohnungs- oder Hausreinigungen.
              </p>

              {/* CTA Details */}
              <div className="w-full flex flex-col items-center mb-1">
                <div className="flex items-center gap-1.5 text-xs text-white/90 mb-1 font-medium select-all hover:text-white transition-all cursor-pointer">
                  <Mail size={12} className="text-brand-accent" />
                  <span>kontaktcleaner@criattussolution.com</span>
                </div>
              </div>

              {/* Styled Call To Action Button */}
              <motion.button
                id="floating-discount-cta"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleContactClick}
                className="w-full max-w-[240px] bg-white text-brand-blue py-3.5 px-6 rounded-xl font-display font-extrabold text-[15px] hover:bg-brand-light transition-all shadow-[0_8px_20px_rgba(15,23,42,0.15)] mt-3 cursor-pointer select-none active:scale-95"
              >
                Jetzt kontaktieren!
              </motion.button>
            </div>

            {/* Impressum & Exclusive disclaimer strip (8px smaller text) */}
            <div className="bg-slate-900 text-[9px] text-slate-400 py-2.5 px-4 text-center leading-relaxed font-sans border-t border-slate-800">
              <p className="font-semibold text-brand-accent mb-0.5">
                *Nur für Neukunden mit festen Monatsverträgen! Gilt nicht für bestehende Vertragskunden, Wohnungs- oder Hausreinigungen.
              </p>
              <p className="text-[8.5px] text-slate-500">
                Impressum: Nicholas Vianello & Thayara Soares Ferreira | Schellingstr. 12 07548 Gera | Steuernummer 161/220/05562 | USt-IdNr. DE460467960
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
