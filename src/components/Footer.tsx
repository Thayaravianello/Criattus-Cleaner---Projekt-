import React from 'react';
import { Link } from 'react-router-dom';
import { COMPANY_INFO } from '../constants';
import { Phone, Mail, MapPin, MessageCircle, Globe } from 'lucide-react';
import { useTranslation } from '../translations';

export default function Footer() {
  const { t } = useTranslation('de');

  const quickLinks = [
    { label: t.common.start, path: '/' },
    { label: t.common.services, path: '/leistungen' },
    { label: t.common.gallery, path: '/vorher-nachher' },
    { label: t.common.service_areas, path: '/einsatzgebiete' },
    { label: t.common.book_appointment, path: '/termin-buchung' },
    { label: t.common.client_portal, path: '/kundenbereich' },
    { label: t.common.quote_btn, path: '/sofort-angebot' },
    { label: t.common.contact, path: '/kontakt' },
  ];

  const legalLinks = [
    { label: t.common.impressum, path: '/impressum' },
    { label: t.common.privacy, path: '/datenschutz' },
  ];

  return (
    <footer className="bg-white border-t border-slate-100 pt-20 pb-10 text-brand-dark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand & Address */}
          <div className="space-y-6">
            <Link to="/" className="flex items-center gap-2">
              <img 
                src={COMPANY_INFO.logo} 
                alt="Criattus Solutions Cleaner" 
                className="h-12 w-auto object-contain" 
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  const parent = e.currentTarget.parentElement;
                  if (parent && !parent.querySelector('.fallback-logo')) {
                    const div = document.createElement('div');
                    div.className = 'fallback-logo flex items-center gap-2';
                    div.innerHTML = `
                      <div class="w-8 h-8 bg-brand-blue rounded flex items-center justify-center text-white">
                        <span class="font-display font-bold">C</span>
                      </div>
                      <span class="font-display font-bold text-xl text-brand-dark">Criattus</span>
                    `;
                    parent.appendChild(div);
                  }
                }}
              />
            </Link>
            <p className="text-brand-gray text-sm leading-relaxed max-w-xs">
              Ihr zuverlässiger Partner für Gebäudereinigung und Hausbetreuung in Gera.
            </p>
            <div className="space-y-3">
              <div className="flex items-start gap-3 text-brand-gray text-sm">
                <MapPin size={18} className="text-brand-blue shrink-0 mt-0.5" />
                <span>{COMPANY_INFO.address}</span>
              </div>
              <div className="flex items-center gap-3 text-brand-gray text-sm">
                <Phone size={18} className="text-brand-blue shrink-0" />
                <span>{COMPANY_INFO.phone}</span>
              </div>
              <div className="flex items-center gap-3 text-brand-gray text-sm">
                <Mail size={18} className="text-brand-blue shrink-0" />
                <span className="break-all text-xs sm:text-sm">{COMPANY_INFO.email}</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-bold text-lg mb-6">Quick Links</h4>
            <ul className="space-y-4">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.path} className="text-brand-gray hover:text-brand-blue transition-colors text-sm">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="font-display font-bold text-lg mb-6">Rechtliches</h4>
            <ul className="space-y-4 mb-8">
              {legalLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.path} className="text-brand-gray hover:text-brand-blue transition-colors text-sm">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <h4 className="font-display font-bold text-lg mb-4">Öffnungszeiten</h4>
            <div className="space-y-2 text-xs text-brand-gray">
              <p><span className="font-bold">Mo - Fr:</span> 08:00 - 18:00 (Service)</p>
              <p><span className="font-bold">Sa - So:</span> Kein Kundenservice</p>
              <p className="text-brand-blue font-bold mt-2 italic">Reinigung: 7 Tage/Woche</p>
            </div>
          </div>

          {/* Interest */}
          <div>
            <h4 className="font-display font-bold text-lg mb-6">Interesse?</h4>
            <p className="text-brand-gray text-sm mb-6">Vereinbaren Sie jetzt einen kostenlosen Besichtigungstermin.</p>
            <div className="space-y-3">
              <Link
                to="/sofort-angebot"
                className="block w-full bg-brand-blue text-white text-center py-4 rounded-xl font-bold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/10"
              >
                {t.common.free_visit}
              </Link>
              <Link
                to="/kontakt"
                className="block w-full bg-slate-50 text-brand-dark text-center py-4 rounded-xl font-bold text-sm hover:bg-slate-100 transition-all"
              >
                {t.common.contact_us}
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-slate-400 text-xs">
            © {new Date().getFullYear()} Criattus Solutions Cleaner. Alle Rechte vorbehalten.
          </p>
          <div className="flex gap-4">
            <Globe size={16} className="text-slate-300" />
          </div>
        </div>
      </div>
    </footer>
  );
}
