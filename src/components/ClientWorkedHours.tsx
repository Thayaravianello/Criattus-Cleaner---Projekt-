import React, { useState, useEffect } from 'react';
import { 
  Clock, FileText, Download, Eye, Calendar, DollarSign,
  Briefcase, Image as ImageIcon, CheckCircle, AlertCircle, X, ChevronDown, RefreshCw
} from 'lucide-react';
import { fetchAPI } from '../lib/api';

interface WorkedHour {
  id?: string;
  clientId: string;
  clientName: string;
  serviceType: string;
  serviceDate: string;
  locationName: string;
  address: string;
  quantityUnits: number;
  hoursPerUnit: number;
  totalHours: number;
  hourlyRateNet: number;
  vatRate: number;
  totalNet: number;
  totalVat: number;
  totalGross: number;
  notes: string;
  beforePhotos: string[];
  afterPhotos: string[];
  extraPhotos: string[];
  paymentStatus: string;
}

interface MonthlyHourReport {
  id?: string;
  clientId: string;
  clientName: string;
  month: string;
  year: string;
  totalHours: number;
  totalNet: number;
  totalVat: number;
  totalGross: number;
  reportPdfUrl?: string;
  paymentStatus: string;
  sentToClient: boolean;
}

interface ClientWorkedHoursProps {
  clientId: string;
}

const MONTHS = [
  { value: '01', label: 'Januar' },
  { value: '02', label: 'Februar' },
  { value: '03', label: 'März' },
  { value: '04', label: 'April' },
  { value: '05', label: 'Mai' },
  { value: '06', label: 'Juni' },
  { value: '07', label: 'Juli' },
  { value: '08', label: 'August' },
  { value: '09', label: 'September' },
  { value: '10', label: 'Oktober' },
  { value: '11', label: 'November' },
  { value: '12', label: 'Dezember' }
];

export default function ClientWorkedHours({ clientId }: ClientWorkedHoursProps) {
  const [loading, setLoading] = useState(true);
  const [workedHours, setWorkedHours] = useState<WorkedHour[]>([]);
  const [reports, setReports] = useState<MonthlyHourReport[]>([]);
  const [error, setError] = useState('');

  // Selected filter (Defaults to June 2026 for alignment with other dates)
  const [selectedMonth, setSelectedMonth] = useState('06');
  const [selectedYear, setSelectedYear] = useState('2026');

  // Photo viewer modal
  const [currentPhotosRecord, setCurrentPhotosRecord] = useState<WorkedHour | null>(null);

  useEffect(() => {
    if (clientId) {
      loadClientData();
    }
  }, [clientId]);

  const loadClientData = async () => {
    setLoading(true);
    setError('');
    try {
      // 1. Fetch worked hours logs for client
      const hoursData = await fetchAPI(`/api/client/worked-hours/${clientId}`);
      setWorkedHours(hoursData);

      // 2. Fetch reports
      const reportsData = await fetchAPI(`/api/client/monthly-hours-reports/${clientId}`);
      setReports(reportsData);
    } catch (err: any) {
      setError('Fehler beim Laden der Stundendaten: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Filter current logs based on month & year selection
  const filteredLogs = workedHours.filter(l => {
    if (l.serviceDate) {
      const parts = l.serviceDate.split('-');
      if (parts.length >= 2) {
        return parts[0] === selectedYear && parts[1] === selectedMonth;
      }
    }
    return false;
  });

  // Calculate monthly accumulated values
  const totalHours = filteredLogs.reduce((acc, curr) => acc + curr.totalHours, 0);
  const totalNet = filteredLogs.reduce((acc, curr) => acc + curr.totalNet, 0);
  const totalGross = filteredLogs.reduce((acc, curr) => acc + curr.totalGross, 0);
  
  // Get report for this month if pre-compiled
  const activeReport = reports.find(r => r.month === selectedMonth && r.year === selectedYear);

  return (
    <div id="client_worked_hours_section" className="space-y-6">
      {error && (
        <div className="bg-rose-50 text-rose-600 border border-rose-200 p-4 rounded-xl flex items-center gap-3">
          <AlertCircle size={20} className="shrink-0" />
          <span className="text-sm font-semibold">{error}</span>
        </div>
      )}

      {/* Dynamic Filter selector at the top */}
      <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-bold text-[#0F172A]">Abrechnungszeitraum</h3>
          <p className="text-xs text-slate-400 font-medium mt-0.5">Wählen Sie den Monat aus, um geleistete Stunden und Nachweise anzuzeigen.</p>
        </div>

        <div className="flex items-center gap-2">
          <select
            className="p-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
          >
            {MONTHS.map(m => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>

          <select
            className="p-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
          >
            <option value="2026">2026</option>
            <option value="2027">2027</option>
            <option value="2025">2025</option>
          </select>

          <button
            onClick={loadClientData}
            title="Aktualisieren"
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-all"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Dynamic Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Geleistete Stunden</span>
            <h3 className="text-2xl font-extrabold text-slate-800 mt-1">{totalHours.toFixed(2)} Std.</h3>
          </div>
          <div className="bg-blue-50 p-3 rounded-xl text-blue-600">
            <Clock size={20} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-sans">Nettobetrag</span>
            <h3 className="text-2xl font-extrabold text-slate-800 mt-1">€ {totalNet.toFixed(2)}</h3>
          </div>
          <div className="bg-emerald-50 p-3 rounded-xl text-emerald-600">
            <DollarSign size={20} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-sans">Bruttobetrag</span>
            <h3 className="text-2xl font-extrabold text-[#0077ff] mt-1">€ {totalGross.toFixed(2)}</h3>
            <span className="text-[9px] text-slate-400 font-medium">inkl. 19% MwSt.</span>
          </div>
          <div className="bg-sky-50 p-3 rounded-xl text-sky-600">
            <DollarSign size={20} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Zahlungsstatus</span>
            <div>
              <span className={`inline-block mt-2 text-xs font-bold p-1 px-3 rounded-full ${
                (activeReport?.paymentStatus === 'Pago' || (filteredLogs.length > 0 && filteredLogs.every(l => l.paymentStatus === 'Pago')))
                  ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                  : (filteredLogs.some(l => l.paymentStatus === 'Pago') ? 'bg-amber-50 text-amber-600 border border-amber-100' : 'bg-rose-50 text-rose-600 border border-rose-100')
              }`}>
                {(() => {
                  const rawStatus = activeReport?.paymentStatus || (filteredLogs.every(l => l.paymentStatus === 'Pago') ? 'Pago' : (filteredLogs.some(l => l.paymentStatus === 'Pago') ? 'Teilweise' : 'Aberto'));
                  if (rawStatus === 'Pago' || rawStatus === 'Bezahlt') return 'Bezahlt';
                  if (rawStatus === 'Pendente' || rawStatus === 'Teilweise') return 'Teilweise Bezahlt';
                  if (rawStatus === 'Em revisão') return 'In Prüfung';
                  return 'Offen';
                })()}
              </span>
            </div>
          </div>
          <div className="bg-amber-50 p-3 rounded-xl text-amber-600">
            <CheckCircle size={20} />
          </div>
        </div>

      </div>

      {/* Main Grid: Details or PDF download */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: PDF Document of current month */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#0F172A] font-display flex items-center gap-2">
              <FileText size={16} className="text-blue-600" /> Monatlicher Bericht
            </h4>
            
            <p className="text-xs text-slate-500 font-medium">
              Hier können Sie den offiziell vom Administrator freigegebenen monatlichen Abrechnungsbericht als PDF herunterladen.
            </p>

            {activeReport?.reportPdfUrl ? (
              <div className="pt-2 text-center">
                <a
                  href={activeReport.reportPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-xl text-xs transition-all shadow-md shadow-blue-600/10"
                >
                  <Download size={14} /> Bericht PDF Herunterladen
                </a>
              </div>
            ) : (
              <div className="p-4 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center">
                <p className="text-[10px] font-semibold text-slate-400">
                  Noch kein PDF-Bericht freigegeben.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right column: Main Daily Work list with Photo galleria */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#0F172A] font-display">
              Tägliche Leistungsnachweise
            </h4>

            {filteredLogs.length === 0 ? (
              <div className="p-12 border border-dashed border-slate-200 rounded-2xl text-center space-y-2">
                <Clock className="mx-auto text-slate-300" size={32} />
                <p className="text-xs font-bold text-slate-400">Keine Einträge für diesen Monat.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredLogs.map(l => (
                  <div key={l.id} className="p-4 bg-slate-50/70 hover:bg-slate-50 rounded-2xl border border-slate-100/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-extrabold bg-blue-600/10 text-brand-blue rounded-lg p-0.5 px-2 uppercase">
                          {l.serviceType}
                        </span>
                        <span className="text-xs font-extrabold text-slate-700">
                          {l.serviceDate.split('-').reverse().join('.')}
                        </span>
                      </div>
                      
                      {l.locationName && (
                        <p className="text-xs font-bold text-slate-600">
                          Einheit: <span className="font-medium text-slate-500">{l.locationName}</span>
                        </p>
                      )}

                      <p className="text-[10px] font-bold text-slate-400 uppercase">
                        {l.quantityUnits} Einheiten x {l.hoursPerUnit} Std. = <span className="text-slate-800">{l.totalHours} Stunden gesamt</span>
                      </p>

                      {l.notes && (
                        <p className="text-[11px] text-slate-400 italic font-medium">
                          &quot;{l.notes}&quot;
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-4 shrink-0 justify-between sm:justify-end">
                      <div className="text-right">
                        <span className="text-[9px] font-bold text-slate-400 uppercase block">Endbetrag</span>
                        <span className="text-sm font-extrabold text-slate-800">€ {l.totalGross.toFixed(2)}</span>
                      </div>

                      {((l.beforePhotos || []).length > 0 || (l.afterPhotos || []).length > 0 || (l.extraPhotos || []).length > 0) ? (
                        <button
                          onClick={() => setCurrentPhotosRecord(l)}
                          className="p-2 px-3.5 bg-white border border-slate-200 hover:bg-slate-50 text-blue-600 text-xs font-bold rounded-xl transition-all shadow-xs inline-flex items-center gap-1.5"
                          title="Fotonachweise anzeigen"
                        >
                          <ImageIcon size={14} /> Fotos ({(l.beforePhotos || []).length + (l.afterPhotos || []).length + (l.extraPhotos || []).length})
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-300 italic">Keine Fotos</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Picture Viewer Modal */}
      {currentPhotosRecord && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl border border-slate-100 max-w-3xl w-full p-6 space-y-4 shadow-2xl relative">
            <button
              onClick={() => setCurrentPhotosRecord(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600"
            >
              <X size={20} />
            </button>

            <h3 className="text-lg font-bold font-display text-slate-800">Nachweise des Services</h3>
            <p className="text-xs text-slate-400 uppercase font-bold tracking-wide">
              {currentPhotosRecord.serviceType} vom {currentPhotosRecord.serviceDate.split('-').reverse().join('.')}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-h-96 overflow-y-auto pr-1">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase border-b border-slate-100 pb-1 mb-2">Vorher</p>
                {(currentPhotosRecord.beforePhotos || []).length === 0 ? (
                  <p className="text-[10px] text-slate-400 italic">Keine Fotos</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {(currentPhotosRecord.beforePhotos || []).map((p, i) => (
                      <a href={p} target="_blank" rel="noreferrer" key={i} className="block rounded-lg overflow-hidden border border-slate-200 bg-slate-100 h-20">
                        <img src={p} className="w-full h-full object-cover hover:scale-105 transition-transform" />
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <p className="text-xs font-bold text-slate-500 uppercase border-b border-slate-100 pb-1 mb-2">Nachher</p>
                {(currentPhotosRecord.afterPhotos || []).length === 0 ? (
                  <p className="text-[10px] text-slate-400 italic">Keine Fotos</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {(currentPhotosRecord.afterPhotos || []).map((p, i) => (
                      <a href={p} target="_blank" rel="noreferrer" key={i} className="block rounded-lg overflow-hidden border border-slate-200 bg-slate-100 h-20">
                        <img src={p} className="w-full h-full object-cover hover:scale-105 transition-transform" />
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <p className="text-xs font-bold text-slate-500 uppercase border-b border-slate-100 pb-1 mb-2">Extra</p>
                {(currentPhotosRecord.extraPhotos || []).length === 0 ? (
                  <p className="text-[10px] text-slate-400 italic">Keine Fotos</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {(currentPhotosRecord.extraPhotos || []).map((p, i) => (
                      <a href={p} target="_blank" rel="noreferrer" key={i} className="block rounded-lg overflow-hidden border border-slate-200 bg-slate-100 h-20">
                        <img src={p} className="w-full h-full object-cover hover:scale-105 transition-transform" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
