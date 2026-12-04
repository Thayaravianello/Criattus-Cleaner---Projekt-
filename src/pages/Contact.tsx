import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Phone, 
  Mail, 
  MapPin, 
  MessageCircle, 
  Calendar, 
  Send, 
  Clock, 
  ShieldCheck,
  ArrowRight,
  Loader2
} from 'lucide-react';
import { useParams, Link } from 'react-router-dom';
import { COMPANY_INFO } from '../constants';
import { useTranslation } from '../translations';
import { api } from '../lib/api';

export default function Contact() {
  const { t } = useTranslation('de');
  const [isSubmittingBooking, setIsSubmittingBooking] = useState(false);
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);

  const [bookingForm, setBookingForm] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    date: '',
    time: 'Vormittags (08:00 - 12:00)'
  });

  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingBooking(true);
    try {
      await api.sendAppointmentForm({
        name: bookingForm.name,
        phone: bookingForm.phone,
        email: bookingForm.email,
        date: bookingForm.date,
        time: bookingForm.time,
        packageId: 'Besichtigung',
        notes: `Objektadresse: ${bookingForm.address}`
      });
      
      alert('Vielen Dank! Ihre Besichtigungsanfrage wurde gesendet. Wir melden uns in Kürze zur Bestätigung.');
      setBookingForm({ name: '', email: '', phone: '', address: '', date: '', time: 'Vormittags (08:00 - 12:00)' });
    } catch (error: any) {
      alert('Es gab einen Fehler beim Senden Ihrer Anfrage. Bitte versuchen Sie es später erneut.');
    } finally {
      setIsSubmittingBooking(false);
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingContact(true);
    try {
      await api.sendContactForm(contactForm);
      alert('Vielen Dank für Ihre Nachricht! Wir werden uns in Kürze bei Ihnen melden.');
      setContactForm({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      alert('Es gab einen Fehler beim Senden Ihrer Nachricht. Bitte versuchen Sie es später erneut.');
    } finally {
      setIsSubmittingContact(false);
    }
  };

  return (
    <div className="pt-20 bg-brand-light min-h-screen">
      {/* Hero Section */}
      <section className="bg-white py-16 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl"
          >
            <h1 className="font-display text-4xl md:text-5xl font-bold text-brand-dark mb-6 tracking-tight">
              Kontakt & Buchung
            </h1>
            <p className="text-lg text-brand-gray leading-relaxed">
              Wir sind für Sie da – professionell, zuverlässig und schnell. Wählen Sie den für Sie bequemsten Weg, uns zu erreichen.
            </p>
          </motion.div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* WhatsApp CTA */}
        <motion.section 
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="mb-16"
        >
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between gap-8 shadow-sm border border-blue-200">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <div className="bg-green-500 text-white rounded-full p-2 flex items-center justify-center">
                  <MessageCircle size={20} />
                </div>
                <span className="text-brand-blue font-bold tracking-wider uppercase text-xs">Schnell & Direkt</span>
              </div>
              <h2 className="font-display text-2xl md:text-3xl font-bold text-brand-dark">Jetzt direkt per WhatsApp chatten</h2>
              <p className="text-brand-gray">Haben Sie eine kurze Frage oder möchten Sie schnell einen Termin anfragen?</p>
            </div>
            <a 
              href={`https://wa.me/${COMPANY_INFO.whatsapp.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-3 bg-[#25D366] hover:bg-[#1ebc57] text-white px-8 py-4 rounded-xl font-bold text-lg transition-all shadow-lg shadow-green-500/20 shrink-0"
            >
              <MessageCircle size={24} />
              WhatsApp Chat starten
            </a>
          </div>
        </motion.section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left Column: Forms */}
          <div className="lg:col-span-7 space-y-16">
            {/* Booking Form */}
            <section id="besichtigung">
              <div className="flex flex-col gap-8">
                <div className="flex items-start gap-4">
                  <div className="bg-brand-blue/10 text-brand-blue rounded-xl p-3 shrink-0 hidden sm:flex">
                    <Calendar size={32} />
                  </div>
                  <div>
                    <h2 className="font-display text-2xl md:text-3xl font-bold text-brand-dark mb-2">
                      Kostenlose Objektbesichtigung
                    </h2>
                    <p className="text-brand-gray">
                      Vereinbaren Sie jetzt einen Termin für eine kostenlose Besichtigung vor Ort. Wir erstellen Ihnen im Anschluss ein unverbindliches Angebot.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleBookingSubmit} className="bg-white rounded-2xl border border-slate-100 p-8 shadow-sm space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-brand-dark uppercase tracking-wider">Name / Firma *</label>
                      <input 
                        type="text" 
                        required 
                        value={bookingForm.name}
                        onChange={e => setBookingForm({...bookingForm, name: e.target.value})}
                        placeholder="Ihr Name"
                        className="w-full bg-brand-light border-slate-200 rounded-xl px-4 py-3 focus:ring-brand-blue focus:border-brand-blue transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-brand-dark uppercase tracking-wider">E-Mail Adresse *</label>
                      <input 
                        type="email" 
                        required 
                        value={bookingForm.email}
                        onChange={e => setBookingForm({...bookingForm, email: e.target.value})}
                        placeholder="ihre@email.de"
                        className="w-full bg-brand-light border-slate-200 rounded-xl px-4 py-3 focus:ring-brand-blue focus:border-brand-blue transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-brand-dark uppercase tracking-wider">Telefonnummer *</label>
                      <input 
                        type="tel" 
                        required 
                        value={bookingForm.phone}
                        onChange={e => setBookingForm({...bookingForm, phone: e.target.value})}
                        placeholder="+49 176 ..."
                        className="w-full bg-brand-light border-slate-200 rounded-xl px-4 py-3 focus:ring-brand-blue focus:border-brand-blue transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-brand-dark uppercase tracking-wider">Adresse des Objekts *</label>
                      <input 
                        type="text" 
                        required 
                        value={bookingForm.address}
                        onChange={e => setBookingForm({...bookingForm, address: e.target.value})}
                        placeholder="Straße, Hausnummer, PLZ, Ort"
                        className="w-full bg-brand-light border-slate-200 rounded-xl px-4 py-3 focus:ring-brand-blue focus:border-brand-blue transition-all"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-brand-dark uppercase tracking-wider">Wunschdatum</label>
                      <input 
                        type="date" 
                        value={bookingForm.date}
                        onChange={e => setBookingForm({...bookingForm, date: e.target.value})}
                        className="w-full bg-brand-light border-slate-200 rounded-xl px-4 py-3 focus:ring-brand-blue focus:border-brand-blue transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-brand-dark uppercase tracking-wider">Uhrzeit (ca.)</label>
                      <select 
                        value={bookingForm.time}
                        onChange={e => setBookingForm({...bookingForm, time: e.target.value})}
                        className="w-full bg-brand-light border-slate-200 rounded-xl px-4 py-3 focus:ring-brand-blue focus:border-brand-blue transition-all"
                      >
                        <option>Vormittags (08:00 - 12:00)</option>
                        <option>Nachmittags (12:00 - 17:00)</option>
                        <option>Abends (ab 17:00)</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 pt-2">
                    <input type="checkbox" id="privacy1" required className="mt-1 rounded border-slate-300 text-brand-blue focus:ring-brand-blue" />
                    <label htmlFor="privacy1" className="text-xs text-brand-gray leading-relaxed">
                      Ich stimme zu, dass meine Angaben zur Kontaktaufnahme und Zuordnung für eventuelle Rückfragen dauerhaft gespeichert werden. Weitere Informationen finden Sie in unserer <Link to={`/datenschutz`} className="text-brand-blue underline">Datenschutzerklärung</Link>.
                    </label>
                  </div>
                  <button 
                    type="submit" 
                    disabled={isSubmittingBooking}
                    className="w-full md:w-auto bg-brand-blue text-white font-bold px-10 py-4 rounded-xl hover:bg-blue-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-200 disabled:opacity-50"
                  >
                    {isSubmittingBooking ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Wird gesendet...
                      </>
                    ) : (
                      <>
                        Termin anfragen <ArrowRight size={18} />
                      </>
                    )}
                  </button>
                </form>
              </div>
            </section>

            <hr className="border-slate-100" />

            {/* General Contact Form */}
            <section id="formular">
              <div className="flex flex-col gap-8">
                <div className="flex items-start gap-4">
                  <div className="bg-brand-blue/10 text-brand-blue rounded-xl p-3 shrink-0 hidden sm:flex">
                    <Mail size={32} />
                  </div>
                  <div>
                    <h2 className="font-display text-2xl md:text-3xl font-bold text-brand-dark mb-2">
                      Allgemeine Anfrage
                    </h2>
                    <p className="text-brand-gray">
                      Sie haben Fragen zu unseren Dienstleistungen oder ein anderes Anliegen? Nutzen Sie unser Kontaktformular.
                    </p>
                  </div>
                </div>

                <form onSubmit={handleContactSubmit} className="bg-white rounded-2xl border border-slate-100 p-8 shadow-sm space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-brand-dark uppercase tracking-wider">Name *</label>
                      <input 
                        type="text" 
                        required 
                        value={contactForm.name}
                        onChange={e => setContactForm({...contactForm, name: e.target.value})}
                        className="w-full bg-brand-light border-slate-200 rounded-xl px-4 py-3 focus:ring-brand-blue focus:border-brand-blue transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-brand-dark uppercase tracking-wider">E-Mail Adresse *</label>
                      <input 
                        type="email" 
                        required 
                        value={contactForm.email}
                        onChange={e => setContactForm({...contactForm, email: e.target.value})}
                        className="w-full bg-brand-light border-slate-200 rounded-xl px-4 py-3 focus:ring-brand-blue focus:border-brand-blue transition-all"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-brand-dark uppercase tracking-wider">Betreff</label>
                    <input 
                      type="text" 
                      value={contactForm.subject}
                      onChange={e => setContactForm({...contactForm, subject: e.target.value})}
                      className="w-full bg-brand-light border-slate-200 rounded-xl px-4 py-3 focus:ring-brand-blue focus:border-brand-blue transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-brand-dark uppercase tracking-wider">Nachricht *</label>
                    <textarea 
                      required 
                      rows={4}
                      value={contactForm.message}
                      onChange={e => setContactForm({...contactForm, message: e.target.value})}
                      className="w-full bg-brand-light border-slate-200 rounded-xl px-4 py-3 focus:ring-brand-blue focus:border-brand-blue transition-all resize-none"
                    ></textarea>
                  </div>
                  <div className="flex items-start gap-3 pt-2">
                    <input type="checkbox" id="privacy2" required className="mt-1 rounded border-slate-300 text-brand-blue focus:ring-brand-blue" />
                    <label htmlFor="privacy2" className="text-xs text-brand-gray leading-relaxed">
                      Ich habe die <Link to={`/datenschutz`} className="text-brand-blue underline">Datenschutzerklärung</Link> zur Kenntnis genommen.
                    </label>
                  </div>
                  <button 
                    type="submit" 
                    disabled={isSubmittingContact}
                    className="w-full md:w-auto bg-brand-dark text-white font-bold px-10 py-4 rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isSubmittingContact ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Wird gesendet...
                      </>
                    ) : (
                      <>
                        Nachricht senden <Send size={18} />
                      </>
                    )}
                  </button>
                </form>
              </div>
            </section>
          </div>

          {/* Right Column: Sidebar Info */}
          <div className="lg:col-span-5 space-y-8">
            <div className="bg-white rounded-3xl border border-slate-100 p-8 shadow-sm space-y-8">
              <h3 className="font-display font-bold text-xl text-brand-dark">Kontaktinformationen</h3>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="bg-brand-blue/10 text-brand-blue p-3 rounded-xl">
                    <Phone size={24} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-brand-gray uppercase tracking-wider mb-1">Telefon</p>
                    <a href={`tel:${COMPANY_INFO.phone}`} className="text-lg font-bold text-brand-dark hover:text-brand-blue transition-colors">
                      {COMPANY_INFO.phone}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="bg-brand-blue/10 text-brand-blue p-3 rounded-xl">
                    <Mail size={24} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-brand-gray uppercase tracking-wider mb-1">E-Mail</p>
                    <a href={`mailto:${COMPANY_INFO.email}`} className="text-base sm:text-lg font-bold text-brand-dark hover:text-brand-blue transition-colors break-all">
                      {COMPANY_INFO.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="bg-brand-blue/10 text-brand-blue p-3 rounded-xl">
                    <MapPin size={24} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-brand-gray uppercase tracking-wider mb-1">Standort</p>
                    <p className="text-lg font-bold text-brand-dark">{COMPANY_INFO.address}</p>
                    <p className="text-xs text-brand-gray">Stadt Gera</p>
                  </div>
                </div>
              </div>

              <hr className="border-slate-100" />

              <div className="space-y-4">
                <h4 className="font-bold text-brand-dark flex items-center gap-2">
                  <Clock size={18} className="text-brand-blue" />
                  Öffnungszeiten
                </h4>
                <div className="space-y-4 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-brand-gray">Kundenservice (Mo - Fr)</span>
                    <span className="font-bold text-brand-dark">08:00 - 18:00</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-brand-gray">Samstag & Sonntag</span>
                    <span className="font-bold text-brand-dark">Kein Kundenservice</span>
                  </div>
                  <div className="pt-4 border-t border-slate-100">
                    <p className="text-xs text-brand-blue font-bold leading-relaxed">
                      * Wir führen Reinigungsarbeiten an 7 Tagen in der Woche durch (Montag bis Sonntag).
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Map Section */}
            <div className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm h-80 relative">
              <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d80514.54247855017!2d12.015695243359375!3d50.87766155!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47a126306e000001%3A0x423666994116790!2sGera!5e0!3m2!1sde!2sde!4v1712755800000!5m2!1sde!2sde" 
                width="100%" 
                height="100%" 
                style={{ border: 0 }} 
                allowFullScreen 
                loading="lazy" 
                referrerPolicy="no-referrer-when-downgrade"
              ></iframe>
            </div>

            {/* Trust Card */}
            <div className="bg-gradient-to-br from-brand-blue to-blue-600 rounded-3xl p-8 text-white shadow-xl">
              <h4 className="font-display font-bold text-xl mb-6">Warum Criattus?</h4>
              <ul className="space-y-4">
                {[
                  'Professionelle Reinigungskräfte',
                  'Transparente Festpreise',
                  '100% Zufriedenheitsgarantie'
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm font-medium">
                    <div className="bg-white/20 rounded-full p-1">
                      <ShieldCheck size={16} />
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
