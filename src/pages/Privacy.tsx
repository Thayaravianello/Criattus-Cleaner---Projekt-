import React from 'react';
import { motion } from 'motion/react';
import { Shield, Lock, Eye, FileText, Info } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { COMPANY_INFO } from '../constants';

export default function Privacy() {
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
              <Shield size={14} />
              <span>Rechtliches</span>
            </div>
            <h1 className="font-display text-4xl md:text-5xl font-bold text-brand-dark mb-6 tracking-tight">
              Datenschutzerklärung
            </h1>
            <p className="text-lg text-brand-gray leading-relaxed">
              Informationen über die Verarbeitung Ihrer personenbezogenen Daten beim Besuch unserer Website.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Content Section */}
      <section className="py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-100 space-y-12 text-brand-dark">
            
            {/* 1. Datenschutz auf einen Blick */}
            <section>
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <span className="bg-brand-blue/10 text-brand-blue w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">1</span>
                Datenschutz auf einen Blick
              </h2>
              <div className="space-y-4 text-brand-gray leading-relaxed">
                <h3 className="text-lg font-bold text-brand-dark">Allgemeine Hinweise</h3>
                <p>
                  Die folgenden Hinweise geben einen einfachen Überblick darüber, was mit Ihren personenbezogenen Daten passiert, wenn Sie diese Website besuchen. Personenbezogene Daten sind alle Daten, mit denen Sie persönlich identifiziert werden können.
                </p>
                <h3 className="text-lg font-bold text-brand-dark">Datenerfassung auf dieser Website</h3>
                <p>
                  <strong>Wer ist verantwortlich für die Datenerfassung auf dieser Website?</strong><br />
                  Die Datenverarbeitung auf dieser Website erfolgt durch den Websitebetreiber. Dessen Kontaktdaten können Sie dem Abschnitt „Hinweis zur Verantwortlichen Stelle“ in dieser Datenschutzerklärung entnehmen.
                </p>
                <p>
                  <strong>Wie erfassen wir Ihre Daten?</strong><br />
                  Ihre Daten werden zum einen dadurch erhoben, dass Sie uns diese mitteilen. Hierbei kann es sich z. B. um Daten handeln, die Sie in ein Kontaktformular eingeben oder uns per WhatsApp senden.
                </p>
                <p>
                  Andere Daten werden automatisch oder nach Ihrer Einwilligung beim Besuch der Website durch unsere IT-Systeme erfasst. Das sind vor allem technische Daten (z. B. Internetbrowser, Betriebssystem oder Uhrzeit des Seitenaufrufs).
                </p>
              </div>
            </section>

            <hr className="border-slate-100" />

            {/* 2. Hosting */}
            <section>
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <span className="bg-brand-blue/10 text-brand-blue w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">2</span>
                Hosting und CDN
              </h2>
              <div className="space-y-4 text-brand-gray leading-relaxed">
                <h3 className="text-lg font-bold text-brand-dark">Externes Hosting</h3>
                <p>
                  Diese Website wird bei einem externen Dienstleister gehostet (Hoster). Die personenbezogenen Daten, die auf dieser Website erfasst werden, werden auf den Servern des Hosters gespeichert.
                </p>
                <p>
                  Das externe Hosting erfolgt zum Zwecke der Vertragserfüllung gegenüber unseren potenziellen und bestehenden Kunden (Art. 6 Abs. 1 lit. b DSGVO) und im Interesse einer sicheren, schnellen und effizienten Bereitstellung unseres Online-Angebots durch einen professionellen Anbieter.
                </p>
              </div>
            </section>

            <hr className="border-slate-100" />

            {/* 3. Allgemeine Hinweise */}
            <section>
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <span className="bg-brand-blue/10 text-brand-blue w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">3</span>
                Allgemeine Hinweise und Pflichtinformationen
              </h2>
              <div className="space-y-4 text-brand-gray leading-relaxed">
                <h3 className="text-lg font-bold text-brand-dark">Hinweis zur verantwortlichen Stelle</h3>
                <p>
                  Die verantwortliche Stelle für die Datenverarbeitung auf dieser Website ist:<br /><br />
                  <strong>{COMPANY_INFO.name}</strong><br />
                  {COMPANY_INFO.address}<br /><br />
                  Telefon: {COMPANY_INFO.phone}<br />
                  E-Mail: {COMPANY_INFO.email}
                </p>
                <h3 className="text-lg font-bold text-brand-dark">Widerruf Ihrer Einwilligung zur Datenverarbeitung</h3>
                <p>
                  Viele Datenverarbeitungsvorgänge sind nur mit Ihrer ausdrücklichen Einwilligung möglich. Sie können eine bereits erteilte Einwilligung jederzeit widerrufen. Die Rechtmäßigkeit der bis zum Widerruf erfolgten Datenverarbeitung bleibt vom Widerruf unberührt.
                </p>
              </div>
            </section>

            <hr className="border-slate-100" />

            {/* 4. Datenerfassung */}
            <section>
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
                <span className="bg-brand-blue/10 text-brand-blue w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">4</span>
                Datenerfassung auf dieser Website
              </h2>
              <div className="space-y-4 text-brand-gray leading-relaxed">
                <h3 className="text-lg font-bold text-brand-dark">Kontaktformular</h3>
                <p>
                  Wenn Sie uns per Kontaktformular Anfragen zukommen lassen, werden Ihre Angaben aus dem Anfrageformular inklusive der von Ihnen dort angegebenen Kontaktdaten zwecks Bearbeitung der Anfrage und für den Fall von Anschlussfragen bei uns gespeichert.
                </p>
                <h3 className="text-lg font-bold text-brand-dark">Anfrage per E-Mail, Telefon oder WhatsApp</h3>
                <p>
                  Wenn Sie uns per E-Mail, Telefon oder WhatsApp kontaktieren, wird Ihre Anfrage inklusive aller daraus hervorgehenden personenbezogenen Daten (Name, Anfrage) zum Zwecke der Bearbeitung Ihres Anliegens bei uns gespeichert und verarbeitet.
                </p>
              </div>
            </section>

            <div className="pt-8 border-t border-slate-100">
              <p className="text-xs text-brand-gray italic">Stand: Februar 2026</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
