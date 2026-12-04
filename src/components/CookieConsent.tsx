import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Cookie, X, ShieldCheck, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

export const CookieConsent: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [preferences, setPreferences] = useState({
    necessary: true,
    analytics: true,
    marketing: false,
  });

  useEffect(() => {
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) {
      const timer = setTimeout(() => setIsVisible(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAcceptAll = () => {
    localStorage.setItem('cookie-consent', 'all');
    setIsVisible(false);
  };

  const handleDeclineAll = () => {
    localStorage.setItem('cookie-consent', 'necessary');
    setIsVisible(false);
  };

  const handleSavePreferences = () => {
    localStorage.setItem('cookie-consent', JSON.stringify(preferences));
    setIsVisible(false);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-6 left-6 right-6 md:left-auto md:right-8 md:max-w-md z-[9999]"
        >
          <div className="bg-white/90 backdrop-blur-xl rounded-[2.5rem] p-8 shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-slate-100 relative overflow-hidden">
            {/* Background Accent */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-full -mr-16 -mt-16 blur-3xl pointer-events-none" />
            
            {!showSettings ? (
              <div className="relative space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-brand-blue/10 flex items-center justify-center shrink-0">
                    <Cookie className="text-brand-blue" size={24} />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-slate-900 text-lg">Datenschutz & Cookies</h3>
                    <p className="text-slate-500 text-sm leading-relaxed mt-2">
                      Wir nutzen Cookies, um unsere Website für Sie optimal zu gestalten und fortlaufend zu verbessern. Durch Bestätigen des Buttons "Akzeptieren" stimmen Sie der Verwendung zu.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <button
                    onClick={handleAcceptAll}
                    className="w-full bg-brand-blue text-white py-4 rounded-2xl font-bold text-sm hover:shadow-lg hover:shadow-blue-200 transition-all active:scale-[0.98]"
                  >
                    Alle akzeptieren
                  </button>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      onClick={() => setShowSettings(true)}
                      className="bg-slate-50 text-slate-600 py-3.5 rounded-2xl font-bold text-xs hover:bg-slate-100 transition-all border border-slate-100"
                    >
                      Einstellungen
                    </button>
                    <button
                      onClick={handleDeclineAll}
                      className="bg-slate-50 text-slate-400 py-3.5 rounded-2xl font-bold text-xs hover:bg-slate-100 transition-all border border-slate-100"
                    >
                      Nur notwendige
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-4 pt-2">
                  <Link to="/impressum" className="text-[10px] uppercase tracking-widest font-bold text-slate-400 hover:text-brand-blue transition-colors">Impressum</Link>
                  <div className="w-1 h-1 rounded-full bg-slate-200" />
                  <Link to="/privacy" className="text-[10px] uppercase tracking-widest font-bold text-slate-400 hover:text-brand-blue transition-colors">Datenschutz</Link>
                </div>
              </div>
            ) : (
              <div className="relative space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="text-brand-blue" size={20} />
                    <h3 className="font-display font-bold text-slate-900">Einstellungs-Center</h3>
                  </div>
                  <button onClick={() => setShowSettings(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400">
                    <X size={18} />
                  </button>
                </div>

                <div className="space-y-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                  <div className="bg-slate-50 p-4 rounded-2xl flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-900">Notwendig</p>
                      <p className="text-[10px] text-slate-500 max-w-[180px]">Essentiell für die Grundfunktionen der Website.</p>
                    </div>
                    <div className="w-10 h-6 bg-brand-blue rounded-full relative">
                      <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm" />
                    </div>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-2xl flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-900">Statistiken</p>
                      <p className="text-[10px] text-slate-500 max-w-[180px]">Helfen uns zu verstehen, wie Besucher mit der Website interagieren.</p>
                    </div>
                    <button 
                      onClick={() => setPreferences(p => ({ ...p, analytics: !p.analytics }))}
                      className={`w-10 h-6 rounded-full relative transition-all ${preferences.analytics ? 'bg-brand-blue' : 'bg-slate-200'}`}
                    >
                      <motion.div 
                        animate={{ x: preferences.analytics ? 16 : 4 }}
                        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm" 
                      />
                    </button>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-2xl flex items-center justify-between">
                    <div>
                      <p className="text-sm font-bold text-slate-900">Marketing</p>
                      <p className="text-[10px] text-slate-500 max-w-[180px]">Ermöglicht personalisierte Inhalte und Werbung.</p>
                    </div>
                    <button 
                      onClick={() => setPreferences(p => ({ ...p, marketing: !p.marketing }))}
                      className={`w-10 h-6 rounded-full relative transition-all ${preferences.marketing ? 'bg-brand-blue' : 'bg-slate-200'}`}
                    >
                      <motion.div 
                        animate={{ x: preferences.marketing ? 16 : 4 }}
                        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm" 
                      />
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleSavePreferences}
                  className="w-full bg-brand-blue text-white py-4 rounded-2xl font-bold text-sm hover:shadow-lg hover:shadow-blue-200 transition-all"
                >
                  Einstellungen speichern
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
