import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Sparkles, ArrowRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';

export default function PromoPopup() {
  const [isVisible, setIsVisible] = useState(false);
  const { lang = 'de' } = useParams<{ lang: string }>();

  useEffect(() => {
    // Show popup after 3 seconds
    const timer = setTimeout(() => {
      const hasSeenPopup = localStorage.getItem('hasSeenPromoPopup');
      if (!hasSeenPopup) {
        setIsVisible(true);
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const closePopup = () => {
    setIsVisible(false);
    localStorage.setItem('hasSeenPromoPopup', 'true');
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-brand-dark/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-lg bg-white rounded-[2.5rem] overflow-hidden shadow-2xl"
          >
            {/* Close Button */}
            <button
              onClick={closePopup}
              className="absolute top-6 right-6 p-2 bg-slate-100 text-brand-dark rounded-full hover:bg-slate-200 transition-all z-10"
            >
              <X size={20} />
            </button>

            <div className="flex flex-col md:flex-row">
              {/* Image Side */}
              <div className="md:w-2/5 h-48 md:h-auto relative">
                <img
                  src="https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&q=80&w=800"
                  alt="Cleaning Service"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-brand-blue/20"></div>
              </div>

              {/* Content Side */}
              <div className="md:w-3/5 p-8 md:p-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-blue/10 text-brand-blue rounded-full text-[10px] font-bold uppercase tracking-widest mb-6">
                  <Sparkles size={12} />
                  <span>Exklusives Angebot</span>
                </div>
                
                <h2 className="font-display text-3xl font-bold text-brand-dark mb-4 leading-tight">
                  10% Rabatt <br />
                  <span className="text-brand-blue">auf Ihre erste Reinigung</span>
                </h2>
                
                <p className="text-brand-gray text-sm mb-8 leading-relaxed">
                  Sichern Sie sich jetzt 10% Rabatt auf Ihre erste professionelle Grundreinigung oder Sonderreinigung.
                </p>

                <div className="space-y-3">
                  <Link
                    to={`/${lang}/sofort-angebot?promo=true`}
                    onClick={closePopup}
                    className="flex items-center justify-center gap-2 w-full bg-brand-blue text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
                  >
                    Angebot sichern <ArrowRight size={18} />
                  </Link>
                  <button
                    onClick={closePopup}
                    className="w-full text-brand-gray text-xs font-medium hover:text-brand-dark transition-colors"
                  >
                    Nein danke, vielleicht später
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
