import React, { useState } from 'react';
import { 
  History, Calendar, TrendingUp, TrendingDown, Layers, HelpCircle, Check, Info, FileSpreadsheet, Building2, User2
} from 'lucide-react';
import { FiscalRecord, LangType } from './fiscalTypes';

interface HistoricoFiscalProps {
  activeLang: LangType;
  records: FiscalRecord[];
  filterYear: string;
  filterMonth: string;
}

export default function HistoricoFiscal({
  activeLang,
  records,
  filterYear,
  filterMonth
}: HistoricoFiscalProps) {

  const t = {
    PT: {
      title: "Histórico e Evolução Tributária",
      subtitle: "Relatórios comparativos trimestrais e histórico consolidado do exercício fiscal",
      quarterlyCard: "Resumo Fiscal do Trimestre",
      compareMom: "Análise Month-over-Month (MoM)",
      compareQoq: "Análise Quarter-over-Quarter (QoQ)",
      compareYoy: "Análise Year-over-Year (YoY)",
      quarterL: "Tri",
      invoicesCount: "Faturas emitidas",
      revenueGross: "Faturamento Bruto",
      revenueNet: "Faturamento Líquido",
      taxIva: "IVA Apurado",
      taxReverse: "§13b Reverse",
      momExplain: "MoM confronta o período atual de faturamento selecionado contra o mês imediato anterior.",
      qoqExplain: "QoQ compara as métricas agregadas do lote de meses do trimestre atual contra o período de meses correspondentes do trimestre anterior.",
      yoyExplain: "YoY compara as métricas acumuladas do ano corrente com o mesmo período do ano fiscal anterior.",
      compActive: "Período Ativo",
      compPrev: "Período Comparador",
      compDiff: "Diferença Absoluta",
      compTrend: "Variação %",
      quarterTitle: "Demonstrativo Consolidado por Trimestre (Competência)",
      noRecords: "Sem lançamentos suficientes cadastrados sob este comparativo fiscal."
    },
    DE: {
      title: "Steuerhistorie & Entwicklung",
      subtitle: "Quartalsvergleiche, historische Werte und konsolidierte Berichte",
      quarterlyCard: "Quartals-Steuerzusammenfassung",
      compareMom: "Month-over-Month Analyse (MoM)",
      compareQoq: "Quarter-over-Quarter Analyse (QoQ)",
      compareYoy: "Year-over-Year Analyse (YoY)",
      quarterL: "Quartal",
      invoicesCount: "Erstellte Rechnungen",
      revenueGross: "Gesamtumsatz Brutto",
      revenueNet: "Gesamtumsatz Netto",
      taxIva: "Ermittelte USt.",
      taxReverse: "§13b Reverse-Charge",
      momExplain: "Die MoM-Analyse vergleicht den laufenden Abrechnungszeitraum mit dem Vormonat.",
      qoqExplain: "Die QoQ-Analyse stellt das aktuelle Quartal dem vorherigen Quartal gegenüber.",
      yoyExplain: "Die YoY-Analyse vergleicht das laufende Geschäftsjahr mit dem Vorjahr.",
      compActive: "Aktueller Zeitraum",
      compPrev: "Vergleichszeitraum",
      compDiff: "Absolute Abweichung",
      compTrend: "Prozentuale Abweichung",
      quarterTitle: "Konsolidierte Quartalsübersicht",
      noRecords: "Keine ausreichenden Belege für diese steuerliche Auswertung vorhanden."
    },
    IT: {
      title: "Storico Fiscale e Andamento",
      subtitle: "Report comparativi trimestrali e andamento consolidato dell'esercizio fiscale",
      quarterlyCard: "Riepilogo Fiscale del Trimestre",
      compareMom: "Analisi Month-over-Month (MoM)",
      compareQoq: "Analisi Quarter-over-Quarter (QoQ)",
      compareYoy: "Analisi Year-over-Year (YoY)",
      quarterL: "Trimestre",
      invoicesCount: "Fatture emesse",
      revenueGross: "Fatturato Lordo",
      revenueNet: "Fatturato Netto",
      taxIva: "IVA Riscontrata",
      taxReverse: "Inversione §13b",
      momExplain: "L'analisi MoM confronta il periodo di fatturazione corrente rispetto al mese precedente.",
      qoqExplain: "L'analisi QoQ confronta le metriche aggregate del trimestre in corso rispetto al trimestre precedente.",
      yoyExplain: "L'analisi YoY confronta le metriche annuali complessive rispetto allo stesso periodo dell'anno scorso.",
      compActive: "Periodo Attivo",
      compPrev: "Periodo di Confronto",
      compDiff: "Differenza Assoluta",
      compTrend: "Variazione %",
      quarterTitle: "Prospetto Consolidato per Trimestri di Competenza",
      noRecords: "Movimenti insufficienti in archivio per completare questo confronto fiscale."
    }
  }[activeLang];

  const formatEuro = (val: number) => {
    return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(val);
  };

  const currentMonthNum = filterMonth === 'all' ? new Date().getMonth() + 1 : Number(filterMonth);
  const currentYearNum = Number(filterYear);

  // --- 1. MONTH OVER MONTH CALCULATION ---
  const getMomMetric = () => {
    const prevMonthNum = currentMonthNum === 1 ? 12 : currentMonthNum - 1;
    const prevYearNum = currentMonthNum === 1 ? currentYearNum - 1 : currentYearNum;

    // Active month sums
    const activeRecs = records.filter(r => {
      const parts = r.date.split('-');
      return Number(parts[0]) === currentYearNum && Number(parts[1]) === currentMonthNum;
    });

    const prevRecs = records.filter(r => {
      const parts = r.date.split('-');
      return Number(parts[0]) === prevYearNum && Number(parts[1]) === prevMonthNum;
    });

    const activeSum = activeRecs.reduce((acc, r) => acc + r.brutto, 0);
    const prevSum = prevRecs.reduce((acc, r) => acc + r.brutto, 0);
    const diff = activeSum - prevSum;
    const pct = prevSum > 0 ? (diff / prevSum) * 100 : 0;

    return { activeSum, prevSum, diff, pct, labelActive: `${currentMonthNum}/${currentYearNum}`, labelPrev: `${prevMonthNum}/${prevYearNum}` };
  };

  // --- 2. QUARTER OVER QUARTER CALCULATION ---
  const getQoqMetric = () => {
    const activeQuarter = Math.floor((currentMonthNum - 1) / 3) + 1;
    const prevQuarter = activeQuarter === 1 ? 4 : activeQuarter - 1;
    const prevYear = activeQuarter === 1 ? currentYearNum - 1 : currentYearNum;

    const quarterMonths = {
      1: [1, 2, 3],
      2: [4, 5, 6],
      3: [7, 8, 9],
      4: [10, 11, 12]
    };

    const activeRecs = records.filter(r => {
      const parts = r.date.split('-');
      const m = Number(parts[1]);
      return Number(parts[0]) === currentYearNum && quarterMonths[activeQuarter as keyof typeof quarterMonths].includes(m);
    });

    const prevRecs = records.filter(r => {
      const parts = r.date.split('-');
      const m = Number(parts[1]);
      return Number(parts[0]) === prevYear && quarterMonths[prevQuarter as keyof typeof quarterMonths].includes(m);
    });

    const activeSum = activeRecs.reduce((acc, r) => acc + r.brutto, 0);
    const prevSum = prevRecs.reduce((acc, r) => acc + r.brutto, 0);
    const diff = activeSum - prevSum;
    const pct = prevSum > 0 ? (diff / prevSum) * 100 : 0;

    return { activeSum, prevSum, diff, pct, labelActive: `Q${activeQuarter} ${currentYearNum}`, labelPrev: `Q${prevQuarter} ${prevYear}` };
  };

  // --- 3. YEAR OVER YEAR CALCULATION ---
  const getYoyMetric = () => {
    const prevYear = currentYearNum - 1;

    const activeRecs = records.filter(r => Number(r.date.split('-')[0]) === currentYearNum);
    const prevRecs = records.filter(r => Number(r.date.split('-')[0]) === prevYear);

    const activeSum = activeRecs.reduce((acc, r) => acc + r.brutto, 0);
    const prevSum = prevRecs.reduce((acc, r) => acc + r.brutto, 0);
    const diff = activeSum - prevSum;
    const pct = prevSum > 0 ? (diff / prevSum) * 100 : 0;

    return { activeSum, prevSum, diff, pct, labelActive: `${currentYearNum}`, labelPrev: `${prevYear}` };
  };

  // --- 4. EXERCÍCIO POR TRIMESTRE TABLE L0AD ---
  const getQuarterlyConsolidated = () => {
    const quarterMap = [
      { q: 1, name: `${t.quarterL} 1 (Jan - Mrz)`, months: [1, 2, 3] },
      { q: 2, name: `${t.quarterL} 2 (Apr - Jun)`, months: [4, 5, 6] },
      { q: 3, name: `${t.quarterL} 3 (Jul - Sep)`, months: [7, 8, 9] },
      { q: 4, name: `${t.quarterL} 4 (Okt - Dez)`, months: [10, 11, 12] }
    ];

    return quarterMap.map(q => {
      const qRecs = records.filter(r => {
        const parts = r.date.split('-');
        return Number(parts[0]) === currentYearNum && q.months.includes(Number(parts[1]));
      });

      return {
        name: q.name,
        count: qRecs.length,
        brutto: qRecs.reduce((acc, r) => acc + r.brutto, 0),
        netto: qRecs.reduce((acc, r) => acc + r.netto, 0),
        iva: qRecs.reduce((acc, r) => acc + r.iva_amount, 0),
        reverse: qRecs.filter(r => r.iva_rate === '13b').reduce((acc, r) => acc + r.netto, 0)
      };
    });
  };

  const mom = getMomMetric();
  const qoq = getQoqMetric();
  const yoy = getYoyMetric();
  const quarterlySummaries = getQuarterlyConsolidated();

  return (
    <div className="space-y-8 animate-in fade-in duration-300 font-sans">
      
      {/* Title section layout */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xs p-6 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
        <div className="space-y-1">
          <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">{t.title}</h2>
          <p className="text-slate-400 text-xs font-bold leading-relaxed">{t.subtitle}</p>
        </div>
      </div>

      {/* Triplet comparison frameworks layouts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Comparison card 1: MoM */}
        <div className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-xs space-y-4">
          <div className="border-b border-slate-50 pb-3 flex justify-between items-center">
            <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest">{t.compareMom}</h4>
            <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded-md font-mono">{mom.labelActive} vs {mom.labelPrev}</span>
          </div>
          <p className="text-[10px] text-slate-400 font-semibold leading-relaxed">{t.momExplain}</p>

          <div className="space-y-2.5 pt-2 font-semibold text-xs">
            <div className="flex justify-between items-center py-1.5 border-b border-dashed border-slate-50">
              <span className="text-slate-450">{t.compActive}</span>
              <span className="font-mono text-slate-900 font-black">{formatEuro(mom.activeSum)}</span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-dashed border-slate-50">
              <span className="text-slate-450">{t.compPrev}</span>
              <span className="font-mono text-slate-500">{formatEuro(mom.prevSum)}</span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-dashed border-slate-50">
              <span className="text-slate-450">{t.compDiff}</span>
              <span className={`font-mono font-bold ${mom.diff >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>{formatEuro(mom.diff)}</span>
            </div>
            <div className="flex justify-between items-center py-1.5">
              <span className="text-slate-450">{t.compTrend}</span>
              <span className={`font-mono text-xs font-black px-2 py-0.5 rounded-md ${mom.pct >= 0 ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'}`}>
                {mom.pct >= 0 ? '+' : ''}{mom.pct.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        {/* Comparison card 2: QoQ */}
        <div className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-xs space-y-4">
          <div className="border-b border-slate-50 pb-3 flex justify-between items-center">
            <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest">{t.compareQoq}</h4>
            <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded-md font-mono">{qoq.labelActive} vs {qoq.labelPrev}</span>
          </div>
          <p className="text-[10px] text-slate-400 font-semibold leading-relaxed">{t.qoqExplain}</p>

          <div className="space-y-2.5 pt-2 font-semibold text-xs">
            <div className="flex justify-between items-center py-1.5 border-b border-dashed border-slate-50">
              <span className="text-slate-450">{t.compActive}</span>
              <span className="font-mono text-slate-900 font-black">{formatEuro(qoq.activeSum)}</span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-dashed border-slate-50">
              <span className="text-slate-450">{t.compPrev}</span>
              <span className="font-mono text-slate-500">{formatEuro(qoq.prevSum)}</span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-dashed border-slate-50">
              <span className="text-slate-450">{t.compDiff}</span>
              <span className={`font-mono font-bold ${qoq.diff >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>{formatEuro(qoq.diff)}</span>
            </div>
            <div className="flex justify-between items-center py-1.5">
              <span className="text-slate-450">{t.compTrend}</span>
              <span className={`font-mono text-xs font-black px-2 py-0.5 rounded-md ${qoq.pct >= 0 ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'}`}>
                {qoq.pct >= 0 ? '+' : ''}{qoq.pct.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        {/* Comparison card 3: YoY */}
        <div className="bg-white border border-slate-100 rounded-[2rem] p-6 shadow-xs space-y-4">
          <div className="border-b border-slate-50 pb-3 flex justify-between items-center">
            <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest">{t.compareYoy}</h4>
            <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded-md font-mono">{yoy.labelActive} vs {yoy.labelPrev}</span>
          </div>
          <p className="text-[10px] text-slate-400 font-semibold leading-relaxed">{t.yoyExplain}</p>

          <div className="space-y-2.5 pt-2 font-semibold text-xs">
            <div className="flex justify-between items-center py-1.5 border-b border-dashed border-slate-50">
              <span className="text-slate-450">{t.compActive}</span>
              <span className="font-mono text-slate-900 font-black">{formatEuro(yoy.activeSum)}</span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-dashed border-slate-50">
              <span className="text-slate-450">{t.compPrev}</span>
              <span className="font-mono text-slate-500">{formatEuro(yoy.prevSum)}</span>
            </div>
            <div className="flex justify-between items-center py-1.5 border-b border-dashed border-slate-50">
              <span className="text-slate-450">{t.compDiff}</span>
              <span className={`font-mono font-bold ${yoy.diff >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>{formatEuro(yoy.diff)}</span>
            </div>
            <div className="flex justify-between items-center py-1.5">
              <span className="text-slate-450">{t.compTrend}</span>
              <span className={`font-mono text-xs font-black px-2 py-0.5 rounded-md ${yoy.pct >= 0 ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'}`}>
                {yoy.pct >= 0 ? '+' : ''}{yoy.pct.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* Consolidated quarter-by-quarter table */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-6 shadow-xs space-y-4">
        <div>
          <h3 className="text-sm font-black text-slate-800">{t.quarterTitle}</h3>
          <p className="text-[10px] text-slate-400 font-medium">Consolidação tributária do ano fiscal de {currentYearNum}</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[10px] font-black tracking-widest text-slate-400 uppercase">
                <th className="py-3 px-4">Trimestre / Competência</th>
                <th className="py-3 px-4 text-center">{t.invoicesCount}</th>
                <th className="py-3 px-4 text-right">{t.revenueGross}</th>
                <th className="py-3 px-4 text-right">{t.revenueNet}</th>
                <th className="py-3 px-4 text-right">{t.taxIva}</th>
                <th className="py-3 px-4 text-right">{t.taxReverse}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-55">
              {quarterlySummaries.map(q => (
                <tr key={q.name} className="text-xs hover:bg-slate-50/50 transition font-semibold">
                  <td className="py-3.5 px-4 text-slate-800 font-extrabold">{q.name}</td>
                  <td className="py-3.5 px-4 text-center font-mono font-bold text-slate-500">{q.count}</td>
                  <td className="py-3.5 px-4 text-right font-mono font-black text-slate-900">{formatEuro(q.brutto)}</td>
                  <td className="py-3.5 px-4 text-right font-mono text-slate-700">{formatEuro(q.netto)}</td>
                  <td className="py-3.5 px-4 text-right font-mono text-indigo-650">{formatEuro(q.iva)}</td>
                  <td className="py-3.5 px-4 text-right font-mono text-amber-650">{formatEuro(q.reverse)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
