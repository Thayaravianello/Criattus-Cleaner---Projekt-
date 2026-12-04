import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, MessageCircle, User, Calendar } from 'lucide-react';
import { COMPANY_INFO } from '../constants';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { motion, AnimatePresence } from 'motion/react';
import { useTranslation } from '../translations';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const currentLang = 'de';
  const { t } = useTranslation(currentLang);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const navItems = [
    { label: t.common.start, path: '/' },
    { label: t.common.about_us, path: '/über-uns' },
    { label: t.common.services, path: '/leistungen' },
    { label: t.common.gallery, path: '/vorher-nachher' },
    { label: t.common.service_areas, path: '/einsatzgebiete' },
    { label: 'Geschenk', path: '/geschenk' },
    { label: t.common.contact, path: '/kontakt' },
  ];

  const portalItems = [
    { label: t.common.book_appointment, path: '/termin-buchung', icon: <Calendar size={14} /> },
    { label: t.common.client_portal, path: '/kundenbereich', icon: <User size={14} /> },
  ];

  return (
    <header 
      className={cn(
        "fixed top-0 left-0 right-0 w-full z-50 transition-all duration-300",
        isScrolled 
          ? "bg-white/95 backdrop-blur-md py-2 sm:py-3 border-b border-slate-100 shadow-[0_4px_20px_rgba(0,0,0,0.03)]" 
          : "bg-white py-3 sm:py-4 border-b border-transparent"
      )}
    >
      <div className="max-w-[1440px] mx-auto px-2 sm:px-4 lg:px-6 xl:px-8 2xl:px-12">
        <div className="flex justify-between items-center gap-2 xl:gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group shrink-0">
            <img 
              src={COMPANY_INFO.logo} 
              alt="Criattus Solutions Cleaner" 
              className="h-9 xl:h-12 2xl:h-16 w-auto object-contain transition-transform group-hover:scale-105"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
                const parent = e.currentTarget.parentElement;
                if (parent && !parent.querySelector('.fallback-logo')) {
                  const div = document.createElement('div');
                  div.className = 'fallback-logo flex items-center gap-2';
                  div.innerHTML = `
                    <div class="w-8 h-8 bg-brand-blue rounded-lg flex items-center justify-center text-white">
                      <span class="font-display font-bold text-lg">C</span>
                    </div>
                    <div class="flex flex-col">
                      <span class="font-display font-bold text-base leading-none text-brand-dark">Criattus</span>
                      <span class="text-[8px] uppercase tracking-widest text-brand-gray font-semibold">Solutions Cleaner</span>
                    </div>
                  `;
                  parent.appendChild(div);
                }
              }}
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-3 xl:gap-5 2xl:gap-8 flex-1 justify-start ml-4 xl:ml-6 2xl:ml-12">
            <div className="flex items-center gap-2 xl:gap-3.5 2xl:gap-5.5">
              {navItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "text-[12px] xl:text-[13px] 2xl:text-[15px] font-bold tracking-tight transition-colors hover:text-brand-blue whitespace-nowrap",
                    location.pathname === item.path ? "text-brand-blue" : "text-brand-gray"
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </div>
            
            <div className="h-4 w-[1px] bg-slate-200 hidden xl:block shrink-0" />
            
            <div className="hidden xl:flex items-center gap-2 xl:gap-3.5 2xl:gap-5.5">
              {portalItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "text-[11px] xl:text-[13px] 2xl:text-[15px] font-bold tracking-tight transition-colors hover:text-brand-blue flex items-center gap-1 xl:gap-1.5 whitespace-nowrap",
                    location.pathname === item.path ? "text-brand-blue" : "text-brand-gray"
                  )}
                >
                  <span className="shrink-0 text-brand-blue">{item.icon}</span>
                  <span className="hidden xl:inline">{item.label}</span>
                  <span className="xl:hidden">{item.label.split(' ')[0]}</span>
                </Link>
              ))}
            </div>
          </nav>

          {/* Actions */}
          <div className="hidden xl:flex items-center gap-2 xl:gap-3 shrink-0">
            <Link
              to="/sofort-angebot"
              className="bg-brand-blue text-white px-4 xl:px-6 2xl:px-8 py-2.5 rounded-full text-[10px] xl:text-xs 2xl:text-sm font-bold hover:bg-blue-700 transition-all shadow-[0_10px_20px_rgba(0,119,255,0.15)] hover:shadow-[0_10px_20px_rgba(0,119,255,0.25)] active:scale-95"
            >
              Sofort-Angebot
            </Link>
            
            <a
              href={`https://wa.me/${COMPANY_INFO.whatsapp.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-brand-dark hover:text-brand-blue transition-colors font-bold text-[10px] xl:text-xs 2xl:text-sm"
            >
              <MessageCircle size={16} className="text-green-500" />
              <span className="hidden xl:inline">WhatsApp</span>
            </a>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex items-center gap-2 xl:hidden">
            <Link to="/kundenbereich" className="p-2 text-brand-blue" title="Kundenbereich">
              <User size={22} />
            </Link>
            <button 
              className="p-2 text-brand-dark"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="xl:hidden absolute top-full left-0 right-0 bg-white border-b border-slate-200 shadow-xl max-h-[80vh] overflow-y-auto"
          >
            <div className="px-4 py-8 space-y-2">
              {[...navItems, ...portalItems].map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-4 px-5 py-4 rounded-xl text-lg font-semibold transition-colors",
                    location.pathname === item.path ? "bg-blue-50 text-brand-blue" : "text-brand-dark hover:bg-slate-50"
                  )}
                >
                  {'icon' in item && <span className="text-brand-blue shrink-0">{item.icon}</span>}
                  <span className="flex-1">{item.label}</span>
                </Link>
              ))}
              <div className="pt-6 mt-4 border-t border-slate-100 px-4">
                <Link
                  to="/sofort-angebot"
                  onClick={() => setIsMenuOpen(false)}
                  className="block w-full bg-brand-blue text-white text-center py-4 rounded-xl font-bold shadow-lg shadow-blue-200 active:scale-[0.98] transition-all"
                >
                  Sofort-Angebot
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
