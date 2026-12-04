import React from 'react';
import { 
  Printer, FileSpreadsheet, FileDown, CheckCircle, AlertTriangle, Eye, FileText, Download, Building2, User2, MapPin
} from 'lucide-react';
import { FiscalRecord, LangType } from './fiscalTypes';

interface RelatorioElsterProps {
  activeLang: LangType;
  filterMonth: string;
  filterYear: string;
  records: FiscalRecord[];
  onChangeMonth: (m: string) => void;
  onChangeYear: (y: string) => void;
  onExportPDF: () => void;
  onExportCSV: () => void;
  onPrint: () => void;
  onNavigateToTab: (tab: 'lancamentos') => void;
}

export default function RelatorioElster({
  activeLang,
  filterMonth,
  filterYear,
  records,
  onChangeMonth,
  onChangeYear,
  onExportPDF,
  onExportCSV,
  onPrint,
  onNavigateToTab
}: RelatorioElsterProps) {

  const t = {
    PT: {
      title: "Umsatzsteuer-Voranmeldung (ELSTER)",
      subtitle: "Pré-visualização do relatório de declaração de IVA correspondente ao imposto sobre circulação de mercadorias",
      btnUpdate: "Atualizar Prévia",
      cardBrutto: "TOTAL BRUTTO",
      cardNetto: "TOTAL NETTO",
      cardUst19: "UST 19% COBRADO",
      cardRCharge: "TOTAL §13B REVERSE",
      cardZahllast: "UST-ZAHLLAST / SALDO",
      zahllastExplain: "Zahllast representa o imposto bruto a pagar para o Finanzamt após cálculos fiscais de IVA.",
      elsterOfficialHeader: "Umsatzsteuer-Voranmeldung 2026",
      elsterOfficialSubtitle: "Anmeldung über die Umsatzsteuer-Voranmeldung / Direct Submission Helper",
      elsterCompDetails: "1. Finanzamt: Gera (St.-Nr. 161/220/05562) • Soares Ferreira & Vianello GbR",
      elsterSec1: "I. Lieferungen und sonstige Leistungen (steuerpflichtige Umsätze)",
      elsterSec2: "II. Steuerfreie Umsätze mit Vorsteuerabzug",
      elsterSec3: "III. Berechnete Umsatzsteuer-Zahllast (Steuererklärung)",
      elsterField81: "Steuerpflichtige Umsätze zum Steuersatz von 19% (Feld 81)",
      elsterField86: "Steuerpflichtige Umsätze zum Steuersatz von 7% (Feld 86)",
      elsterField21: "Nicht steuerbare sonstige Leistungen (§ 18b Satz 1 Nr. 2 UStG) (Feld 21)",
      elsterField48: "Umsätze, für die eine Steuer nach § 13b Abs. 5 UStG geschuldet wird (Feld 48)",
      elsterZahllastField: "Ermittelte Umsatzsteuer-Zahllast (Feld 83) (Abzuführende Umsatzsteuer)",
      sidebarInvoicesTitle: "Lista de Faturas do Período",
      sidebarInvoicesSub: "Faturas consideradas no relatório fiscal",
      viewAllInvoices: "Ver toda lista detalhada de faturas",
      noFaturas: "Nenhuma fatura lançada neste mês de faturamento.",
      warningPreview: "AVISO: Este modelo representa um rascunho de cálculo pré-visualizado para fins de auditoria interna. A submissão oficial ao sistema ELSTER deve ser realizada separadamente utilizando o seu certificado de identificação eletrônico."
    },
    DE: {
      title: "Umsatzsteuer-Voranmeldung (ELSTER)",
      subtitle: "Vorschau des Umsatzsteuer-Abrechnungsbogens für das Finanzamt Gera",
      btnUpdate: "Vorschau aktualisieren",
      cardBrutto: "GESAMT BRUTTO",
      cardNetto: "GESAMT NETTO",
      cardUst19: "UST. TRADITIONELL (19%)",
      cardRCharge: "UST. REVERSE §13B",
      cardZahllast: "UST-ZAHLLAST (UST-ZHL)",
      zahllastExplain: "Die berechnete Umsatzsteuerzahllast stellt den an das Finanzamt abzuführenden Steuerbetrag dar.",
      elsterOfficialHeader: "Umsatzsteuer-Voranmeldung 2026",
      elsterOfficialSubtitle: "Anmeldung über die Umsatzsteuer-Voranmeldung / Elektronische Steuererklärung",
      elsterCompDetails: "1. Finanzamt: Gera (St.-Nr. 161/220/05562) • Soares Ferreira & Vianello GbR",
      elsterSec1: "I. Lieferungen und sonstige Leistungen (steuerpflichtige Umsätze)",
      elsterSec2: "II. Steuerfreie Umsätze mit Vorsteuerabzug",
      elsterSec3: "III. Berechnete Umsatzsteuer-Zahllast (Zahlsaldo)",
      elsterField81: "Steuerpflichtige Umsätze zum Steuersatz von 19% (Kennzahl 81)",
      elsterField86: "Steuerpflichtige Umsätze zum Steuersatz von 7% (Kennzahl 86)",
      elsterField21: "Nicht steuerbare sonstige Leistungen (§ 18b Satz 1 Nr. 2 UStG) (Kennzahl 21)",
      elsterField48: "Leistungsempfänger als Steuerschuldner (§ 13b Abs. 5 UStG) (Kennzahl 48)",
      elsterZahllastField: "Umsatzsteuer-Zahllast (Vorausforderungsbetrag) (Kennzahl 83)",
      sidebarInvoicesTitle: "Rechnungen im Abrechnungsbereich",
      sidebarInvoicesSub: "In dieser UStVA berücksichtigte Belege",
      viewAllInvoices: "Alle Steuerbuchungen ansehen",
      noFaturas: "Keine erfassten Rechnungen in diesem Buchungszeitraum.",
      warningPreview: "HINWEIS: Diese Vorschau dient internen Abstimmungszwecken. Die tatsächliche Übermittlung an das Finanzamt muss über das Portal Mein ELSTER unter Verwendung Ihres elektronischen Zertifikats erfolgen."
    },
    IT: {
      title: "Dichiarazione IVA (Pre-ELSTER)",
      subtitle: "Bozza di anteprima della liquidazione IVA mensile per il fisco tedesco Finanzamt",
      btnUpdate: "Aggiorna Bozza",
      cardBrutto: "TOTALE LORDO",
      cardNetto: "TOTALE NETTO",
      cardUst19: "IVA RISCOSSA (19%)",
      cardRCharge: "BASE REVERSE §13B",
      cardZahllast: "SALDO IVA DA VERSARE",
      zahllastExplain: "Il debito d'imposta calcolato rappresenta la quota IVA liquida complessiva dovuta all'Erario.",
      elsterOfficialHeader: "Umsatzsteuer-Voranmeldung 2026",
      elsterOfficialSubtitle: "Anmeldung über die Umsatzsteuer-Voranmeldung / Direct Submission Helper",
      elsterCompDetails: "1. Ufficio delle Entrate: Gera (St.-Nr. 161/220/05562) • Soares Ferreira & Vianello GbR",
      elsterSec1: "I. Operazioni imponibili ai fini IVA (fogli di cessione)",
      elsterSec2: "II. Cessioni esenti da tributi diretti",
      elsterSec3: "III. Calcolo del Debito d'Imposta complessivo",
      elsterField81: "Operazioni imponibili con aliquota standard 19% (Feld 81)",
      elsterField86: "Operazioni imponibili con aliquota ridotta 7% (Feld 86)",
      elsterField21: "Operazioni non imponibili intracomunitarie (§ 18b) (Feld 21)",
      elsterField48: "Operazioni in regime di inversione contabile § 13b UStG (Feld 48)",
      elsterZahllastField: "Umsatzsteuer-Zahllast complessiva da versare (Feld 83)",
      sidebarInvoicesTitle: "Ricevute incluse nel periodo",
      sidebarInvoicesSub: "Fatturazioni monitorate per questo calcolo",
      viewAllInvoices: "Visualizza tutte le fatture",
      noFaturas: "Nessuna fattura registrata nel periodo specificato.",
      warningPreview: "AVVERTENZA: Questa schermata rappresenta un calcolo provvisorio interno. La trasmissione fiscale obbligatoria deve essere completata sul portale ufficiale Mein ELSTER con il certificato."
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

  // format helpers
  const formatEuro = (val: number) => {
    return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(val);
  };

  const periodRecords = records.filter(r => {
    const rDate = new Date(r.date);
    const rYear = rDate.getFullYear().toString();
    const rMonth = (rDate.getMonth() + 1).toString().padStart(2, '0');
    return rYear === filterYear && (filterMonth === 'all' || rMonth === filterMonth);
  });

  // Calculate taxes according to fields code 
  const sumBrutto = periodRecords.reduce((acc, r) => acc + r.brutto, 0);
  const sumNetto = periodRecords.reduce((acc, r) => acc + r.netto, 0);

  // Field values 
  const nettoFeld81 = periodRecords.filter(r => r.iva_rate === '19').reduce((acc, r) => acc + r.netto, 0);
  const ivaFeld81 = periodRecords.filter(r => r.iva_rate === '19').reduce((acc, r) => acc + r.iva_amount, 0);

  const nettoFeld86 = periodRecords.filter(r => r.iva_rate === '7').reduce((acc, r) => acc + r.netto, 0);
  const ivaFeld86 = periodRecords.filter(r => r.iva_rate === '7').reduce((acc, r) => acc + r.iva_amount, 0);

  const reverseChargeFeld48 = periodRecords.filter(r => r.iva_rate === '13b').reduce((acc, r) => acc + r.netto, 0);

  const exemptFeld21 = periodRecords.filter(r => r.iva_rate === 'exempt' || r.iva_rate === '0').reduce((acc, r) => acc + r.netto, 0);

  // total zahllast represent total of standard + reduced taxes computed
  const totalZahllast = ivaFeld81 + ivaFeld86;

  return (
    <div className="space-y-8 animate-in fade-in duration-300 font-sans">
      
      {/* Top filter section bar layout */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xs p-6 flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">{t.title}</h2>
          <p className="text-slate-400 text-xs font-bold leading-relaxed">{t.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-2.5 w-full xl:w-auto items-center">
          <div className="flex bg-slate-100 p-1.5 rounded-2xl gap-1">
            <select 
              value={filterMonth}
              onChange={e => onChangeMonth(e.target.value)}
              className="text-xs font-bold bg-white text-slate-800 border-none rounded-xl px-4 py-2 outline-none cursor-pointer"
            >
              {months.map(m => (
                <option key={m.value} value={m.value}>{m.labels[activeLang]}</option>
              ))}
            </select>
            
            <select 
              value={filterYear}
              onChange={e => onChangeYear(e.target.value)}
              className="text-xs font-bold bg-white text-slate-800 border-none rounded-xl px-4 py-2 outline-none cursor-pointer"
            >
              {years.map(y => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <button 
              onClick={onPrint}
              className="p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-xl transition-all"
              title="Print declaration"
            >
              <Printer size={16} />
            </button>
            <button 
              onClick={onExportCSV}
              className="p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-xl transition-all"
              title="Export to Excel"
            >
              <FileSpreadsheet size={16} />
            </button>
            <button 
              onClick={onExportPDF}
              className="px-5 py-2.5 bg-slate-950 hover:bg-slate-850 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-1.5"
            >
              <FileDown size={14} />
              <span>Esportar PDF Oficial</span>
            </button>
          </div>
        </div>
      </div>

      {/* Grid summarizing values */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-inner">
          <span className="text-[9px] font-bold text-slate-400 block">{t.cardBrutto}</span>
          <p className="text-md font-bold text-slate-900 mt-1 font-mono">{formatEuro(sumBrutto)}</p>
        </div>
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-inner">
          <span className="text-[9px] font-bold text-slate-400 block">{t.cardNetto}</span>
          <p className="text-md font-bold text-slate-900 mt-1 font-mono">{formatEuro(sumNetto)}</p>
        </div>
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-inner">
          <span className="text-[9px] font-bold text-slate-400 block">{t.cardUst19}</span>
          <p className="text-md font-bold text-slate-800 mt-1 font-mono">{formatEuro(ivaFeld81)}</p>
        </div>
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-inner">
          <span className="text-[9px] font-bold text-slate-400 block">{t.cardRCharge}</span>
          <p className="text-md font-bold text-slate-800 mt-1 font-mono">{formatEuro(reverseChargeFeld48)}</p>
        </div>
        
        {/* Total Zahllast highlighted box */}
        <div className="bg-indigo-550 border border-indigo-600 rounded-2xl p-5 text-white shadow-md relative overflow-hidden">
          <span className="text-[9px] font-black uppercase tracking-wider text-indigo-200 block">{t.cardZahllast}</span>
          <p className="text-lg font-black mt-1 font-mono">{formatEuro(totalZahllast)}</p>
          <div className="absolute right-0 bottom-0 top-0 w-8 bg-indigo-620 flex items-center justify-center">
            <span className="text-[8px] font-black rotate-90 whitespace-nowrap tracking-widest text-indigo-300">ELSTER</span>
          </div>
        </div>
      </div>

      {/* Main split: ELSTER document frame left side & sidebar invoice listing right side */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Official German pre-declaration Document mockup styled sheet */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-150 shadow-md p-8 space-y-6 relative overflow-hidden" id="official-elster-form">
          
          <div className="flex justify-between items-start border-b-2 border-slate-800 pb-5">
            <div>
              <span className="text-[9px] font-black uppercase text-indigo-800 bg-indigo-50 px-2.5 py-1 rounded-md">MEIN ELSTER ONLINE PREVIEW</span>
              <h1 className="text-xl md:text-2xl font-black text-slate-900 mt-2 tracking-tight">{t.elsterOfficialHeader}</h1>
              <p className="text-[9px] font-bold text-slate-400 mt-0.5">{t.elsterOfficialSubtitle}</p>
            </div>
            
            <div className="text-right space-y-0.5 select-none shrink-0 font-semibold text-[10px] text-slate-500 bg-slate-50 border border-slate-100 p-3 rounded-xl">
              <p>ID: 3415b0d2</p>
              <p>K-No: KM-00609</p>
              <p>St.-Nr: 161/220/05562</p>
            </div>
          </div>

          {/* Subheader info details indicating authority */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[10px] font-bold text-slate-600 bg-slate-50 border border-slate-100 rounded-2xl p-4">
            <div className="space-y-1">
              <span className="text-[8px] text-slate-400 block uppercase">EMITENTE</span>
              <p className="text-slate-900 font-extrabold flex items-center gap-1"><Building2 size={12} /> Soares Ferreira & Vianello GbR</p>
            </div>
            <div className="space-y-1">
              <span className="text-[8px] text-slate-400 block uppercase">ENDEREÇO</span>
              <p className="text-slate-800 flex items-center gap-1"><MapPin size={12} /> Schellingstraße 12, 07548 Gera</p>
            </div>
            <div className="space-y-1">
              <span className="text-[8px] text-slate-400 block uppercase">RESPONSÁVEIS (GF)</span>
              <p className="text-slate-800 flex items-center gap-1"><User2 size={12} /> T. Soares Ferreira / F. Vianello</p>
            </div>
          </div>

          <div className="space-y-5">
            
            {/* Sec 1 */}
            <div className="space-y-3.5">
              <h3 className="text-xs font-black text-slate-800 uppercase bg-slate-100 p-2 rounded-lg tracking-wider">
                {t.elsterSec1}
              </h3>
              
              <div className="space-y-2.5 font-semibold text-xs">
                {/* Feld 81 19% standard VAT */}
                <div className="flex justify-between items-center py-2 border-b border-dashed border-slate-100 hover:bg-slate-50/50 transition px-2">
                  <div className="max-w-[280px] sm:max-w-md">
                    <p className="font-extrabold text-slate-750">{t.elsterField81}</p>
                    <p className="text-[9px] text-slate-400 mt-0.5">Base líquida de incidência: {formatEuro(nettoFeld81)}</p>
                  </div>
                  <div className="text-right font-mono font-bold text-xs text-slate-900">{formatEuro(ivaFeld81)}</div>
                </div>

                {/* Feld 86 7% reduced VAT */}
                <div className="flex justify-between items-center py-2 border-b border-dashed border-slate-100 hover:bg-slate-50/50 transition px-2">
                  <div className="max-w-[280px] sm:max-w-md">
                    <p className="font-extrabold text-slate-755">{t.elsterField86}</p>
                    <p className="text-[9px] text-slate-400 mt-0.5">Base líquida de incidência: {formatEuro(nettoFeld86)}</p>
                  </div>
                  <div className="text-right font-mono font-bold text-xs text-slate-900">{formatEuro(ivaFeld86)}</div>
                </div>
              </div>
            </div>

            {/* Sec 2 */}
            <div className="space-y-3.5">
              <h3 className="text-xs font-black text-slate-800 uppercase bg-slate-100 p-2 rounded-lg tracking-wider">
                {t.elsterSec2}
              </h3>

              <div className="space-y-2.5 font-semibold text-xs divide-y divide-slate-50">
                {/* Feld 21 Exempt and tax-neutral operations */}
                <div className="flex justify-between items-center py-2 hover:bg-slate-50/50 transition px-2">
                  <div>
                    <p className="font-extrabold text-slate-755">{t.elsterField21}</p>
                    <p className="text-[9px] text-slate-400 mt-0.5">Operações não sujeitas a recolhimento tributário no emitente.</p>
                  </div>
                  <div className="text-right font-mono font-bold text-slate-900">{formatEuro(exemptFeld21)}</div>
                </div>

                {/* Feld 48 reverse charge 13b operations */}
                <div className="flex justify-between items-center py-2.5 hover:bg-slate-50/50 transition px-2">
                  <div>
                    <p className="font-extrabold text-slate-755">{t.elsterField48}</p>
                    <p className="text-[9px] text-slate-400 mt-0.5">Leistungsempfänger als Steuerschuldner (§13b UStG - Reverse Charge)</p>
                  </div>
                  <div className="text-right font-mono font-bold text-slate-900">{formatEuro(reverseChargeFeld48)}</div>
                </div>
              </div>
            </div>

            {/* Sec 3 (Final tax summary Feld 83) */}
            <div className="space-y-3.5">
              <h3 className="text-xs font-black text-indigo-900 uppercase bg-indigo-50 p-2.5 rounded-lg tracking-wider">
                {t.elsterSec3}
              </h3>

              <div className="bg-indigo-950 text-white rounded-2xl p-5 flex justify-between items-center relative overflow-hidden">
                <div className="z-10 max-w-[280px] sm:max-w-md">
                  <p className="text-xs font-black tracking-wide uppercase text-indigo-200">{t.elsterZahllastField}</p>
                  <p className="text-[9px] text-indigo-300 mt-1 font-semibold leading-relaxed">{t.zahllastExplain}</p>
                </div>
                <div className="z-10 text-right font-mono font-black text-md xl:text-lg shrink-0">
                  {formatEuro(totalZahllast)}
                </div>
                {/* Subdued design loop absolute mask */}
                <span className="absolute right-[-2.5rem] bottom-[-2.5rem] text-[7.5rem] opacity-[0.03] select-none pointer-events-none font-bold">€</span>
              </div>
            </div>

          </div>

          {/* Warning disclaimer panel styled in mockup */}
          <div className="bg-amber-50 text-amber-950 p-4 rounded-xl border border-amber-100 flex gap-2.5 text-[10px] leading-relaxed font-semibold">
            <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={16} />
            <p className="text-[10px]">{t.warningPreview}</p>
          </div>
        </div>

        {/* Sidebar invoices details */}
        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-xs space-y-4">
          <div className="pb-3 border-b border-slate-50">
            <h3 className="text-xs font-black text-slate-800">{t.sidebarInvoicesTitle}</h3>
            <p className="text-[10px] text-slate-400 font-bold">{t.sidebarInvoicesSub}</p>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {periodRecords.map(invoice => (
              <div key={invoice.id} className="bg-slate-50 hover:bg-slate-100/50 transition border border-slate-100 rounded-xl p-3 flex justify-between items-start text-xs font-semibold gap-2">
                <div className="min-w-0">
                  <p className="font-extrabold text-slate-800 truncate">{invoice.client_name}</p>
                  <div className="flex items-center gap-1.5 text-[9px] text-slate-400 font-bold mt-1">
                    <span className="font-mono text-slate-500">{invoice.invoice_number}</span>
                    <span>•</span>
                    <span>{invoice.date}</span>
                  </div>
                </div>
                
                <div className="text-right font-mono shrink-0">
                  <p className="font-black text-slate-900">{formatEuro(invoice.brutto)}</p>
                  <p className="text-[9px] text-slate-400 leading-none mt-0.5">Net: {formatEuro(invoice.netto)}</p>
                </div>
              </div>
            ))}

            {periodRecords.length === 0 && (
              <div className="p-8 text-center text-[10px] font-bold text-slate-400">{t.noFaturas}</div>
            )}
          </div>

          <button 
            onClick={() => onNavigateToTab('lancamentos')}
            className="w-full py-2.5 border border-slate-200 text-slate-500 hover:text-slate-900 hover:border-slate-350 rounded-xl transition text-[10px] font-black"
          >
            {t.viewAllInvoices}
          </button>
        </div>

      </div>

    </div>
  );
}
