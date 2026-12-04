import React, { useState } from 'react';
import { 
  Plus, Edit2, Trash2, Copy, Search, Filter, RefreshCw, FileText, CheckCircle, Eye, Download, Info, Trash, AlertTriangle, Check
} from 'lucide-react';
import { FiscalRecord, Client, LangType } from './fiscalTypes';

interface LancamentosTabelaProps {
  activeLang: LangType;
  records: FiscalRecord[];
  clients: Client[];
  onAddNew: () => void;
  onEdit: (record: FiscalRecord) => void;
  onDelete: (id: string) => Promise<void>;
  onDuplicate: (record: FiscalRecord) => Promise<void>;
  onUpdateStatus: (id: string, newStatus: FiscalRecord['status']) => Promise<void>;
  onRemovePdf: (id: string) => Promise<void>;
  filterMonth: string;
  filterYear: string;
  onChangeMonth: (m: string) => void;
  onChangeYear: (y: string) => void;
}

export default function LancamentosTabela({
  activeLang,
  records,
  clients,
  onAddNew,
  onEdit,
  onDelete,
  onDuplicate,
  onUpdateStatus,
  onRemovePdf,
  filterMonth,
  filterYear,
  onChangeMonth,
  onChangeYear
}: LancamentosTabelaProps) {

  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterClient, setFilterClient] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterRate, setFilterRate] = useState<string>('all');
  const [filterPay, setFilterPay] = useState<string>('all');
  const [filterHasPdf, setFilterHasPdf] = useState<string>('all'); // 'all', 'yes', 'no'

  const t = {
    PT: {
      quickSearch: "Busca rápida de lançamentos...",
      btnNew: "+ Novo Registro",
      colDate: "DATA",
      colInvoice: "RECHNUNG-NR",
      colClient: "CLIENTE",
      colNetto: "NETTO",
      colIva: "IVA",
      colBrutto: "BRUTTO",
      colType: "TIPO",
      colPay: "PAGAMENTO",
      colStatus: "STATUS",
      colPdf: "PDF",
      colActions: "AÇÕES",
      btnDuplicate: "Duplicar",
      btnDelete: "Excluir",
      btnEdit: "Editar",
      confirmDelete: "Deseja realmente excluir este lançamento fiscal?",
      noRecords: "Nenhum lançamento fiscal encontrado de acordo com os filtros selecionados.",
      filterStatus: "Filtro de Status",
      filterClient: "Filtro de Cliente",
      filterIva: "Aliquota de IVA",
      filterDocument: "Comprovante PDF",
      statusPaid: "PAGO",
      statusPending: "PENDENTE",
      statusPartial: "PARCIAL",
      statusCancelled: "CANCELADO",
      statusExpected: "PREVISTO",
      recordsCount: "registros encontrados no termo de busca"
    },
    DE: {
      quickSearch: "Schnellsuche...",
      btnNew: "+ Neuer Beleg",
      colDate: "DATUM",
      colInvoice: "RECHNUNGS-NR",
      colClient: "KUNDE",
      colNetto: "NETTO",
      colIva: "UST",
      colBrutto: "BRUTTO",
      colType: "STEUERSATZ",
      colPay: "ZAHLART",
      colStatus: "STATUS",
      colPdf: "PDF",
      colActions: "AKTIONEN",
      btnDuplicate: "Duplizieren",
      btnDelete: "Löschen",
      btnEdit: "Bearbeiten",
      confirmDelete: "Möchten Sie diesen Beleg wirklich löschen?",
      noRecords: "Keine Steuereinträge unter den ausgewählten Filterbedingungen gefunden.",
      filterStatus: "Status-Filter",
      filterClient: "Kunden-Filter",
      filterIva: "Steuersatz",
      filterDocument: "PDF-Beleg vorhanden",
      statusPaid: "BEZAHLT",
      statusPending: "OFFEN",
      statusPartial: "TEILWEISE",
      statusCancelled: "STORNIERT",
      statusExpected: "PROGNOSTIZIERT",
      recordsCount: "Einträge unter aktuellen Suchfiltern gefunden"
    },
    IT: {
      quickSearch: "Cerca registrazioni...",
      btnNew: "+ Nuova Registrazione",
      colDate: "DATA",
      colInvoice: "FATTURA-NR",
      colClient: "CLIENTE",
      colNetto: "NETTO",
      colIva: "IVA",
      colBrutto: "LORDO",
      colType: "ALIQUOTA",
      colPay: "PAGAMENTO",
      colStatus: "STATO",
      colPdf: "PDF",
      colActions: "AZIONI",
      btnDuplicate: "Duplica",
      btnDelete: "Elimina",
      btnEdit: "Modifica",
      confirmDelete: "Si desidera veramente eliminare questa registrazione fiscale?",
      noRecords: "Nessun movimento fiscale trovato per i filtri attuali.",
      filterStatus: "Filtro Stato",
      filterClient: "Filtro Cliente",
      filterIva: "Aliquota IVA",
      filterDocument: "Allegato PDF",
      statusPaid: "PAGATO",
      statusPending: "IN SOSPESO",
      statusPartial: "PARZIALE",
      statusCancelled: "ANNULLATO",
      statusExpected: "PREVISTO",
      recordsCount: "registrazioni individuate con i filtri attuali"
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

  // filters matching
  const filteredRecords = records.filter(r => {
    const rDate = new Date(r.date);
    const rYear = rDate.getFullYear().toString();
    const rMonth = (rDate.getMonth() + 1).toString().padStart(2, '0');

    const matchesMonth = filterMonth === 'all' || rMonth === filterMonth;
    const matchesYear = filterYear === 'all' || rYear === filterYear;
    const matchesStatus = filterStatus === 'all' || r.status === filterStatus;
    const matchesClient = filterClient === 'all' || r.client_name === filterClient;
    const matchesRate = filterRate === 'all' || r.iva_rate === filterRate;
    const matchesPay = filterPay === 'all' || r.payment_method === filterPay;
    
    let matchesPdf = true;
    if (filterHasPdf !== 'all') {
      matchesPdf = filterHasPdf === 'yes' ? !!r.pdfFileUrl : !r.pdfFileUrl;
    }

    const searchStr = searchTerm.toLowerCase();
    const matchesSearch = !searchTerm || 
      r.client_name.toLowerCase().includes(searchStr) ||
      r.invoice_number.toLowerCase().includes(searchStr) ||
      (r.description && r.description.toLowerCase().includes(searchStr)) ||
      (r.notes && r.notes.toLowerCase().includes(searchStr)) ||
      r.brutto.toString().includes(searchStr) ||
      r.netto.toString().includes(searchStr);

    return matchesMonth && matchesYear && matchesStatus && matchesClient && matchesRate && matchesPay && matchesPdf && matchesSearch;
  });

  const formatEuro = (val: number) => {
    return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(val);
  };

  const formatDateString = (iso?: string) => {
    if (!iso) return '—';
    const clean = iso.substring(0, 10);
    const parts = clean.split('-');
    return parts.length === 3 ? `${parts[2]}.${parts[1]}.${parts[0]}` : iso;
  };

  const executeDelete = async (id: string) => {
    if (window.confirm(t.confirmDelete)) {
      await onDelete(id);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Search selection, quick query and filter triggers row layout */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-5 space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4">
          <div className="relative flex-1">
            <input 
              type="text"
              placeholder={t.quickSearch}
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full text-xs font-semibold border border-slate-200 pl-9 pr-4 py-3 rounded-2xl text-slate-800 bg-white placeholder:text-slate-350 focus:outline-none focus:ring-1 focus:ring-slate-950"
            />
            <Search className="absolute left-3.5 top-3.5 text-slate-350" size={16} />
          </div>

          <div className="flex bg-slate-100 p-1.5 rounded-2xl gap-1 items-center self-stretch md:self-auto">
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

          <button 
            onClick={onAddNew}
            className="px-6 py-3 bg-slate-950 text-white font-extrabold text-xs hover:bg-slate-850 rounded-2xl shadow-md transition flex items-center justify-center gap-1.5"
          >
            <Plus size={14} />
            <span>{t.btnNew}</span>
          </button>
        </div>

        {/* Extended drop-down selectors parameters layout */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-3 border-t border-slate-50">
          
          {/* Client select */}
          <div className="space-y-1">
            <span className="text-[9px] font-black text-slate-400 block uppercase tracking-wider">{t.filterClient}</span>
            <select
              value={filterClient}
              onChange={e => setFilterClient(e.target.value)}
              className="w-full text-xs font-semibold border border-slate-200 px-3 py-2 rounded-xl text-slate-700 bg-white"
            >
              <option value="all">{activeLang === 'PT' ? 'Todos os Clientes' : 'Alle Kunden'}</option>
              {/* Unique Client name list collected */}
              {Array.from(new Set(records.map(r => r.client_name).filter(Boolean))).map(cn => (
                <option key={cn} value={cn}>{cn}</option>
              ))}
            </select>
          </div>

          {/* Status select */}
          <div className="space-y-1">
            <span className="text-[9px] font-black text-slate-400 block uppercase tracking-wider">{t.filterStatus}</span>
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
              className="w-full text-xs font-semibold border border-slate-200 px-3 py-2 rounded-xl text-slate-700 bg-white"
            >
              <option value="all">{activeLang === 'PT' ? 'Todos os Status' : 'Alle Status'}</option>
              <option value="paid">{t.statusPaid}</option>
              <option value="pending">{t.statusPending}</option>
              <option value="partial">{t.statusPartial}</option>
              <option value="cancelled">{t.statusCancelled}</option>
              <option value="expected">{t.statusExpected}</option>
            </select>
          </div>

          {/* Tax rates select */}
          <div className="space-y-1">
            <span className="text-[9px] font-black text-slate-400 block uppercase tracking-wider">{t.filterIva}</span>
            <select
              value={filterRate}
              onChange={e => setFilterRate(e.target.value)}
              className="w-full text-xs font-semibold border border-slate-200 px-3 py-2 rounded-xl text-slate-700 bg-white"
            >
              <option value="all">{activeLang === 'PT' ? 'Todas Alíquotas' : 'Alle Steuersätze'}</option>
              <option value="19">19% Standard</option>
              <option value="7">7% Ermäßigt</option>
              <option value="0">0% Steuerbefreit</option>
              <option value="13b">Reverse Charge §13b</option>
              <option value="exempt">Exempt</option>
            </select>
          </div>

          {/* Payment methods select */}
          <div className="space-y-1">
            <span className="text-[9px] font-black text-slate-400 block uppercase tracking-wider">Met. Pagamento</span>
            <select
              value={filterPay}
              onChange={e => setFilterPay(e.target.value)}
              className="w-full text-xs font-semibold border border-slate-200 px-3 py-2 rounded-xl text-slate-700 bg-white"
            >
              <option value="all">{activeLang === 'PT' ? 'Todos Métodos' : 'Alle Zahlungsarten'}</option>
              <option value="transfer">Transferência</option>
              <option value="cash">Dinheiro</option>
              <option value="card">Cartão</option>
              <option value="paypal">PayPal</option>
              <option value="other">Outros</option>
            </select>
          </div>

          {/* Document PDF exist selection */}
          <div className="space-y-1 col-span-2 sm:col-span-1">
            <span className="text-[9px] font-black text-slate-400 block uppercase tracking-wider">{t.filterDocument}</span>
            <select
              value={filterHasPdf}
              onChange={e => setFilterHasPdf(e.target.value)}
              className="w-full text-xs font-semibold border border-slate-200 px-3 py-2 rounded-xl text-slate-700 bg-white"
            >
              <option value="all">{activeLang === 'PT' ? 'Qualquer PDF' : 'Alle Belege'}</option>
              <option value="yes">{activeLang === 'PT' ? 'Com Comprovante PDF' : 'Mit PDF-Beleg'}</option>
              <option value="no">{activeLang === 'PT' ? 'Sem Comprovante PDF' : 'Ohne PDF-Beleg'}</option>
            </select>
          </div>

        </div>
      </div>

      {/* Numerical count indicator */}
      <div className="flex justify-between items-center text-[10px] font-extrabold text-slate-400 bg-slate-50 border border-slate-100 px-4 py-2 rounded-xl">
        <span>{filteredRecords.length} {t.recordsCount}</span>
        <span>Soares Ferreira & Vianello GbR</span>
      </div>

      {/* Main launch table rendering */}
      <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xs overflow-hidden">
        {filteredRecords.length === 0 ? (
          <div className="p-16 text-center space-y-3 font-semibold text-slate-400">
            <Info size={32} className="mx-auto text-slate-350" />
            <p className="text-xs max-w-sm mx-auto">{t.noRecords}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-sans">
              <thead>
                <tr className="border-b border-slate-100 text-[9px] font-black tracking-widest text-slate-400 uppercase">
                  <th className="py-4 px-5">{t.colDate}</th>
                  <th className="py-4 px-4">{t.colInvoice}</th>
                  <th className="py-4 px-4">{t.colClient}</th>
                  <th className="py-4 px-4 text-right">NETTO</th>
                  <th className="py-4 px-4 text-right">IVA</th>
                  <th className="py-4 px-4 text-right">BRUTTO</th>
                  <th className="py-4 px-4">{t.colType}</th>
                  <th className="py-4 px-4">{t.colStatus}</th>
                  <th className="py-4 px-4 text-center">{t.colPdf}</th>
                  <th className="py-4 px-5 text-center">{t.colActions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filteredRecords.map(invoice => (
                  <tr key={invoice.id} className="text-xs hover:bg-slate-50/50 transition">
                    <td className="py-3.5 px-5 font-mono font-bold text-slate-500">{formatDateString(invoice.date)}</td>
                    <td className="py-3.5 px-4 font-mono font-extrabold text-slate-800">{invoice.invoice_number}</td>
                    <td className="py-3.5 px-4">
                      <p className="font-extrabold text-slate-800">{invoice.client_name}</p>
                      {invoice.client_email_snapshot && <p className="text-[9px] text-slate-400 mt-0.5">{invoice.client_email_snapshot}</p>}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-700">{formatEuro(invoice.netto)}</td>
                    <td className="py-3.5 px-4 text-right font-mono text-slate-500">
                      {invoice.iva_rate === '13b' ? '§13b' : formatEuro(invoice.iva_amount)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-black text-slate-900">{formatEuro(invoice.brutto)}</td>
                    
                    <td className="py-3.5 px-4">
                      <span className={`inline-block px-2.5 py-1 rounded-full text-[9px] font-black ${
                        invoice.iva_rate === '19' ? 'bg-indigo-50 text-indigo-700' :
                        invoice.iva_rate === '7' ? 'bg-indigo-50 text-indigo-650' :
                        invoice.iva_rate === '13b' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {invoice.iva_rate === '13b' ? '§13b Rev. Charge' : `${invoice.iva_rate}%`}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 relative group/status">
                      <select
                        value={invoice.status}
                        onChange={async (e) => await onUpdateStatus(invoice.id!, e.target.value as any)}
                        className={`text-[10px] font-black rounded-lg px-2.5 py-1 text-center cursor-pointer appearance-none border-none focus:outline-none focus:ring-1 ${
                          invoice.status === 'paid' ? 'bg-emerald-50 text-emerald-700' :
                          invoice.status === 'pending' ? 'bg-red-50 text-red-700' :
                          invoice.status === 'partial' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        <option value="paid">{t.statusPaid}</option>
                        <option value="pending">{t.statusPending}</option>
                        <option value="partial">{t.statusPartial}</option>
                        <option value="cancelled">{t.statusCancelled}</option>
                        <option value="expected">{t.statusExpected}</option>
                      </select>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      {invoice.pdfFileUrl ? (
                        <div className="flex justify-center items-center gap-1">
                          <a 
                            href={invoice.pdfFileUrl} 
                            target="_blank" 
                            rel="noreferrer"
                            className="w-7 h-7 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center transition"
                            title={invoice.pdfFileName}
                          >
                            <FileText size={14} />
                          </a>
                          <button 
                            type="button" 
                            onClick={async () => await onRemovePdf(invoice.id!)}
                            className="w-5 h-5 bg-red-50 hover:bg-red-100 text-red-500 rounded flex items-center justify-center transition"
                            title="Remove PDF document archive link"
                          >
                            <Trash size={10} />
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] font-extrabold text-slate-350">N/A</span>
                      )}
                    </td>

                    <td className="py-3.5 px-5 select-none">
                      <div className="flex items-center justify-center gap-1.5">
                        
                        {/* Edit */}
                        <button 
                          onClick={() => onEdit(invoice)}
                          className="p-1.5 bg-slate-50 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg text-slate-500 transition"
                          title={t.btnEdit}
                        >
                          <Edit2 size={13} />
                        </button>

                        {/* Duplicate */}
                        <button 
                          onClick={async () => await onDuplicate(invoice)}
                          className="p-1.5 bg-slate-50 hover:bg-slate-200 rounded-lg text-slate-500 transition"
                          title={t.btnDuplicate}
                        >
                          <Copy size={13} />
                        </button>

                        {/* Delete */}
                        <button 
                          onClick={async () => await executeDelete(invoice.id!)}
                          className="p-1.5 bg-red-50 hover:bg-red-500 hover:text-white text-red-650 rounded-lg transition"
                          title={t.btnDelete}
                        >
                          <Trash2 size={13} />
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
