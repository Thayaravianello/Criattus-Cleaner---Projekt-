import React from 'react';
import { motion } from 'motion/react';
import { Gavel, MapPin, Phone, Mail, Info } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { COMPANY_INFO } from '../constants';

export default function Impressum() {
  return (
    <div className="pt-20 bg-brand-light min-h-screen">
      {/* Hero Section */}
      <section className="bg-white py-16 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-blue/10 text-brand-blue text-xs font-bold uppercase tracking-wider mb-6">
              <Gavel size={14} />
              <span>Rechtliches</span>
            </div>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-brand-dark mb-6 tracking-tight">
              Impressum
            </h1>
          </motion.div>
        </div>
      </section>

      {/* Content Section */}
      <section className="py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-100 space-y-10 text-brand-dark">
            
            <section className="space-y-4">
              <h2 className="text-xl font-bold border-b border-slate-100 pb-2">
                Angaben gemäß § 5 TMG
              </h2>
              <div className="text-brand-gray leading-relaxed">
                <p className="font-bold text-brand-dark">{COMPANY_INFO.name}</p>
                <p>{COMPANY_INFO.address.split(',')[0]}</p>
                <p>{COMPANY_INFO.address.split(',')[1].trim()}</p>
                <p>Deutschland</p>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold border-b border-slate-100 pb-2">
                Vertreten durch:
              </h2>
              <p className="text-brand-gray">Nicholas Vianello & Thayara Soares</p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold border-b border-slate-100 pb-2">
                Kontakt
              </h2>
              <div className="space-y-2 text-brand-gray">
                <p className="flex items-center gap-2">
                  <Phone size={16} className="text-brand-blue" />
                  Telefon: {COMPANY_INFO.phone}
                </p>
                <p className="flex items-center gap-2">
                  <Mail size={16} className="text-brand-blue" />
                  E-Mail: <a href={`mailto:${COMPANY_INFO.email}`} className="hover:text-brand-blue transition-colors underline break-all">{COMPANY_INFO.email}</a>
                </p>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold border-b border-slate-100 pb-2">
                Umsatzsteuer-ID
              </h2>
              <p className="text-brand-gray leading-relaxed">
                Umsatzsteuer-Identifikationsnummer gemäß § 27 a Umsatzsteuergesetz:<br />
                <span className="font-bold text-brand-dark">DE460467960</span>
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold border-b border-slate-100 pb-2">
                Steuernummer
              </h2>
              <p className="text-brand-gray leading-relaxed">
                Steuernummer:<br />
                <span className="font-bold text-brand-dark">161/220/05562</span>
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold border-b border-slate-100 pb-2">
                Redaktionell verantwortlich
              </h2>
              <div className="text-brand-gray">
                <p>Nicholas Vianello</p>
                <p>{COMPANY_INFO.address.split(',')[0]}</p>
                <p>{COMPANY_INFO.address.split(',')[1].trim()}</p>
              </div>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold border-b border-slate-100 pb-2">
                EU-Streitschlichtung
              </h2>
              <p className="text-brand-gray text-sm leading-relaxed">
                Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS) bereit: 
                <a href="https://ec.europa.eu/consumers/odr/" target="_blank" rel="noopener noreferrer" className="text-brand-blue hover:underline ml-1">
                  https://ec.europa.eu/consumers/odr/
                </a>.<br />
                Unsere E-Mail-Adresse finden Sie oben im Impressum.
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-xl font-bold border-b border-slate-100 pb-2 text-sm uppercase tracking-wider text-brand-gray">
                Verbraucherstreitbeilegung
              </h2>
              <p className="text-brand-gray text-sm leading-relaxed">
                Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.
              </p>
            </section>

          </div>
        </div>
      </section>
    </div>
  );
}
