import React, { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { 
  Gift, 
  Sparkles, 
  Check, 
  Send, 
  Award, 
  Heart, 
  ShieldCheck, 
  BookOpen, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  HelpCircle,
  Home,
  Building,
  ArrowRight,
  Loader2
} from 'lucide-react';
import { api } from '../lib/api';

export default function Geschenk() {
  // Recommendation Form State
  const [formData, setFormData] = useState({
    referrerName: '',
    referrerContact: '',
    referredCustomerName: '',
    referredCustomerContact: '',
    cleaningType: 'Private Haushaltsreinigung',
    address: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [referralSuccess, setReferralSuccess] = useState(false);

  // Voucher Checker State
  const [checkCode, setCheckCode] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const [checkResult, setCheckResult] = useState<{
    status: 'valid' | 'used' | 'invalid' | 'inactive' | null;
    message: string;
  }>({ status: null, message: '' });

  const formRef = useRef<HTMLDivElement>(null);

  // Handle Referral Submission
  const handleReferralSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api.sendReferral(formData);
      setReferralSuccess(true);
      setFormData({
        referrerName: '',
        referrerContact: '',
        referredCustomerName: '',
        referredCustomerContact: '',
        cleaningType: 'Private Haushaltsreinigung',
        address: '',
        message: '',
      });
    } catch (error: any) {
      alert('Es gab einen Fehler beim Senden Ihrer Empfehlung. Bitte senden Sie uns eine E-Mail an kontaktcleaner@criattussolution.com.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Voucher Verification
  const handleCheckVoucher = async () => {
    if (!checkCode.trim()) return;
    setIsChecking(true);
    setCheckResult({ status: null, message: '' });
    
    try {
      const response = await api.validateVoucher(checkCode);
      if (response && response.success) {
        setCheckResult({
          status: 'valid',
          message: response.message || 'Ihr Gutschein wurde erfolgreich aktiviert.'
        });
      } else {
        const status = response && response.status ? response.status : 'invalid';
        setCheckResult({
          status,
          message: response.message || 'Dieser Gutschein-Code ist leider ungültig.'
        });
      }
    } catch (error: any) {
      setCheckResult({
        status: 'invalid',
        message: error.message || 'Dieser Gutschein-Code ist leider ungültig.'
      });
    } finally {
      setIsChecking(false);
    }
  };

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="pt-24 md:pt-32 pb-16 md:pb-24 bg-brand-light">
      {/* Hero Section */}
      <section className="relative min-h-[420px] h-[45vh] sm:h-[480px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&q=80&w=2000" 
            alt="Geschenke und Schleifen" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-brand-dark/80"></div>
        </div>
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto text-white">
          <span className="inline-flex items-center gap-2 bg-brand-blue/30 backdrop-blur-md text-brand-accent px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider mb-6 border border-white/10">
            <Gift size={14} className="text-brand-accent" /> Empfehlungsprogramm
          </span>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-display font-bold mb-6 tracking-tight text-white"
          >
            Geschenk für Empfehlungen
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg md:text-xl text-slate-200 leading-relaxed max-w-2xl mx-auto font-light mb-8"
          >
            Empfehlen Sie uns weiter und sichern Sie sich exklusive Vorteile.
          </motion.p>
        </div>
      </section>

      {/* Intro section */}
      <section className="py-12 bg-white border-b border-slate-100">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="text-base sm:text-lg md:text-xl text-brand-dark font-normal leading-relaxed">
            Wenn Sie unseren Reinigungsservice weiterempfehlen und durch Ihre Empfehlung ein neuer Kunde bei uns bucht, bedanken wir uns mit einem persönlichen Geschenk oder Rabatt.
          </p>
        </div>
      </section>

      {/* Benefit Blocks */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
            
            {/* BLOCK 1: Private cleaning and others */}
            <motion.div 
              whileHover={{ y: -5 }}
              className="bg-white p-8 sm:p-10 rounded-3xl shadow-md border border-slate-100 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 bg-blue-50 text-brand-blue rounded-2xl flex items-center justify-center border border-blue-100/50">
                    <Gift className="w-8 h-8" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-brand-blue uppercase tracking-widest block">Für Standard-Leistungen</span>
                    <h3 className="font-display font-bold text-2xl text-brand-dark">1 Stunde Reinigung kostenlos</h3>
                  </div>
                </div>

                <p className="text-brand-gray text-sm leading-relaxed mb-6 font-medium">
                  Für jede erfolgreiche Empfehlung eines neuen Kunden erhalten Sie 1 Stunde Reinigung kostenlos.
                </p>

                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 mb-6">
                  <h4 className="text-xs font-bold text-brand-dark uppercase tracking-widest mb-3 block">Gültig für Empfehlungen in folgenden Bereichen:</h4>
                  <ul className="space-y-2 text-xs text-brand-gray">
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-brand-blue" />
                      <span>Private Haushaltsreinigung</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-brand-blue" />
                      <span>Airbnb-Reinigung</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-brand-blue" />
                      <span>Büroreinigung</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-brand-blue" />
                      <span>Praxis- und Apothekenreinigung</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-brand-blue" />
                      <span>Grundreinigung</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-brand-blue" />
                      <span>Einmalige Reinigungsaufträge</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-brand-blue" />
                      <span>Regelmäßige Reinigung</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 text-[11px] text-brand-gray/90 leading-relaxed italic">
                <strong>Bedingung:</strong> Die kostenlose Stunde wird erst gutgeschrieben, nachdem der empfohlene Neukunde seinen ersten Reinigungstermin gebucht und bezahlt hat.
              </div>
            </motion.div>

            {/* BLOCK 2: Staircase / monthly contracts */}
            <motion.div 
              whileHover={{ y: -5 }}
              className="bg-white p-8 sm:p-10 rounded-3xl shadow-md border border-slate-100 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center border border-amber-100/50">
                    <Sparkles className="w-8 h-8" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-amber-600 uppercase tracking-widest block font-display">Für Verträge & Hausflure</span>
                    <h3 className="font-display font-bold text-2xl text-brand-dark">10% Rabatt im ersten Monat</h3>
                  </div>
                </div>

                <p className="text-brand-gray text-sm leading-relaxed mb-6 font-medium">
                  Wenn durch Ihre Empfehlung ein neuer Vertrag für eine Treppenhausreinigung abgeschlossen wird, erhalten Sie 10% Rabatt auf den ersten Monat.
                </p>

                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 mb-11">
                  <h4 className="text-xs font-bold text-brand-dark uppercase tracking-widest mb-3 block">Gültig für:</h4>
                  <ul className="space-y-2 text-xs text-brand-gray">
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-amber-600" />
                      <span>Hausverwaltungen</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-amber-600" />
                      <span>Mehrfamilienhäuser</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check size={14} className="text-amber-600" />
                      <span>Regelmäßige Treppenhausreinigungen</span>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 text-[11px] text-brand-gray/90 leading-relaxed italic">
                <strong>Bedingung:</strong> Der Rabatt gilt erst nach erfolgreichem Vertragsabschluss mit dem empfohlenen Objekt oder Gebäude.
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-16 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold mb-3 text-brand-dark">So funktioniert es</h2>
            <div className="w-16 h-1 bg-brand-blue mx-auto rounded-full"></div>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center space-y-4">
              <div className="w-12 h-12 bg-blue-50 text-brand-blue rounded-full font-display font-bold text-lg flex items-center justify-center mx-auto border border-blue-100">1</div>
              <h4 className="font-display font-bold text-base">Senden</h4>
              <p className="text-brand-gray text-xs leading-relaxed">
                Sie empfehlen unseren Reinigungsservice an einen neuen Kunden.
              </p>
            </div>
            <div className="text-center space-y-4">
              <div className="w-12 h-12 bg-blue-50 text-brand-blue rounded-full font-display font-bold text-lg flex items-center justify-center mx-auto border border-blue-100">2</div>
              <h4 className="font-display font-bold text-base">Buchen & Bezahlen</h4>
              <p className="text-brand-gray text-xs leading-relaxed">
                Der neue Kunde bucht und bezahlt seinen ersten Reinigungstermin oder schließt einen Vertrag ab.
              </p>
            </div>
            <div className="text-center space-y-4">
              <div className="w-12 h-12 bg-blue-50 text-brand-blue rounded-full font-display font-bold text-lg flex items-center justify-center mx-auto border border-blue-100">3</div>
              <h4 className="font-display font-bold text-base">Aktivierung</h4>
              <p className="text-brand-gray text-xs leading-relaxed">
                Nach erfolgreicher Bestätigung erhalten Sie Ihren persönlichen Gutschein-Code.
              </p>
            </div>
            <div className="text-center space-y-4">
              <div className="w-12 h-12 bg-blue-50 text-brand-blue rounded-full font-display font-bold text-lg flex items-center justify-center mx-auto border border-blue-100">4</div>
              <h4 className="font-display font-bold text-base">Einlösen</h4>
              <p className="text-brand-gray text-xs leading-relaxed">
                Der Gutschein-Code kann beim nächsten Reinigungstermin oder bei der nächsten Rechnung eingelöst werden.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Form & Code Checker section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-16 items-start">
            
            {/* Voucher Code Area (Left) */}
            <div className="lg:col-span-5 space-y-8">
              <div className="bg-white p-8 rounded-3xl shadow-md border border-slate-100">
                <span className="inline-flex items-center gap-1.5 bg-blue-50 text-brand-blue px-3 py-1 rounded-full text-xs font-bold mb-4">
                  <Gift size={12} /> Live-Verifizierung
                </span>
                <h3 className="font-display text-xl sm:text-2xl font-bold mb-2">Persönlicher Gutschein-Code</h3>
                <p className="text-xs text-brand-gray mb-6 leading-relaxed">
                  Überprüfen Sie hier direkt die Gültigkeit Ihres per E-Mail erhaltenen Empfehlungs-Gutscheincodes.
                </p>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-brand-gray uppercase tracking-widest pl-1 mb-2 block">
                      Gutschein-Code eingeben
                    </label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={checkCode}
                        onChange={(e) => setCheckCode(e.target.value)}
                        placeholder="z. B. GESCHENK-2026-AB123"
                        className="flex-1 bg-slate-50 border border-slate-100 rounded-xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-brand-blue uppercase font-mono tracking-wider"
                      />
                      <button 
                        onClick={handleCheckVoucher}
                        disabled={isChecking || !checkCode.trim()}
                        className="bg-brand-dark text-white px-5 py-3.5 rounded-xl font-bold text-sm hover:bg-slate-800 transition-all cursor-pointer font-sans shrink-0 disabled:opacity-50"
                      >
                        {isChecking ? <Loader2 size={16} className="animate-spin" /> : 'Gutschein prüfen'}
                      </button>
                    </div>
                  </div>

                  {/* Operational Verification Banner Outputs */}
                  {checkResult.status !== null && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-4 rounded-xl flex items-start gap-3 text-xs leading-relaxed border ${
                        checkResult.status === 'valid' 
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                          : checkResult.status === 'used'
                          ? 'bg-amber-50 text-amber-800 border-amber-200'
                          : checkResult.status === 'inactive'
                          ? 'bg-blue-50 text-blue-800 border-blue-200'
                          : 'bg-red-50 text-red-800 border-red-200'
                      }`}
                    >
                      {checkResult.status === 'valid' && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />}
                      {checkResult.status === 'used' && <XCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />}
                      {checkResult.status === 'inactive' && <AlertTriangle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />}
                      {checkResult.status === 'invalid' && <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />}
                      
                      <div>
                        {checkResult.message}
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Commercial rules in German */}
              <div className="bg-slate-50 p-8 rounded-3xl border border-slate-200/50">
                <h4 className="font-display font-bold text-brand-dark text-base mb-4 flex items-center gap-2">
                  <ShieldCheck size={16} className="text-brand-blue" /> Wichtige Hinweise
                </h4>
                <ul className="space-y-3.5 text-xs text-brand-gray leading-relaxed">
                  <li className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 bg-brand-blue rounded-full shrink-0 mt-2"></span>
                    <span>Der Gutschein ist erst gültig, nachdem der empfohlene Neukunde seinen ersten Reinigungstermin bezahlt oder einen Vertrag abgeschlossen hat.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 bg-brand-blue rounded-full shrink-0 mt-2"></span>
                    <span>Der Gutschein-Code ist einmalig gültig und kann nicht mehrfach verwendet werden.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 bg-brand-blue rounded-full shrink-0 mt-2"></span>
                    <span>Die kostenlose Stunde wird beim nächsten Reinigungstermin gutgeschrieben.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 bg-brand-blue rounded-full shrink-0 mt-2"></span>
                    <span>Der Rabatt für Treppenhausreinigung gilt nur im ersten Vertragsmonat.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 bg-brand-blue rounded-full shrink-0 mt-2"></span>
                    <span>Der Gutschein ist nicht in bar auszahlbar.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 bg-brand-blue rounded-full shrink-0 mt-2"></span>
                    <span>Pro erfolgreicher Empfehlung wird ein persönlicher Gutschein-Code erstellt.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 bg-brand-blue rounded-full shrink-0 mt-2"></span>
                    <span>Der Gutschein-Code ist nicht übertragbar.</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Recommendation Form (Right) */}
            <div id="recommendation-form" ref={formRef} className="lg:col-span-7 bg-white p-8 sm:p-10 rounded-[2.5rem] shadow-xl border border-slate-100">
              <h3 className="font-display text-2xl font-bold mb-2">Empfehlung senden</h3>
              <p className="text-xs text-brand-gray mb-8">
                Füllen Sie bitte die folgenden Felder aus, um eine professionelle Kundenschonende Empfehlung zu registrieren.
              </p>

              {referralSuccess ? (
                <div className="text-center py-12 space-y-6">
                  <div className="w-16 h-16 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-md border border-emerald-100/50">
                    <Check className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-lg">Empfehlung erfolgreich registriert!</h4>
                    <p className="text-sm text-brand-gray mt-3 leading-relaxed max-w-md mx-auto">
                      Vielen Dank für Ihre Empfehlung. Sobald der empfohlene Neukunde seinen ersten Reinigungstermin bezahlt oder einen Vertrag abgeschlossen hat, erhalten Sie Ihren persönlichen Gutschein-Code.
                    </p>
                  </div>
                  <button
                    onClick={() => setReferralSuccess(false)}
                    className="px-8 py-3.5 bg-brand-blue text-white rounded-xl font-bold shadow-md hover:bg-blue-600 transition-all cursor-pointer text-sm"
                  >
                    Weitere Empfehlung senden
                  </button>
                </div>
              ) : (
                <form onSubmit={handleReferralSubmit} className="space-y-6">
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div>
                      <label className="text-xs font-bold text-brand-dark uppercase tracking-wider pl-1 mb-2 block">
                        Name des empfehlenden Kunden *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.referrerName}
                        onChange={(e) => setFormData({ ...formData, referrerName: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-brand-blue"
                        placeholder="Ihr vollständiger Name"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-brand-dark uppercase tracking-wider pl-1 mb-2 block">
                        E-Mail oder Telefonnummer des empfehlenden Kunden *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.referrerContact}
                        onChange={(e) => setFormData({ ...formData, referrerContact: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-brand-blue"
                        placeholder="Ihre Kontaktdaten für den Code"
                      />
                    </div>
                  </div>

                  <hr className="border-slate-100" />

                  <div className="grid sm:grid-cols-2 gap-6">
                    <div>
                      <label className="text-xs font-bold text-brand-dark uppercase tracking-wider pl-1 mb-2 block">
                        Name des empfohlenen Kunden / Unternehmens *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.referredCustomerName}
                        onChange={(e) => setFormData({ ...formData, referredCustomerName: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-brand-blue"
                        placeholder="Wer soll empfohlen werden?"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-brand-dark uppercase tracking-wider pl-1 mb-2 block">
                        E-Mail oder Telefonnummer des empfohlenen Kunden *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.referredCustomerContact}
                        onChange={(e) => setFormData({ ...formData, referredCustomerContact: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-brand-blue"
                        placeholder="Kontaktdaten der Empfehlung"
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-6">
                    <div>
                      <label className="text-xs font-bold text-brand-dark uppercase tracking-wider pl-1 mb-2 block">
                        Art der gewünschten Reinigung *
                      </label>
                      <select
                        value={formData.cleaningType}
                        onChange={(e) => setFormData({ ...formData, cleaningType: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-brand-blue"
                      >
                        <option value="Private Haushaltsreinigung">Private Haushaltsreinigung</option>
                        <option value="Airbnb-Reinigung">Airbnb-Reinigung</option>
                        <option value="Büroreinigung">Büroreinigung</option>
                        <option value="Praxis- oder Apothekenreinigung">Praxis- oder Apothekenreinigung</option>
                        <option value="Treppenhausreinigung">Treppenhausreinigung</option>
                        <option value="Grundreinigung">Grundreinigung</option>
                        <option value="regelmäßige Reinigung">regelmäßige Reinigung</option>
                        <option value="Sonstiges">Sonstiges</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-brand-dark uppercase tracking-wider pl-1 mb-2 block">
                        Adresse oder Ort des Objekts *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-brand-blue"
                        placeholder="PLZ, Stadt, Straße"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-brand-dark uppercase tracking-wider pl-1 mb-2 block">
                      Nachricht / Bemerkung (Optional)
                    </label>
                    <textarea
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3.5 text-sm focus:ring-2 focus:ring-brand-blue resize-none"
                      placeholder="Ggf. wichtige Zusatzinformationen..."
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4.5 bg-brand-blue text-white rounded-xl font-bold shadow-lg shadow-brand-blue/15 hover:bg-blue-600 transition-all flex items-center justify-center gap-2 cursor-pointer text-sm font-sans"
                  >
                    {isSubmitting ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <>
                        <Send size={15} /> Empfehlung senden
                      </>
                    )}
                  </button>

                  <p className="text-[10px] text-brand-gray/80 text-center leading-relaxed mt-4">
                    Mit dem Absenden erklären Sie sich mit unserer Datenschutzvereinbarung einverstanden. Die Daten werden ausschließlich zur Bearbeitung der Empfehlung verarbeitet.
                  </p>
                </form>
              )}
            </div>

          </div>
        </div>
      </section>

      {/* Dynamic CTA Footer Section */}
      <section className="py-20 bg-brand-dark text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-900/40 via-brand-dark to-brand-dark opacity-50 pointer-events-none"></div>
        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
          <span className="inline-flex items-center gap-2 bg-brand-blue/20 text-brand-accent px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider mb-6 border border-brand-blue/30">
            Sichern Sie sich Ihr Geschenk
          </span>
          <h2 className="text-3xl md:text-5xl font-display font-bold mb-4 tracking-tight">
            Jetzt weiterempfehlen und Geschenk sichern
          </h2>
          <p className="text-sm md:text-base text-slate-300 max-w-xl mx-auto mb-10 leading-relaxed font-light">
            Empfehlen Sie unseren Reinigungsservice und profitieren Sie von exklusiven Vorteilen.
          </p>
          <button
            onClick={scrollToForm}
            className="inline-flex items-center gap-2 px-8 py-4 bg-brand-blue text-white font-bold rounded-xl shadow-lg hover:bg-blue-600 active:scale-[0.98] transition-all cursor-pointer text-sm tracking-wide uppercase"
          >
            Empfehlung senden <ArrowRight size={14} />
          </button>
        </div>
      </section>
    </div>
  );
}
