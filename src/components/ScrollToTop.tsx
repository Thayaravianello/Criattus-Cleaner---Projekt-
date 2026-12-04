import React, { useState, useEffect } from 'react';
import { ArrowUp } from 'lucide-react';

export default function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => {
      // Show button if page is scrolled more than 300px
      if (window.scrollY > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', toggleVisibility, { passive: true });
    return () => {
      window.removeEventListener('scroll', toggleVisibility);
    };
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <button
      onClick={scrollToTop}
      className={`fixed bottom-6 right-6 z-[9999] p-3.5 rounded-full bg-[#0F172A]/90 hover:bg-blue-600 text-white border border-white/15 hover:border-blue-500/50 shadow-2xl backdrop-blur-md transition-all duration-300 transform focus:outline-none focus:ring-2 focus:ring-blue-500/50 print:hidden no-print flex items-center justify-center cursor-pointer ${
        isVisible 
          ? 'opacity-100 translate-y-0 scale-100' 
          : 'opacity-0 translate-y-4 scale-75 pointer-events-none'
      }`}
      aria-label="Nach oben scrollen"
      title="Zurück zum Seitenanfang"
    >
      <ArrowUp size={20} strokeWidth={2.5} className="animate-pulse" />
    </button>
  );
}
