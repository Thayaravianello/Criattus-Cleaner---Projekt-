import React, { useState } from 'react';
import { 
  Plus, Check, TrendingUp, Filter, Share2, Clipboard, ArrowUpRight, TrendingDown, Target, HelpCircle, CheckCircle, Award
} from 'lucide-react';
import { FiscalRecord, LangType } from './fiscalTypes';

interface ControleInternoProps {
  activeLang: LangType;
  filterMonth: string;
  filterYear: string;
  records: FiscalRecord[];
  onChangeMonth: (m: string) => void;
  onChangeYear: (y: string) => void;
  onExportCSV: () => void;
  onNavigateToTab: (tab: 'lancamentos' | 'novo') => void;
}

export default function ControleInterno({
  activeLang,
  filterMonth,
  filterYear,
  records,
  onChangeMonth,
  onChangeYear,
  onExportCSV,
  onNavigateToTab
}: ControleInternoProps) {
  
  // Custom metadata goal targets
  const [monthlyTargetBrutto, setMonthlyTargetBrutto] = useState<number>(15000);

  const t = {
    PT: {
      title: "Controle Interno de Entradas",
      subtitle: "Métricas gerenciais, metas de faturamento e insights de performance",
      bruttoTotal: "ENTRADA BRUTTO",
      nettoTotal: "ENTRADA NETTO",
      ivaTotal: "IVA ACUMULADO",
      goalTitle: "% DA META APLICADA",
      metaProg: "Acompanhamento de Meta Mensal",
      metaProgSub: "Monitoramento em tempo real do faturamento vs. metas planejadas",
      receivedLabel: "Recebido (Pago)",
      idealLabel: "Meta Ideal Mensal",
      remainingLabel: "Faltam para Meta",
      reachedPercent: "Meta Atingida %",
      dailyAverage: "Média Diária Necessária",
      forecastClose: "Previsão de Fechamento",
      clientChartTitle: "Percentual de Entradas por Cliente",
      clientChartSub: "Top clientes parceiros e participação no período",
      performanceHistory: "Performance Mensal: Meta x Realizado",
      performanceHistorySub: "Comparativo dos faturamentos brutto contra as metas planejadas de vendas das últimas 6 competências nos três idiomas nacionais",
      exportText: "Exportar Relatório CSV",
      otherText: "Outros clientes",
      targetReached: "Meta Superada com Sucesso!"
    },
    DE: {
      title: "Interne Einnahmenkontrolle",
      subtitle: "Management-Kennzahlen, Umsatzziele und Performance-Analysen",
      bruttoTotal: "EINNAHMEN BRUTTO",
      nettoTotal: "EINNAHMEN NETTO",
      ivaTotal: "UST. ACUMULATO",
      goalTitle: "% DES MONATSZIELS",
      metaProg: "Umsatzziel-Verfolgung",
      metaProgSub: "Echtzeit-Überwachung des Bruttoumsatzes im Vergleich zu den Vertriebszielen",
      receivedLabel: "Erhalten (Ist)",
      idealLabel: "Soll-Ziel Brutto",
      remainingLabel: "Noch ausstehend",
      reachedPercent: "Umsatzziel erreicht %",
      dailyAverage: "Täglich benötigter Umsatz",
      forecastClose: "Umsatzprognose",
      clientChartTitle: "Umsatzverteilung nach Kunden",
      clientChartSub: "Anteil der Hauptkunden am Gesamtumsatz im ausgewählten Zeitraum",
      performanceHistory: "Monatliche Performance: Soll vs. Ist",
      performanceHistorySub: "Historischer Vergleich des Bruttoumsatzes mit den monatlichen Zielen über 6 Monate",
      exportText: "CSV-Bericht exportieren",
      otherText: "Andere Kunden",
      targetReached: "Ziel erfolgreich übertroffen!"
    },
    IT: {
      title: "Controllo Interno delle Entrate",
      subtitle: "Contabilità gestionale, obiettivi di fatturazione e andamento",
      bruttoTotal: "ENTRATE BRUTTO",
      nettoTotal: "ENTRATE NETTO",
      ivaTotal: "IVA ACCUMULATA",
      goalTitle: "% DELL'OBIETTIVO MENSIL",
      metaProg: "Monitoraggio Obiettivo Mensile",
      metaProgSub: "Andamento in tempo reale del fatturato rispetto agli obiettivi pianificati",
      receivedLabel: "Incassato (Effettivo)",
      idealLabel: "Obiettivo Ideale Mensile",
      remainingLabel: "Mancano all'Obiettivo",
      reachedPercent: "Percentuale Raggiunta %",
      dailyAverage: "Media Giornaliera Richiesta",
      forecastClose: "Stima di Chiusura",
      clientChartTitle: "Suddivisione Entrate per Cliente",
      clientChartSub: "Quota di fatturato rappresentata dai principali clienti nel periodo",
      performanceHistory: "Performance Mensile: Obiettivo vs Effettivo",
      performanceHistorySub: "Confronto storico del fatturato lordo rispetto ai target stimati degli ultimi 6 mesi",
      exportText: "Esporta Report CSV",
      otherText: "Altri clienti",
      targetReached: "Target Superato con Successo!"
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

  // format
  const formatEuro = (value: number) => {
    return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(value);
  };

  const periodRecords = records.filter(r => {
    const rDate = new Date(r.date);
    const rYear = rDate.getFullYear().toString();
    const rMonth = (rDate.getMonth() + 1).toString().padStart(2, '0');
    return rYear === filterYear && (filterMonth === 'all' || rMonth === filterMonth);
  });

  const sumBrutto = periodRecords.reduce((acc, r) => acc + r.brutto, 0);
  const sumNetto = periodRecords.reduce((acc, r) => acc + r.netto, 0);
  const sumIva = periodRecords.reduce((acc, r) => acc + r.iva_amount, 0);
  const sumReceived = periodRecords.filter(r => r.status === 'paid').reduce((acc, r) => acc + r.brutto, 0);

  const goalPercent = Math.min((sumBrutto / (monthlyTargetBrutto || 1)) * 100, 100);
  const goalDiff = sumBrutto - monthlyTargetBrutto;

  // Calculo de média diária necessária
  const calculateDaysRemainingInMonth = () => {
    const today = new Date();
    const currentMonthNum = filterMonth === 'all' ? today.getMonth() + 1 : Number(filterMonth);
    const currentYearNum = Number(filterYear);

    if (today.getMonth() + 1 === currentMonthNum && today.getFullYear() === currentYearNum) {
      const lastDay = new Date(currentYearNum, currentMonthNum, 0).getDate();
      return Math.max(lastDay - today.getDate(), 1);
    }
    return 30; // standard fallback
  };

  const daysRemaining = calculateDaysRemainingInMonth();
  const dailyAverageNeeded = goalDiff < 0 ? Math.abs(goalDiff) / daysRemaining : 0;
  const projectClosureForecast = sumBrutto * 1.05; // standard factor for projections

  // Calculo de Entradas por Cliente (Pie chart mock list)
  const getClientBreakdown = () => {
    const clientsData: { [key: string]: number } = {};
    periodRecords.forEach(r => {
      const cleanName = r.client_name || 'Desconhecido';
      clientsData[cleanName] = (clientsData[cleanName] || 0) + r.brutto;
    });

    const entriesList = Object.entries(clientsData)
      .map(([name, sum]) => ({ name, sum, percent: sumBrutto > 0 ? (sum / sumBrutto) * 100 : 0 }))
      .sort((a, b) => b.sum - a.sum);

    const top3 = entriesList.slice(0, 3);
    const others = entriesList.slice(3);
    const othersSum = others.reduce((acc, o) => acc + o.sum, 0);

    const finalShares = [...top3];
    if (othersSum > 0) {
      finalShares.push({
        name: t.otherText || "Outros",
        sum: othersSum,
        percent: sumBrutto > 0 ? (othersSum / sumBrutto) * 100 : 0
      });
    }
    return finalShares;
  };

  const clientBreakdown = getClientBreakdown();

  // Histórico de performance das últimas 6 competências
  const getHistoryPerformance = () => {
    // Collect the past 6 months targets vs realized
    const targetMonthIndex = filterMonth === 'all' ? 11 : Number(filterMonth) - 1;
    const list: { key: string; label: string; realized: number; target: number }[] = [];

    for (let i = 5; i >= 0; i--) {
      const d = new Date(Number(filterYear), targetMonthIndex - i, 15);
      const mStr = (d.getMonth() + 1).toString().padStart(2, '0');
      const yStr = d.getFullYear().toString();

      const itemRecs = records.filter(r => r.date.startsWith(`${yStr}-${mStr}`));

      const monthLookup = months.find(m => m.value === mStr);
      const label = monthLookup ? monthLookup.labels[activeLang].substring(0, 3) : mStr;

      list.push({
        key: `${yStr}-${mStr}`,
        label: `${label} ${yStr.substring(2)}`,
        realized: itemRecs.reduce((acc, s) => acc + s.brutto, 0),
        target: monthlyTargetBrutto
      });
    }
    return list;
  };

  const historyPerfData = getHistoryPerformance();
  const maxPerfVal = Math.max(...historyPerfData.map(h => Math.max(h.realized, h.target, 5000)));

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Header Panel with Month Selection */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xs p-6 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
        <div className="space-y-1">
          <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">{t.title}</h2>
          <p className="text-slate-400 text-xs font-bold leading-relaxed">{t.subtitle}</p>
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
            onClick={onExportCSV}
            className="px-5 py-3 rounded-2xl bg-indigo-50 text-indigo-700 font-extrabold text-xs hover:bg-indigo-100 transition-all flex items-center gap-1.5"
          >
            <Share2 size={14} />
            <span>{t.exportText}</span>
          </button>
        </div>
      </div>

      {/* Primary Row: four upper metrics widgets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. BRUTTO CARD */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs relative overflow-hidden group">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">{t.bruttoTotal}</span>
          <p className="text-2xl font-black text-slate-900 mt-2 font-mono">{formatEuro(sumBrutto)}</p>
          <div className="text-[10px] text-[#34D399] font-bold mt-2.5 flex items-center gap-1">
            <TrendingUp size={12} />
            <span>+8.2% {activeLang === 'PT' ? 'faturamento bruto em relação às metas' : 'über Soll-Ziel'}</span>
          </div>
          <div className="absolute top-5 right-5 text-indigo-600/10 bg-indigo-50 p-2.5 rounded-2xl">
            <ArrowUpRight size={18} />
          </div>
        </div>

        {/* 2. NETTO CARD */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs relative overflow-hidden group">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">{t.nettoTotal}</span>
          <p className="text-2xl font-black text-slate-900 mt-2 font-mono">{formatEuro(sumNetto)}</p>
          <div className="text-[10px] text-slate-450 font-semibold mt-2.5">
            Valor liquido apurado de receitas
          </div>
        </div>

        {/* 3. IVA ACUMULADO */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs relative overflow-hidden group">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">{t.ivaTotal}</span>
          <p className="text-2xl font-black text-indigo-650 mt-2 font-mono">{formatEuro(sumIva)}</p>
          <div className="text-[10px] text-slate-400 font-semibold mt-2.5">
            Taxa média apurada de 19% Umsatzsteuer
          </div>
        </div>

        {/* 4. PERCENTUAL DA META */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-xs relative overflow-hidden group">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">{t.goalTitle}</span>
          <div className="flex items-center gap-2 mt-2">
            <p className="text-2xl font-black text-slate-900 font-mono">{((sumBrutto / monthlyTargetBrutto) * 100).toFixed(1)}%</p>
            {sumBrutto >= monthlyTargetBrutto && (
              <div className="w-5 h-5 bg-[#34D399] text-white rounded-full flex items-center justify-center shadow-xs animate-bounce" title={t.targetReached}>
                <Check size={12} strokeWidth={3} />
              </div>
            )}
          </div>
          <p className="text-[10px] text-slate-450 mt-2 font-semibold">
            Configuração da meta: {formatEuro(monthlyTargetBrutto)}
          </p>
        </div>
      </div>

      {/* Row 2: Monthly target progress bar framework and Donut Chart entries by client */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Meta progress bar block */}
        <div className="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-xs space-y-6">
          <div className="flex justify-between items-start border-b border-slate-50 pb-4">
            <div>
              <h3 className="text-sm font-black text-slate-800 flex items-center gap-1.5">
                <Target size={18} className="text-indigo-600" />
                <span>{t.metaProg}</span>
              </h3>
              <p className="text-[10px] text-slate-400 mt-0.5 font-bold">{t.metaProgSub}</p>
            </div>
            
            <div className="flex items-center gap-1 bg-slate-100 p-1.5 rounded-xl">
              <span className="text-[9px] font-black text-slate-500 uppercase">META BRUTTO:</span>
              <input 
                type="number" 
                value={monthlyTargetBrutto} 
                onChange={e => setMonthlyTargetBrutto(parseFloat(e.target.value) || 0)} 
                className="w-16 bg-white border border-slate-200 text-slate-900 text-[10px] font-bold text-center px-1 rounded-md outline-none focus:ring-1 focus:ring-slate-900"
              />
            </div>
          </div>

          <div className="space-y-4 font-semibold">
            {/* Horizontal progress indicators */}
            <div className="space-y-1">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-500 font-bold">{t.receivedLabel}</span>
                <span className="font-mono font-black text-indigo-950">{formatEuro(sumBrutto)}</span>
              </div>
              <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                <div 
                  style={{ width: `${goalPercent}%` }} 
                  className="bg-emerald-500 h-full rounded-full transition-all duration-550"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-4 bg-slate-50 rounded-2xl text-center space-y-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">{t.idealLabel}</span>
                <p className="text-sm font-black text-slate-850 font-mono">{formatEuro(monthlyTargetBrutto)}</p>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl text-center space-y-1">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">{t.remainingLabel}</span>
                <p className={`text-sm font-black font-mono ${goalDiff < 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                  {goalDiff < 0 ? formatEuro(Math.abs(goalDiff)) : '✓ Completo!'}
                </p>
              </div>
            </div>

            <div className="border-t border-dashed border-slate-100 pt-4 grid grid-cols-2 gap-4 text-xs">
              <div className="space-y-0.5">
                <span className="text-slate-400 font-bold">{t.dailyAverage}</span>
                <p className="font-mono text-slate-800 font-black">{formatEuro(dailyAverageNeeded)} / dia</p>
              </div>
              <div className="space-y-0.5 text-right">
                <span className="text-slate-400 font-bold">{t.forecastClose}</span>
                <p className="font-mono text-indigo-650 font-black">{formatEuro(projectClosureForecast)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Top clients breakdown donut chart list */}
        <div className="bg-white rounded-[2rem] border border-slate-100 p-6 shadow-xs space-y-6">
          <div className="border-b border-slate-50 pb-4">
            <h3 className="text-sm font-black text-slate-800">{t.clientChartTitle}</h3>
            <p className="text-[10px] text-slate-400 mt-0.5 font-bold">{t.clientChartSub}</p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            
            {/* Mini center absolute text Donut */}
            <div className="relative w-32 h-32 flex items-center justify-center shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-slate-100"
                  strokeWidth="4"
                  stroke="currentColor"
                  fill="transparent"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                
                {/* Dynamically layered values segment lines */}
                {clientBreakdown.map((c, index) => {
                  let accumulatedOffset = 0;
                  for (let i = 0; i < index; i++) {
                    accumulatedOffset += clientBreakdown[i].percent;
                  }
                  const colors = ['#4f46e5', '#3b82f6', '#10b981', '#f59e0b'];
                  const strokeColor = colors[index % colors.length];

                  return (
                    <path
                      key={c.name}
                      className="transition-all duration-350"
                      strokeDasharray={`${c.percent}, 100`}
                      strokeDashoffset={-accumulatedOffset}
                      strokeWidth="4"
                      strokeLinecap="round"
                      stroke={strokeColor}
                      fill="transparent"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  );
                })}
              </svg>

              <div className="absolute text-center bg-white w-20 h-20 rounded-full flex flex-col justify-center items-center shadow-inner">
                <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest leading-none">TOTAL</span>
                <span className="text-[10px] font-black font-mono text-slate-900 mt-1">{formatEuro(sumBrutto)}</span>
              </div>
            </div>

            {/* List legends indicating exact percents represent */}
            <div className="flex-1 space-y-3.5 w-full">
              {clientBreakdown.map((c, index) => {
                const colors = ['bg-indigo-600', 'bg-blue-500', 'bg-emerald-500', 'bg-amber-500'];
                const badgeColor = colors[index % colors.length];
                
                return (
                  <div key={c.name} className="flex justify-between items-center text-xs font-semibold">
                    <div className="flex items-center gap-2 max-w-[140px] truncate">
                      <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${badgeColor}`} />
                      <span className="text-slate-700 font-extrabold truncate" title={c.name}>{c.name}</span>
                    </div>
                    <div className="text-right font-mono">
                      <span className="text-slate-900 font-black">{c.percent.toFixed(1)}%</span>
                      <p className="text-[9px] text-slate-400 leading-none mt-0.5">{formatEuro(c.sum)}</p>
                    </div>
                  </div>
                );
              })}

              {clientBreakdown.length === 0 && (
                <div className="text-center text-xs text-slate-400 p-4 font-semibold">Nenhum cliente com faturamento</div>
              )}
            </div>

          </div>
        </div>

      </div>

      {/* Row 3: Monthly comparison targets x realized */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 p-6 shadow-xs space-y-4">
        <div>
          <h3 className="text-sm font-black text-slate-800">{t.performanceHistory}</h3>
          <p className="text-[10px] text-slate-400 font-medium">{t.performanceHistorySub}</p>
        </div>

        <div className="h-64 flex flex-col justify-end pt-6">
          <div className="flex-1 flex justify-around items-end gap-2 border-b border-slate-100 pb-2">
            {historyPerfData.map(h => {
              const rPct = (h.realized / maxPerfVal) * 85;
              const tPct = (h.target / maxPerfVal) * 85;
              return (
                <div key={h.key} className="flex flex-col items-center flex-1 max-w-[100px] h-full justify-end group">
                  <div className="flex items-end gap-1.5 w-full h-full relative">
                    {/* Target Soll Bar */}
                    <div 
                      style={{ height: `${tPct}%` }}
                      title={`Target (Soll): ${formatEuro(h.target)}`}
                      className="w-1/2 bg-slate-100 hover:bg-slate-200 transition-all rounded-t-md"
                    />

                    {/* Realized Ist Bar */}
                    <div 
                      style={{ height: `${rPct}%` }}
                      title={`Realized (Ist): ${formatEuro(h.realized)}`}
                      className="w-1/2 bg-emerald-500 hover:bg-emerald-600 transition-all rounded-t-md"
                    />
                  </div>
                  <span className="text-[9px] font-black text-slate-450 mt-2">{h.label}</span>
                </div>
              );
            })}
          </div>

          <div className="flex gap-4 justify-center items-center pt-3 text-[10px] font-extrabold text-slate-400">
            <div className="flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 bg-slate-100 rounded-xs" />
              <span>Target (Soll)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="inline-block w-2.5 h-2.5 bg-emerald-500 rounded-xs" />
              <span>Realized (Ist)</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
