import React from 'react';
import { motion } from 'motion/react';
import { Eye, Users, ShieldCheck, Construction, BadgeCheck, ClipboardCheck, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../translations';

export default function About() {
  const { t } = useTranslation('de');

  return (
    <div className="pt-24 md:pt-32 pb-16 md:pb-24 bg-brand-light">
      {/* Hero Section */}
      <section className="relative min-h-[400px] h-[50vh] sm:h-[500px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?auto=format&fit=crop&q=80&w=2000" 
            alt="Frau reinigt Treppenhaus" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-brand-dark/70"></div>
        </div>
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto text-white">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-display font-bold mb-6 tracking-tight"
          >
            Über Criattus Solutions Cleaner
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-slate-200 leading-relaxed font-light mb-10"
          >
            Ihr Partner für erstklassige Gebäudereinigung und Werterhaltung in Gera. Wir bringen Glanz in Ihre Arbeits- und Lebensräume.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Link 
              to="/leistungen"
              className="inline-flex items-center justify-center px-8 py-4 bg-brand-blue text-white font-bold rounded-lg shadow-lg shadow-brand-blue/30 hover:bg-blue-600 transition-all"
            >
              {t.common.view_all}
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Unsere Geschichte Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <img 
                src="/image/thayeniki.png" 
                alt="Cleaning professional" 
                className="rounded-2xl shadow-2xl relative z-10 w-full aspect-[4/5] object-cover"
              />
              <div className="absolute -bottom-6 -right-6 w-48 h-48 bg-brand-blue/10 rounded-2xl -z-0"></div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-brand-blue font-bold tracking-widest uppercase text-sm mb-4 block">Tradition & Moderne</span>
              <h2 className="font-display text-3xl md:text-4xl font-bold mb-6 tracking-tight">Unsere Geschichte</h2>
              <div className="space-y-6 text-brand-gray leading-relaxed">
                <p>
                  Mit tiefen Wurzeln in Gera stehen wir für Beständigkeit und Zuverlässigkeit. Criattus Solutions Cleaner wurde mit der Vision gegründet, die lokale Gebäudepflege auf ein neues Niveau zu heben.
                </p>
                <p>
                  Wir verbinden regionale Verbundenheit mit höchsten deutschen Qualitätsstandards. Seit unserer Gründung sind wir fest in der Region verankert und haben uns durch Präzision, Pünktlichkeit und ein Auge für das Detail einen Namen gemacht.
                </p>
                <p>
                  Heute betreuen wir eine Vielzahl von Objekten – von modernen Bürokomplexen bis hin zu privaten Residenzen – immer mit dem Ziel, den Wert Ihrer Immobilie langfristig zu erhalten.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Mission & Werte Section */}
      <section className="py-24 bg-brand-light">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">Mission & Werte</h2>
            <p className="text-brand-gray max-w-2xl mx-auto">Unser Handeln wird von klaren Prinzipien geleitet, die die Basis für das Vertrauen unserer Kunden bilden.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Eye size={32} />,
                title: 'Transparenz',
                desc: 'Klare Kommunikation und faire Preisgestaltung ohne versteckte Kosten. Wir dokumentieren unsere Arbeit präzise für Sie.'
              },
              {
                icon: <Users size={32} />,
                title: 'Kundenfokus',
                desc: 'Ihre individuellen Bedürfnisse stehen im Mittelpunkt unserer Planung. Wir entwickeln maßgeschneiderte Reinigungskonzepte.'
              },
              {
                icon: <ShieldCheck size={32} />,
                title: 'Qualität',
                desc: 'Einsatz hochwertiger Reinigungsmittel und modernster Technik für langanhaltende Sauberkeit und Hygiene nach deutschen Standards.'
              }
            ].map((value, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow"
              >
                <div className="w-14 h-14 bg-brand-blue/10 text-brand-blue rounded-xl flex items-center justify-center mb-6">
                  {value.icon}
                </div>
                <h3 className="font-display font-bold text-xl mb-3">{value.title}</h3>
                <p className="text-brand-gray text-sm leading-relaxed">
                  {value.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team & Technik Section */}
      <section className="py-24 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="font-display text-3xl md:text-4xl font-bold mb-8">Team & Technik</h2>
              <div className="space-y-8">
                {[
                  {
                    icon: <Construction />,
                    title: 'Modernstes Equipment',
                    desc: 'Wir investieren kontinuierlich in professionelle Maschinen und umweltfreundliche Reinigungsmittel, um beste Ergebnisse zu erzielen.'
                  },
                  {
                    icon: <BadgeCheck />,
                    title: 'Geschultes Fachpersonal',
                    desc: 'Unsere Mitarbeiter sind das Herzstück von Criattus. Regelmäßige Schulungen garantieren Fachkompetenz und Sicherheit bei jedem Einsatz.'
                  },
                  {
                    icon: <ClipboardCheck />,
                    title: 'Zertifizierte Abläufe',
                    desc: 'Strukturierte Prozesse sorgen für eine gleichbleibend hohe Qualität, auf die Sie sich jeden Tag verlassen können.'
                  }
                ].map((item, i) => (
                  <div key={i} className="flex gap-6">
                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-brand-blue flex items-center justify-center text-white">
                      {item.icon}
                    </div>
                    <div>
                      <h4 className="font-bold text-lg mb-2">{item.title}</h4>
                      <p className="text-brand-gray text-sm">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative grid grid-cols-2 gap-4"
            >
              <img 
                src="/image/eingang.png" 
                alt="Cleaning machine" 
                className="rounded-xl shadow-lg"
              />
              <img 
                src="/image/winterreinigung.png" 
                alt="Clean surface" 
                className="rounded-xl shadow-lg mt-8"
              />
              <div className="absolute inset-0 bg-brand-blue/5 -z-10 rounded-3xl transform rotate-3"></div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-brand-blue rounded-[2rem] p-8 md:p-16 text-center text-white relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-black/10 rounded-full -ml-24 -mb-24"></div>
            <div className="relative z-10">
              <h2 className="font-display text-3xl md:text-5xl font-bold mb-8">Bereit, Ihre Umgebung zu verwandeln?</h2>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link 
                  to="/sofort-angebot"
                  className="inline-flex items-center justify-center px-8 py-4 bg-white text-brand-blue font-bold rounded-xl hover:bg-slate-100 transition-colors shadow-xl"
                >
                  {t.common.quote_btn}
                </Link>
                <Link 
                  to="/kontakt"
                  className="inline-flex items-center justify-center px-8 py-4 border-2 border-white/40 text-white font-bold rounded-xl hover:bg-white/10 transition-colors"
                >
                  {t.common.contact_us}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
