import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Calendar as CalendarIcon, Clock, User, Mail, Phone, CheckCircle2, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import { PACKAGES } from '../constants';
import { api } from '../lib/api';

export default function Booking() {
  const navigate = useNavigate();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    packageId: 'A',
    notes: '',
    clientId: null as number | null
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bookedDates, setBookedDates] = useState<string[]>([]);

  useEffect(() => {
    // We don't have a direct availability endpoint in our api util yet that returns booked dates, 
    // but we can fetch all appointments and filter or just keep the existing custom fetch for now 
    // if I didn't want to change the backend. 
    // Actually, I'll add availability to the backend if needed or just use appointments.
    api.getBookedDates()
      .then(data => setBookedDates(data.booked || []))
      .catch(() => setBookedDates([]));

    // Pre-fill if logged in
    const storedClient = localStorage.getItem('client_data');
    if (storedClient && localStorage.getItem('client_auth') === 'true') {
      const client = JSON.parse(storedClient);
      setFormData(prev => ({
        ...prev,
        name: client.name || '',
        email: client.email || '',
        phone: client.phone || '',
        clientId: client.id
      }));
    }
  }, []);

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const handlePrevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  const handleNextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));

  const formatDate = (day: number) => {
    const d = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    return d.toISOString().split('T')[0];
  };

  const isDateDisabled = (day: number) => {
    const d = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Past dates
    if (d < today) return true;
    
    // Weekends (0 = Sunday, 6 = Saturday)
    const dayOfWeek = d.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) return true;
    
    // Booked dates
    if (bookedDates.includes(formatDate(day))) return true;
    
    return false;
  };

  const timeSlots = ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      await api.sendAppointmentForm({
        ...formData,
        date: selectedDate,
        time: selectedTime,
        notes: `${formData.notes}${formData.address ? `\nObjektadresse: ${formData.address}` : ''}`
      });
      
      setStep(4);
    } catch (error: any) {
      console.error(error);
      alert(`Fehler bei der Buchung: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="pt-32 pb-24 bg-brand-light min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="font-display text-4xl font-bold text-brand-dark mb-4">
            Besichtigungstermin buchen
          </h1>
          <p className="text-brand-gray">
            Wählen Sie einen passenden Termin für unsere kostenlose technische Besichtigung.
          </p>
        </div>

        {/* Progress Bar */}
        <div className="flex items-center justify-center gap-4 mb-12">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                step >= i ? 'bg-brand-blue text-white' : 'bg-white text-slate-300 border border-slate-200'
              }`}>
                {i}
              </div>
              {i < 3 && <div className={`w-12 h-0.5 ${step > i ? 'bg-brand-blue' : 'bg-slate-200'}`}></div>}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden">
          {step === 1 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="p-8 md:p-12">
              <div className="flex items-center justify-between mb-8">
                <h2 className="font-display text-2xl font-bold flex items-center gap-3">
                  <CalendarIcon className="text-brand-blue" /> Datum wählen
                </h2>
                <div className="flex items-center gap-4">
                  <button onClick={handlePrevMonth} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                    <ChevronLeft size={20} />
                  </button>
                  <span className="font-bold min-w-[120px] text-center">
                    {currentDate.toLocaleString('de-DE', { month: 'long', year: 'numeric' })}
                  </span>
                  <button onClick={handleNextMonth} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                    <ChevronRight size={20} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-2 mb-4">
                {['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map(d => (
                  <div key={d} className="text-center text-xs font-bold text-slate-400 uppercase py-2">{d}</div>
                ))}
                {Array.from({ length: (firstDayOfMonth(currentDate.getFullYear(), currentDate.getMonth()) + 6) % 7 }).map((_, i) => (
                  <div key={`empty-${i}`} />
                ))}
                {Array.from({ length: daysInMonth(currentDate.getFullYear(), currentDate.getMonth()) }).map((_, i) => {
                  const day = i + 1;
                  const dateStr = formatDate(day);
                  const disabled = isDateDisabled(day);
                  return (
                    <button
                      key={day}
                      disabled={disabled}
                      onClick={() => setSelectedDate(dateStr)}
                      className={`aspect-square rounded-xl flex flex-col items-center justify-center text-sm font-bold transition-all ${
                        selectedDate === dateStr 
                          ? 'bg-brand-blue text-white shadow-lg shadow-blue-200' 
                          : disabled 
                            ? 'text-slate-200 cursor-not-allowed' 
                            : 'hover:bg-blue-50 text-brand-dark'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>

              <div className="flex justify-end mt-12">
                <button
                  disabled={!selectedDate}
                  onClick={() => setStep(2)}
                  className="bg-brand-blue text-white px-8 py-4 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-700 transition-all disabled:opacity-50"
                >
                  Weiter zur Uhrzeit <ArrowRight size={18} />
                </button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="p-8 md:p-12">
              <h2 className="font-display text-2xl font-bold flex items-center gap-3 mb-8">
                <Clock className="text-brand-blue" /> Uhrzeit wählen
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {timeSlots.map(time => (
                  <button
                    key={time}
                    onClick={() => setSelectedTime(time)}
                    className={`py-4 rounded-xl font-bold transition-all border-2 ${
                      selectedTime === time 
                        ? 'border-brand-blue bg-blue-50 text-brand-blue' 
                        : 'border-slate-100 hover:border-slate-200 text-brand-gray'
                    }`}
                  >
                    {time} Uhr
                  </button>
                ))}
              </div>
              <div className="flex justify-between mt-12">
                <button onClick={() => setStep(1)} className="text-brand-gray font-bold hover:text-brand-dark transition-colors">
                  Zurück
                </button>
                <button
                  disabled={!selectedTime}
                  onClick={() => setStep(3)}
                  className="bg-brand-blue text-white px-8 py-4 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-700 transition-all disabled:opacity-50"
                >
                  Weiter zu Ihren Daten <ArrowRight size={18} />
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="p-8 md:p-12">
              <h2 className="font-display text-2xl font-bold flex items-center gap-3 mb-8">
                <User className="text-brand-blue" /> Ihre Kontaktdaten
              </h2>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-brand-gray uppercase tracking-widest">Name</label>
                    <input
                      required
                      type="text"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-brand-gray uppercase tracking-widest">E-Mail</label>
                    <input
                      required
                      type="email"
                      value={formData.email}
                      onChange={e => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue transition-all"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-brand-gray uppercase tracking-widest">Telefon</label>
                    <input
                      required
                      type="tel"
                      value={formData.phone}
                      onChange={e => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-brand-gray uppercase tracking-widest">Objektadresse</label>
                    <input
                      required
                      type="text"
                      value={formData.address || ''}
                      onChange={e => setFormData({ ...formData, address: e.target.value })}
                      className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue transition-all"
                      placeholder="Straße, Hausnummer, PLZ, Ort"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-brand-gray uppercase tracking-widest">Gewünschte Dienstleistung / Paket</label>
                    <select
                      value={formData.packageId}
                      onChange={e => setFormData({ ...formData, packageId: e.target.value })}
                      className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue transition-all"
                    >
                      <option value="A">Gebäudereinigung / Stiegenhaus / Treppenhaus (Paket A — Nur Treppen)</option>
                      <option value="B">Gebäudereinigung / Stiegenhaus / Treppenhaus (Paket B — Treppen + Eingang)</option>
                      <option value="C">Gebäudereinigung / Stiegenhaus / Treppenhaus (Paket C — Treppen Komplett)</option>
                      <option value="D">Gebäudereinigung / Stiegenhaus / Treppenhaus (Paket D — Komplettpflege)</option>
                      <option value="private">Private Hausreinigung / Wohnungsreinigung</option>
                      <option value="bnb">Airbnb Reinigung</option>
                      <option value="buero">Büroreinigung</option>
                      <option value="apotheke">Apothekenreinigung</option>
                      <option value="praxis">Praxisreinigung / Klinikreinigung</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-brand-gray uppercase tracking-widest">Anmerkungen (Optional)</label>
                  <textarea
                    value={formData.notes}
                    onChange={e => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue transition-all h-24"
                    placeholder="Besonderheiten, Zugangsinformationen etc."
                  />
                </div>
                <div className="flex justify-between mt-12 pt-8 border-t border-slate-100">
                  <button type="button" onClick={() => setStep(2)} className="text-brand-gray font-bold hover:text-brand-dark transition-colors">
                    Zurück
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-brand-blue text-white px-12 py-4 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-700 transition-all disabled:opacity-50"
                  >
                    {isSubmitting ? 'Wird gebucht...' : 'Termin verbindlich buchen'}
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="p-12 text-center">
              <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8">
                <CheckCircle2 size={40} />
              </div>
              <h2 className="font-display text-3xl font-bold mb-4">
                Termin erfolgreich gebucht!
              </h2>
              <p className="text-brand-gray mb-12 max-w-md mx-auto">
                Wir haben Ihren Termin für den <span className="font-bold text-brand-dark">{new Date(selectedDate!).toLocaleDateString('de-DE')}</span> um <span className="font-bold text-brand-dark">{selectedTime} Uhr</span> bestätigt.
                Eine Bestätigung wurde an <span className="font-bold text-brand-dark">{formData.email}</span> gesendet.
              </p>
              <button
                onClick={() => navigate(`/`)}
                className="bg-brand-dark text-white px-8 py-4 rounded-xl font-bold hover:bg-slate-800 transition-all"
              >
                Zurück zur Startseite
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
