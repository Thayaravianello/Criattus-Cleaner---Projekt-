import React from 'react';
import { 
  Building2, TrendingUp, TrendingDown, Clock, AlertTriangle, FileText, Check, FileMinus, ArrowUpRight, ChevronRight, Eye, FileDown, BookOpen, AlertCircle, Sparkles, AlertTriangle as AlertIcon, Info
} from 'lucide-react';
import { FiscalRecord, LangType } from './fiscalTypes';

interface DashboardFiscalProps {
  activeLang: LangType;
  filterMonth: string;
  filterYear: string;
  records: FiscalRecord[];
  onChangeMonth: (m: string) => void;
  onChangeYear: (y: string) => void;
  onExportPDF: () => void;
  onNavigateToTab: (tab: 'lancamentos' | 'novo') => void;
  onEditRecord: (record: FiscalRecord) => void;
  onQuickTogglePaid: (id: string, currentStatus: string) => void;
}

export default function DashboardFiscal({
  activeLang,
  filterMonth,
  filterYear,
  records,
  onChangeMonth,
  onChangeYear,
  onExportPDF,
  onNavigateToTab,
  onEditRecord,
  onQuickTogglePaid
}: DashboardFiscalProps) {

  // Translate labels
  const t = {
    PT: {
      title: "Finanzamt / Elster - Dashboard Fiscal",
      subtitle: "Gestão fiscal, notas de faturamento, IVA apurado e histórico",
      exportPDF: "Exportar PDF do Mês",
      bruttoTitle: "TOTAL BRUTTO",
      nettoTitle: "TOTAL NETTO",
      ivaTitle: "IVA ESTIMADO (19%)",
      rchargeTitle: "§13B REVERSE CHARGE",
      recEntries: "Lançamentos e Rechnungen Recentes",
      viewAll: "Ver todos os lançamentos",
      recentSub: "Últimas faturas lançadas no sistema",
      compareTitle: "Comparativo de Faturamento: Brutto vs Netto",
      alertsTitle: "Alertas Fiscais e Compliance",
      taxQuarter: "IVA Acumulado no Trimestre",
      targetQuarter: "Meta prevista:",
      colDate: "DATA",
      colInvoiceNum: "RECHNUNG-NR",
      colClient: "CLIENTE",
      colType: "TIPO",
      colBrutto: "BRUTTO",
      colStatus: "STATUS",
      colActions: "AÇÕES",
      alertPendingCount: "faturas com liquidação pendente",
      alertNoPdf: "entradas sem comprovante PDF anexado",
      alertUnlinkedClient: "lançamentos sem cliente cadastrado vinculado",
      alertNextReport: "Próxima declaração tributária estimada para o dia 10 do mês seguinte",
      alertEstimatedIva: "IVA apurado para pagamento no período:",
      alertCalculationErr: "lançamentos com diferença/erro de cálculo",
      noRecordsInPeriod: "Nenhum faturamento registrado para o período de faturamento selecionado."
    },
    DE: {
      title: "Finanzamt / Elster - Steuerdashboard",
      subtitle: "Steuerverwaltung, Rechnungen, Umsatzsteuerzahllast und Historie",
      exportPDF: "Monats-PDF exportieren",
      bruttoTitle: "GESAMT BRUTTO",
      nettoTitle: "GESAMT NETTO",
      ivaTitle: "UST-ZAHLLAST ESTIMATED (19%)",
      rchargeTitle: "§13B REVERSE CHARGE",
      recEntries: "Aktuelle Rechnungen",
      viewAll: "Alle Buchungen anzeigen",
      recentSub: "Die letzten im System erfassten Rechnungen",
      compareTitle: "Umsatzvergleich: Brutto vs. Netto",
      alertsTitle: "Steuerrelevante Hinweise & Compliance",
      taxQuarter: "Umsatzsteuer im laufenden Quartal",
      targetQuarter: "Soll-Ziel:",
      colDate: "DATUM",
      colInvoiceNum: "RECHNUNGS-NR",
      colClient: "KUNDE",
      colType: "ART",
      colBrutto: "BRUTTO",
      colStatus: "STATUS",
      colActions: "AKTIONEN",
      alertPendingCount: "Rechnungen mit ausstehender Zahlung",
      alertNoPdf: "Buchungen ohne angehängtes PDF-Dokument",
      alertUnlinkedClient: "Buchungen ohne zugeordneten Systemkunden",
      alertNextReport: "Die nächste Umsatzsteuervoranmeldung ist fällig zum 10. des Folgemonats",
      alertEstimatedIva: "Ermittelte Umsatzsteuerzahllast für diesen Zeitraum:",
      alertCalculationErr: "Buchungen mit mathematischen Berechnungsfehlern",
      noRecordsInPeriod: "Keine Buchungen für den ausgewählten Zeitraum vorhanden."
    },
    IT: {
      title: "Finanzamt / Elster - Dashboard Fiscale",
      subtitle: "Amministrazione fiscale, fatture scambiate, IVA dovuta e riepilogo",
      exportPDF: "Esporta PDF del Mese",
      bruttoTitle: "TOTALE LORDO (BRUTTO)",
      nettoTitle: "TOTALE NETTO (NETTO)",
      ivaTitle: "IVA DOVUTA / APURATO (19%)",
      rchargeTitle: "§13B REVERSE CHARGE",
      recEntries: "Fatture scambiate di recente",
      viewAll: "Mostra tutte le registrazioni",
      recentSub: "Ultime fatture registrate a sistema",
      compareTitle: "Rapporto di Fatturato: Lordo vs Netto",
      alertsTitle: "Avvisi Fiscali e Compliance",
      taxQuarter: "IVA Accumulata nel Trimestre",
      targetQuarter: "Target stimato:",
      colDate: "DATA",
      colInvoiceNum: "FATTURA-NR",
      colClient: "CLIENTE",
      colType: "TIPO",
      colBrutto: "LORDO",
      colStatus: "STATO",
      colActions: "AZIONI",
      alertPendingCount: "fatture in attesa di liquidazione",
      alertNoPdf: "registrazioni prive di documento PDF allegato",
      alertUnlinkedClient: "registrazioni senza cliente anagrafico abbinato",
      alertNextReport: "La prossima pre-dichiarazione fiscale scade il 10 del mese successivo",
      alertEstimatedIva: "IVA determinata per il pagamento in questo periodo:",
      alertCalculationErr: "operazioni con differenze/errori di calcolo",
      noRecordsInPeriod: "Nessun movimento registrato per il periodo di tempo selezionato."
    }
  }[activeLang];

  const months = [
    { value: 'all', labels: { PT: 'Todos os Meses', DE: 'Alle Monate', IT: 'Tutti i Mesi' } },
    { value: '01', labels: { PT: 'Janeiro', DE: 'Januar', IT: 'Gennaio' } },
    { value: '02', labels: { PT: 'Fevereiro', DE: 'Februar', IT: 'Febbraio' } },
    { value: '03', labels: { PT: 'Março', DE: 'März', IT: 'Marzo' } },
    { value: '04', labels: { PT: 'Abril', DE: 'April', IT: 'Aprile' } },
    { value: '05', labels: { PT: 'Maio', DE: 'Mai', IT: 'Maggio' } },
    { value: '06', labels: { PT: 'Junho', DE: 'Juni', IT: 'Giugno' } },
    { value: '07', labels: { PT: 'Julho', DE: 'Juli', IT: 'Luglio' } },
    { value: '08', labels: { PT: 'Agosto', DE: 'August', IT: 'Agosto' } },
    { value: '09', labels: { PT: 'Setembro', DE: 'September', IT: 'Settembre' } },
    { value: '10', labels: { PT: 'Outubro', DE: 'Oktober', IT: 'Ottobre' } },
    { value: '11', labels: { PT: 'Novembro', DE: 'November', IT: 'Novembre' } },
    { value: '12', labels: { PT: 'Dezembro', DE: 'Dezember', IT: 'Dicembre' } }
  ];

  const years = ['2024', '2025', '2026', '2027'];

  // Formatting helpers
  const formatEuro = (value: number) => {
    return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(value);
  };

  const formatDateString = (iso?: string) => {
    if (!iso) return '—';
    const clean = iso.substring(0, 10);
    const parts = clean.split('-');
    return parts.length === 3 ? `${parts[2]}.${parts[1]}.${parts[0]}` : iso;
  };

  // Filter logic
  const filteredRecords = records.filter(r => {
    const rDate = new Date(r.date);
    const rYear = rDate.getFullYear().toString();
    const rMonth = (rDate.getMonth() + 1).toString().padStart(2, '0');

    const matchesYear = rYear === filterYear;
    const matchesMonth = filterMonth === 'all' || rMonth === filterMonth;
    return matchesYear && matchesMonth;
  });

  // Aggregated totals
  const totalBrutto = filteredRecords.reduce((acc, r) => acc + r.brutto, 0);
  const totalNetto = filteredRecords.reduce((acc, r) => acc + r.netto, 0);
  const totalIva19 = filteredRecords.filter(r => r.iva_rate === '19').reduce((acc, r) => acc + r.iva_amount, 0);
  const totalReverseCharge = filteredRecords.filter(r => r.iva_rate === '13b').reduce((acc, r) => acc + r.netto, 0);

  // Dynamic lists of alerts
  const alertingUnpaid = filteredRecords.filter(r => r.status === 'pending' || r.status === 'partial');
  const alertingNoPdf = filteredRecords.filter(r => !r.pdfFileUrl);
  const alertingUnlinked = filteredRecords.filter(r => !r.client_id);
  const alertingCalcError = filteredRecords.filter(r => Math.abs(r.brutto - (r.netto + r.iva_amount)) > 0.05 && r.iva_rate !== '13b' && r.iva_rate !== 'exempt' && r.iva_rate !== '0');

  // Interactive metrics for alerts
  const quarterlyIvaTarget = 8000;
  const currentQuarterAccumulatedIva = records
    .filter(r => {
      const year = r.date.split('-')[0];
      const month = Number(r.date.split('-')[1]);
      if (year !== filterYear) return false;
      // Find current quarter of filterMonth
      const currentMonthNum = filterMonth === 'all' ? new Date().getMonth() + 1 : Number(filterMonth);
      const targetQuarter = Math.floor((currentMonthNum - 1) / 3) + 1;
      const recordQuarter = Math.floor((month - 1) / 3) + 1;
      return recordQuarter === targetQuarter;
    })
    .reduce((acc, r) => acc + r.iva_amount, 0);

  const quarterPercent = Math.min((currentQuarterAccumulatedIva / quarterlyIvaTarget) * 100, 100);

  // SVG chart grouped by the recent 6 months
  const chartMonths = ['06', '07', '08', '09', '10', '11', '12', '01', '02', '03', '04', '05']; // sliding or direct
  const getMonthlyAggregateForChart = () => {
    // Collect the past 6 months up to current filter month
    const targetMonthIndex = filterMonth === 'all' ? 11 : Number(filterMonth) - 1;
    const list: { monthLabel: string; monthVal: string; yearVal: string; brutto: number; netto: number }[] = [];

    for (let i = 5; i >= 0; i--) {
      // Go backwards
      const d = new Date(Number(filterYear), targetMonthIndex - i, 15);
      const mStr = (d.getMonth() + 1).toString().padStart(2, '0');
      const yStr = d.getFullYear().toString();
      
      const monLabelMap = months.find(m => m.value === mStr);
      const label = monLabelMap ? monLabelMap.labels[activeLang].substring(0, 3) : mStr;

      // sum matching
      const periodSums = records.filter(r => {
        const py = r.date.split('-')[0];
        const pm = r.date.split('-')[1];
        return py === yStr && pm === mStr;
      });

      list.push({
        monthLabel: `${label} ${yStr.substring(2)}`,
        monthVal: mStr,
        yearVal: yStr,
        brutto: periodSums.reduce((acc, s) => acc + s.brutto, 0),
        netto: periodSums.reduce((acc, s) => acc + s.netto, 0),
      });
    }
    return list;
  };

  const chartData = getMonthlyAggregateForChart();
  const maxChartVal = Math.max(...chartData.map(c => Math.max(c.brutto, c.netto, 5000)));

  // Pick top 5 invoices ordered by date
  const recentInvoices = [...filteredRecords]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Search selection, entity data overview and month controls */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xs p-6 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
        <div className="space-y-1">
          <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">{t.title}</h2>
          <p className="text-slate-400 text-xs font-bold leading-relaxed">
            Soares Ferreira & Vianello GbR • Steuernummer: 161/220/05562 • USt-IdNr.: DE460467960
          </p>
        </div>

        <div className="flex flex-wrap gap-3 w-full xl:w-auto items-center">
          <div className="flex bg-slate-100 p-1.5 rounded-2xl gap-1">
            <select 
              value={filterMonth}
              onChange={e => onChangeMonth(e.target.value)}
              className="text-xs font-bold bg-white text-slate-800 border-none rounded-xl px-4 py-2 outline-none cursor-pointer focus:ring-1 focus:ring-slate-900"
            >
              {months.map(m => (
                <option key={m.value} value={m.value}>{m.labels[activeLang]}</option>
              ))}
            </select>
            
            <select 
              value={filterYear}
              onChange={e => onChangeYear(e.target.value)}
              className="text-xs font-bold bg-white text-slate-800 border-none rounded-xl px-4 py-2 outline-none cursor-pointer focus:ring-1 focus:ring-slate-900"
            >
              {years.map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          <button 
            onClick={onExportPDF}
            className="px-5 py-3 rounded-2xl bg-indigo-50 text-indigo-700 font-extrabold text-xs hover:bg-indigo-100 transition-all flex items-center gap-1.5"
          >
            <FileDown size={14} />
            <span>{t.exportPDF}</span>
          </button>
        </div>
      </div>

      {/* Grid of four fiscal summary boxes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Brutto Card */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs relative overflow-hidden group">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">{t.bruttoTitle}</span>
          <p className="text-2xl font-black text-slate-900 mt-2 font-mono">{formatEuro(totalBrutto)}</p>
          <div className="text-[10px] text-emerald-500 font-bold mt-2 flex items-center gap-1">
            <TrendingUp size={12} />
            <span>+12.4% {activeLang === 'PT' ? 'vs período anterior' : 'vs Vormonat'}</span>
          </div>
          <div className="absolute top-5 right-5 text-emerald-600/10 bg-emerald-50 p-2.5 rounded-2xl group-hover:scale-105 transition-all">
            <Building2 size={18} />
          </div>
        </div>

        {/* 2. Netto Card */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs relative overflow-hidden group">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">{t.nettoTitle}</span>
          <p className="text-2xl font-black text-slate-900 mt-2 font-mono">{formatEuro(totalNetto)}</p>
          <div className="text-[10px] text-slate-400 font-semibold mt-2.5">
            {activeLang === 'PT' ? 'Faturamento líquido gerado' : 'Netto-Einnahmen ohne MwSt.'}
          </div>
          <div className="absolute top-5 right-5 text-indigo-600/10 bg-indigo-50 p-2.5 rounded-2xl group-hover:scale-105 transition-all">
            <TrendingUp size={18} />
          </div>
        </div>

        {/* 3. Estimativa de IVA */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs relative overflow-hidden group">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">{t.ivaTitle}</span>
          <p className="text-2xl font-black text-indigo-600 mt-2 font-mono">{formatEuro(totalIva19)}</p>
          <div className="text-[10px] text-slate-400 font-semibold mt-2.5">
            {activeLang === 'PT' ? 'Base para Umsatzsteuer' : 'Ermittelter Standardsteuersatz'}
          </div>
          <div className="absolute top-5 right-5 text-indigo-500/10 bg-indigo-50 p-2.5 rounded-2xl group-hover:scale-105 transition-all">
            <FileText size={18} className="text-indigo-600" />
          </div>
        </div>

        {/* 4. §13b Reverse Charge Netto Sum */}
        <div className="bg-white border-y border-r border-l-4 border-slate-100 border-l-amber-500 rounded-3xl p-6 shadow-xs relative overflow-hidden group">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">{t.rchargeTitle}</span>
          <p className="text-2xl font-black text-amber-900 mt-2 font-mono">{formatEuro(totalReverseCharge)}</p>
          <div className="text-[10px] text-amber-600 font-bold mt-2">
            §13b UStG - Reverse Charge
          </div>
          <div className="absolute top-5 right-5 text-amber-500/10 bg-amber-50 p-2.5 rounded-2xl group-hover:scale-105 transition-all">
            <AlertTriangle size={18} className="text-amber-500" />
          </div>
        </div>
      </div>

      {/* Middle row: Comparative chart (Grouped Bar), Compliance alerts list and Quarter stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* SVG group chart */}
        <div className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-xs lg:col-span-2 space-y-4">
          <div>
            <h3 className="text-sm font-black text-slate-800">{t.compareTitle}</h3>
            <p className="text-[11px] text-slate-400 mt-0.5 font-bold">Histórico de faturamento Bruto versus Líquido de 6 meses</p>
          </div>

          <div className="h-64 flex flex-col justify-end pt-6">
            <div className="flex-1 flex justify-around items-end gap-2 border-b border-slate-100 pb-2">
              {chartData.map(c => {
                const bPct = (c.brutto / maxChartVal) * 85;
                const nPct = (c.netto / maxChartVal) * 85;
                return (
                  <div key={c.monthLabel} className="flex flex-col items-center flex-1 max-w-[90px] h-full justify-end group">
                    <div className="flex items-end gap-1.5 w-full h-full relative">
                      {/* Netto Bar */}
                      <div 
                        style={{ height: `${nPct}%` }}
                        title={`Netto: ${formatEuro(c.netto)}`}
                        className="w-1/2 bg-indigo-250 hover:bg-indigo-300 transition-all rounded-t-md"
                      />
                      {/* Brutto Bar */}
                      <div 
                        style={{ height: `${bPct}%` }}
                        title={`Brutto: ${formatEuro(c.brutto)}`}
                        className="w-1/2 bg-slate-950 hover:bg-slate-800 transition-all rounded-t-md"
                      />
                    </div>
                    <span className="text-[9px] font-black text-slate-450 mt-2.5 truncate w-full text-center">{c.monthLabel}</span>
                  </div>
                );
              })}
            </div>
            {/* Chart Legend */}
            <div className="flex gap-4 justify-center items-center pt-3 text-[10px] font-extrabold text-slate-500">
              <div className="flex items-center gap-1.5">
                <span className="inline-block w-2.5 h-2.5 bg-indigo-250 rounded-xs"></span>
                <span>Netto</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="inline-block w-2.5 h-2.5 bg-slate-950 rounded-xs"></span>
                <span>Brutto</span>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic compliance list alerts panel */}
        <div className="space-y-4">
          
          {/* Circular progress loop box for IVA */}
          <div className="bg-white border border-slate-100 rounded-[2rem] p-5 shadow-xs flex items-center justify-between gap-4">
            
            {/* Simple standard inline SVG Ring */}
            <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-100"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="transparent"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-indigo-600 transition-all duration-500"
                  strokeDasharray={`${quarterPercent}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="transparent"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute text-center">
                <span className="text-xs font-black text-slate-900">{quarterPercent.toFixed(0)}%</span>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">{t.taxQuarter}</span>
              <p className="text-md font-black text-indigo-950">{formatEuro(currentQuarterAccumulatedIva)}</p>
              <p className="text-[10px] text-slate-400 font-bold">
                {t.targetQuarter} {formatEuro(quarterlyIvaTarget)}
              </p>
            </div>
          </div>

          {/* Actual Alerts list layout box */}
          <div className="bg-white border border-slate-100 rounded-[2rem] p-5 shadow-xs space-y-4">
            <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-50 pb-3">
              <AlertCircle size={14} className="text-brand-blue" />
              <span>{t.alertsTitle}</span>
            </h3>

            <div className="space-y-3 max-h-52 overflow-y-auto pr-1">
              {/* Alert: next tax report */}
              <div className="bg-slate-50 border border-slate-100 rounded-xl p-3 text-[10px] font-semibold text-slate-600 flex items-start gap-2">
                <Clock className="text-indigo-500 shrink-0 mt-0.5" size={14} />
                <p className="leading-tight">{t.alertNextReport}</p>
              </div>

              {/* Alert estimated tax payout */}
              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3 text-[10px] font-bold text-emerald-800 flex items-start gap-2 animate-pulse">
                <Check className="text-emerald-600 shrink-0 mt-0.5" size={14} />
                <div className="leading-tight">
                  <p>{t.alertEstimatedIva}</p>
                  <p className="font-mono text-emerald-950 text-xs mt-1">{formatEuro(totalIva19)}</p>
                </div>
              </div>

              {/* Unpaid invoices alert indicator */}
              {alertingUnpaid.length > 0 && (
                <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-[10px] font-semibold text-amber-800 flex items-start gap-2">
                  <AlertIcon className="text-amber-500 shrink-0 mt-0.5" size={14} />
                  <p className="leading-tight">{alertingUnpaid.length} {t.alertPendingCount}</p>
                </div>
              )}

              {/* Missing Pdf document attachments */}
              {alertingNoPdf.length > 0 && (
                <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-[10px] font-semibold text-red-800 flex items-start gap-2">
                  <FileMinus className="text-red-500 shrink-0 mt-0.5" size={14} />
                  <p className="leading-tight">{alertingNoPdf.length} {t.alertNoPdf}</p>
                </div>
              )}

              {/* Unlinked Client Records alert */}
              {alertingUnlinked.length > 0 && (
                <div className="bg-red-50 border border-red-100 rounded-xl p-3 text-[10px] font-semibold text-red-800 flex items-start gap-2">
                  <Clock className="text-red-500 shrink-0 mt-0.5" size={14} />
                  <p className="leading-tight">{alertingUnlinked.length} {t.alertUnlinkedClient}</p>
                </div>
              )}

              {/* Mathematical calculation errors alert */}
              {alertingCalcError.length > 0 && (
                <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 text-[10px] font-semibold text-amber-800 flex items-start gap-2">
                  <AlertIcon className="text-amber-500 shrink-0 mt-0.5" size={14} />
                  <p className="leading-tight">{alertingCalcError.length} {t.alertCalculationErr}</p>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Rechnungen list at bottom */}
      <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xs p-6 space-y-4">
        <div className="flex justify-between items-center pb-3 border-b border-slate-50">
          <div>
            <h3 className="text-sm font-black text-slate-800">{t.recEntries}</h3>
            <p className="text-[10px] text-slate-400 font-bold">{t.recentSub}</p>
          </div>
          <button 
            onClick={() => onNavigateToTab('lancamentos')}
            className="text-xs font-black text-brand-blue hover:text-indigo-800 flex items-center gap-1 group"
          >
            <span>{t.viewAll}</span>
            <ChevronRight size={14} className="transform group-hover:translate-x-0.5 transition" />
          </button>
        </div>

        {recentInvoices.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-400 font-semibold">{t.noRecordsInPeriod}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-sans">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] font-black tracking-widest text-slate-400">
                  <th className="py-3 px-4">{t.colDate}</th>
                  <th className="py-3 px-4">{t.colInvoiceNum || "FATURA"}</th>
                  <th className="py-3 px-4">{t.colClient}</th>
                  <th className="py-3 px-4">{t.colType}</th>
                  <th className="py-3 px-4 text-right">{t.colBrutto}</th>
                  <th className="py-3 px-4">{t.colStatus}</th>
                  <th className="py-3 px-4 text-center">{t.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {recentInvoices.map(invoice => (
                  <tr key={invoice.id} className="text-xs hover:bg-slate-50/50 transition">
                    <td className="py-3.5 px-4 font-mono font-medium text-slate-500">{formatDateString(invoice.date)}</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800">{invoice.invoice_number}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">{invoice.client_name}</div>
                      {invoice.client_email_snapshot && <span className="text-[10px] text-slate-400 font-semibold">{invoice.client_email_snapshot}</span>}
                    </td>
                    <td className="py-3.5 px-4 font-bold">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                        invoice.iva_rate === '19' ? 'bg-indigo-50 text-indigo-700' :
                        invoice.iva_rate === '13b' ? 'bg-amber-50 text-amber-700' : 'bg-slate-50 text-slate-600'
                      }`}>
                        {invoice.iva_rate === '13b' ? 'Reverse Charge §13b' : `${invoice.iva_rate}%`}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900">{formatEuro(invoice.brutto)}</td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-block px-2.5- pt-1 pb-1 px-3 rounded-full text-[10px] font-bold ${
                        invoice.status === 'paid' ? 'bg-emerald-50 text-emerald-700 font-extrabold' :
                        invoice.status === 'pending' ? 'bg-red-50 text-red-700 font-extrabold' :
                        invoice.status === 'partial' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {invoice.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-center gap-2">
                        <button 
                          onClick={() => onEditRecord(invoice)}
                          className="p-1 px-2.5 bg-slate-50 text-slate-700 hover:bg-slate-200 rounded-lg text-xs font-bold transition flex items-center gap-1"
                        >
                          <span>{activeLang === 'PT' ? 'Modificar' : 'Edit'}</span>
                        </button>
                        
                        <button 
                          onClick={() => onQuickTogglePaid(invoice.id!, invoice.status)}
                          className={`p-1 px-2 rounded-lg text-[10px] font-black transition-all border ${
                            invoice.status === 'paid' ? 'border-[#34D399]/20 text-emerald-600 bg-emerald-50/50' : 'border-slate-200 text-slate-500'
                          }`}
                        >
                          {invoice.status === 'paid' ? 'PAGO ✓' : activeLang === 'PT' ? 'CONFIRMAR PAGO' : 'MARK PAID'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
export { Info };
