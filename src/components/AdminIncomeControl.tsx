import React, { useState, useEffect } from 'react';
import { 
  Building2, Receipt, Search, Plus, Trash2, Edit, Save, X, 
  Download, FileSpreadsheet, FileText, Printer, Calculator, 
  AlertTriangle, Filter, Check, TrendingUp, Info, ArrowUpRight, Share2, Sparkles, SlidersHorizontal, ChevronRight, Eye, Copy, RefreshCw
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { COMPANY_INFO } from '../constants';

interface IncomeEntry {
  id?: string;
  date: string; // ISO format YYYY-MM-DD
  client_name: string;
  invoice_number: string;
  service_type: string;
  description: string;
  netto: number;
  iva_amount: number;
  brutto: number;
  iva_rate: '0' | '7' | '19' | '13b'; // 0%, 7%, 19%, §13b Reverse Charge
  payment_method: 'cash' | 'transfer' | 'card' | 'paypal' | 'other';
  status: 'paid' | 'pending' | 'partial' | 'cancelled';
  expected_payment_date: string; // YYYY-MM-DD
  actual_payment_date?: string; // YYYY-MM-DD
  notes: string;
  pdf_link?: string;
  is_confirmed: boolean;
  created_at?: string;
  updated_at?: string;
}

interface IncomeBudget {
  id?: string;
  month: string; // '01' - '12'
  year: string;  // '2024' - '2027'
  target_brutto: number;
  target_netto: number;
  min_target: number;
  ideal_target: number;
  target_per_client: string;
  notes: string;
  created_at?: string;
}

export default function AdminIncomeControl() {
  const [entries, setEntries] = useState<IncomeEntry[]>([]);
  const [budgets, setBudgets] = useState<IncomeBudget[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [activeLang, setActiveLang] = useState<'PT' | 'DE' | 'IT'>('PT');
  const [activeSubTab, setActiveSubTab] = useState<'dashboard' | 'add_entry' | 'entries_list' | 'budget' | 'internal_report'>('dashboard');

  // Filters State
  const currentYear = new Date().getFullYear().toString();
  const currentMonth = (new Date().getMonth() + 1).toString().padStart(2, '0');
  const [filterYear, setFilterYear] = useState<string>(currentYear);
  const [filterMonth, setFilterMonth] = useState<string>(currentMonth); // 'all' or '01'-'12'
  const [filterClient, setFilterClient] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterVatType, setFilterVatType] = useState<string>('all'); // 'all', '19', '7', '13b', '0'
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Selected table items
  const [selectedEntryIds, setSelectedEntryIds] = useState<string[]>([]);

  // Entry Form State
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [entryFormData, setEntryFormData] = useState<Omit<IncomeEntry, 'id'>>({
    date: new Date().toISOString().substring(0, 10),
    client_name: '',
    invoice_number: '',
    service_type: 'Gebäudereinigung',
    description: '',
    netto: 0,
    iva_amount: 0,
    brutto: 0,
    iva_rate: '19',
    payment_method: 'transfer',
    status: 'paid',
    expected_payment_date: new Date().toISOString().substring(0, 10),
    actual_payment_date: new Date().toISOString().substring(0, 10),
    notes: '',
    pdf_link: '',
    is_confirmed: true
  });

  // Budget Form State
  const [editingBudgetId, setEditingBudgetId] = useState<string | null>(null);
  const [budgetFormData, setBudgetFormData] = useState<Omit<IncomeBudget, 'id'>>({
    month: currentMonth,
    year: currentYear,
    target_brutto: 15000,
    target_netto: 12600,
    min_target: 10000,
    ideal_target: 18000,
    target_per_client: 'Cliente Principal: 10000€; Outros: 5000€',
    notes: 'Manter a constância de faturamento e pós-vendas focado em novos clientes em Gera.'
  });

  // General Change Log Modal State
  const [alterationLogs, setAlterationLogs] = useState<any[]>([]);

  // Helpers for formatting
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(val);
  };

  const formatDate = (valStr?: string) => {
    if (!valStr) return '—';
    const parts = valStr.substring(0, 10).split('-');
    if (parts.length !== 3) return valStr;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  };

  // Translations Map
  const tr = {
    PT: {
      compHeader: "Criattus Solutions | Soares Ferreira & Vianello GbR | Schellingstr. 12, 07548 Gera | Steuernummer 161/220/05562",
      tabDashboard: "Dashboard",
      tabAddEntry: "Adicionar Entrada",
      tabEntriesList: "Entradas Registradas",
      tabBudget: "Orçamento Mensal",
      tabInternalReport: "Relatório Interno",
      titleOverview: "Visão Geral de Entradas",
      subtitleOverview: "Dados consolidados referentes ao período de",
      to: "a",
      btnNewEntry: "+ Nova Entrada",
      bruttoLabel: "ENTRADA BRUTTO",
      nettoLabel: "ENTRADA NETTO",
      ivaLabel: "IVA ACUMULADO",
      receivedLabel: "TOTAL RECEBIDO",
      vsPrev: "vs mês anterior",
      taxEst: "Taxa média: 19% (USt)",
      mwst: "USt. Declarado / MWST",
      clearance: "Taxa de liquidação",
      monthlyPerf: "Performance Mensal (Meta x Realizado)",
      monthlyPerfSub: "Comparativo dos faturamentos brutto contra as metas planejadas de vendas.",
      targetLabel: "Meta",
      realizedLabel: "Realizado",
      monthGoalTitle: "META MENSAL",
      goalMissing: "Faltam",
      complementaryMetricsTitle: "Métricas Complementares",
      totalPendingLabel: "Total Pendente",
      bestClientLabel: "Cliente Top Pagador",
      totalEntriesLabel: "Entradas este mês",
      aiAnalysisTitle: "Análise Automática do Mês",
      recentEntriesTitle: "Entradas Registradas Recentemente",
      verTodasBtn: "Ver todas",
      addEntryFormTitle: "Adicionar Entrada",
      addEntryFormEditedTitle: "Modificar Registro de Entrada",
      addEntryFormSub: "Internal Revenue Module • New Fiscal Record",
      generalInfoSection: "INFORMAÇÕES GERAIS",
      valuesTaxesSection: "VALORES E IMPOSTOS",
      statusPaymentSection: "STATUS E PAGAMENTO",
      tblCheckboxLabel: "Selecionar",
      tblDate: "DATA",
      tblClient: "CLIENTE",
      tblService: "SERVIÇO",
      tblNetto: "NETTO",
      tblIva: "IVA",
      tblBrutto: "BRUTTO",
      tblStatus: "STATUS",
      tblActions: "AÇÕES",
      btnSave: "Salvar Lançamento",
      btnCancel: "Cancelar",
      statusPaid: "Pago",
      statusPending: "Pendente",
      statusPartial: "Parcial",
      statusCancelled: "Cancelado",
      paymentMethodLabel: "Método de Liquidação",
      pdfFileLabel: "Anexar Rechnung em PDF",
      pdfDragHelp: "Arraste o arquivo ou procure no computador. Apenas arquivos PDF (Máx. 200MB)",
      filterMês: "MÊS",
      filterAno: "ANO",
      filterCliente: "CLIENTE",
      filterStatusLabel: "STATUS",
      filterTipoImposto: "TIPO DE IMPOSTO",
      searchPlaceholder: "Buscar por cliente ou nº...",
      exportSelectedBtn: "Exportar Selecionados",
      includeReportBtn: "Incluir no Relatório",
      entriesFound: "Entradas encontradas",
      exibindo: "Exibindo",
      de: "de",
      relatorioTitle: "Relatório Interno de Entradas",
      relatorioEntity: "ENTIDADE EMITENTE",
      relatorioNotes: "NOTAS E INSIGHTS",
      relatorioNotesText: "Este mês demonstra uma estabilidade operacional excepcional. Observou-se uma margem de recebimento ideal em relação ao faturamento bruto geral, minimizando os valores em status pendente.",
      configRelatorioTitle: "CONFIGURAÇÃO DO RELATÓRIO",
      exportCenterTitle: "CENTRO DE EXPORTAÇÃO",
      btnUpdatePreview: "Atualizar Prévia",
      perfSummaryTitle: "Resumo de Performance",
      growthTrend: "Tendência de Crescimento",
      topCat: "Top Categoria",
      fiscalEfficiency: "Eficiência Fiscal",
      supportHelp: "Dúvidas sobre os dados fiscais? Falar com Suporte Contábil",
      activeText: "Ativo",
      noEntries: "Nenhuma entrada financeira registrada sob as condições de filtros.",
      monthlyBudgetTitle: "Orçamento & Metas Fiscais",
      monthlyBudgetSub: "Configure as metas operacionais brutto/netto de faturamento para confrontar os resultados reais."
    },
    DE: {
      compHeader: "Criattus Solutions | Soares Ferreira & Vianello GbR | Schellingstr. 12, 07548 Gera | Steuernummer 161/220/05562",
      tabDashboard: "Dashboard",
      tabAddEntry: "Einnahme hinzufügen",
      tabEntriesList: "Erfasste Einnahmen",
      tabBudget: "Monatsbudget",
      tabInternalReport: "Interner Bericht",
      titleOverview: "Einnahmen-Übersicht",
      subtitleOverview: "Konsolidierte Daten für den Zeitraum von",
      to: "bis",
      btnNewEntry: "+ Neue Einnahme",
      bruttoLabel: "BRUTTOEINNAHMEN",
      nettoLabel: "NETTOEINNAHMEN",
      ivaLabel: "UST ACUMULADO",
      receivedLabel: "TOTAL ERHALTEN",
      vsPrev: "vs Vormonat",
      taxEst: "Steuersatz: 19% (USt)",
      mwst: "USt. angemeldet / MWST",
      clearance: "Erfüllungsquote",
      monthlyPerf: "Monatliche Leistung (Soll vs. Ist)",
      monthlyPerfSub: "Vergleich der Bruttoumsätze mit den geplanten Vertriebszielen.",
      targetLabel: "Ziel (Soll)",
      realizedLabel: "Erhalten (Ist)",
      monthGoalTitle: "MONATSBUDGET",
      goalMissing: "Fehlend",
      complementaryMetricsTitle: "Zusätzliche Metriken",
      totalPendingLabel: "Ausstehend",
      bestClientLabel: "Bester Kunde",
      totalEntriesLabel: "Einnahmen diesen Monat",
      aiAnalysisTitle: "Automatische Monatsanalyse",
      recentEntriesTitle: "Kürzlich Erfasste Einnahmen",
      verTodasBtn: "Alle anzeigen",
      addEntryFormTitle: "Einnahme eintragen",
      addEntryFormEditedTitle: "Einnahmeeintrag bearbeiten",
      addEntryFormSub: "Internal Revenue Module • New Fiscal Record",
      generalInfoSection: "ALLGEMEINE DATEN",
      valuesTaxesSection: "BETRÄGE & STEUERN",
      statusPaymentSection: "STATUS & BEZAHLUNG",
      tblCheckboxLabel: "Auswählen",
      tblDate: "DATUM",
      tblClient: "KUNDE",
      tblService: "DIENSTLEISTUNG",
      tblNetto: "NETTO",
      tblIva: "UST",
      tblBrutto: "BRUTTO",
      tblStatus: "STATUS",
      tblActions: "AKTIONEN",
      btnSave: "Eintrag Speichern",
      btnCancel: "Abbrechen",
      statusPaid: "Bezahlt",
      statusPending: "Ausstehend",
      statusPartial: "Teilweise",
      statusCancelled: "Storniert",
      paymentMethodLabel: "Zahlungsart",
      pdfFileLabel: "PDF-Rechnung anhängen",
      pdfDragHelp: "Datei hierher ziehen oder auf dem Computer suchen. Nur PDF-Dateien (Max. 200MB)",
      filterMês: "MONAT",
      filterAno: "JAHR",
      filterCliente: "KUNDE",
      filterStatusLabel: "STATUS",
      filterTipoImposto: "STEUERSATZ",
      searchPlaceholder: "Nach Kunde o. Nr. suchen...",
      exportSelectedBtn: "Auswahl exportieren",
      includeReportBtn: "In Bericht einfügen",
      entriesFound: "Einträge gefunden",
      exibindo: "Zeige",
      de: "von",
      relatorioTitle: "Interner Einnahmenbericht",
      relatorioEntity: "AUSSTELLER",
      relatorioNotes: "ANMERKUNGEN & INSIGHTS",
      relatorioNotesText: "Dieser Monat zeigt eine hervorragende operative Stabilität. Die Erhaltsquote ist im Vergleich zum Bruttoumsatz optimal, was Zahlungsrückstände deutlich minimiert.",
      configRelatorioTitle: "BERICHTSKONFIGURATION",
      exportCenterTitle: "EXPORT-CENTER",
      btnUpdatePreview: "Vorschau aktualisieren",
      perfSummaryTitle: "Leistungsübersicht",
      growthTrend: "Wachstumstrend",
      topCat: "Top Kategorie",
      fiscalEfficiency: "Steuereffizienz",
      supportHelp: "Fragen zu Steuerdaten? Buchhaltungs-Support kontaktieren",
      activeText: "Aktiv",
      noEntries: "Keine Einnahmen unter den aktuellen Filterbedingungen gefunden.",
      monthlyBudgetTitle: "Umsatz- und Steuerziele",
      monthlyBudgetSub: "Konfigurieren Sie Soll-Brutto-/Nettoziele, um die tatsächlichen Erträge abzugleichen."
    },
    IT: {
      compHeader: "Criattus Solutions | Soares Ferreira & Vianello GbR | Schellingstr. 12, 07548 Gera | Steuernummer 161/220/05562",
      tabDashboard: "Dashboard",
      tabAddEntry: "Aggiungi Entrata",
      tabEntriesList: "Entrate Registrate",
      tabBudget: "Budget Mensile",
      tabInternalReport: "Report Interno",
      titleOverview: "Visione Generale delle Entrate",
      subtitleOverview: "Dati consolidati relativi al periodo da",
      to: "a",
      btnNewEntry: "+ Nuova Entrata",
      bruttoLabel: "ENTRATE BRUTTO",
      nettoLabel: "ENTRATE NETTO",
      ivaLabel: "IVA ACCUMULATA",
      receivedLabel: "TOTALE RICEVUTO",
      vsPrev: "vs mese precedente",
      taxEst: "Aliquota media: 19% (USt)",
      mwst: "USt. Dichiarato / MWST",
      clearance: "Tasso di liquidazione",
      monthlyPerf: "Performance Mensile (Soll vs. Ist)",
      monthlyPerfSub: "Confronto dei ricavi lordi con gli obiettivi di vendita pianificati.",
      targetLabel: "Target (Soll)",
      realizedLabel: "Ricevuto (Ist)",
      monthGoalTitle: "BUDGET MENSILE",
      goalMissing: "Mancante",
      complementaryMetricsTitle: "Metriche Complementari",
      totalPendingLabel: "Totale In Sospeso",
      bestClientLabel: "Miglior Cliente",
      totalEntriesLabel: "Entrate questo mese",
      aiAnalysisTitle: "Analisi Automatica del Mese",
      recentEntriesTitle: "Entrate Registrate Recentemente",
      verTodasBtn: "Visualizza tutte",
      addEntryFormTitle: "Aggiungi Entrata",
      addEntryFormEditedTitle: "Modifica Entrata",
      addEntryFormSub: "Internal Revenue Module • New Fiscal Record",
      generalInfoSection: "INFORMAZIONI GENERALI",
      valuesTaxesSection: "VALORI E IMPOSTE",
      statusPaymentSection: "STATO E PAGAMENTO",
      tblCheckboxLabel: "Seleziona",
      tblDate: "DATA",
      tblClient: "CLIENTE",
      tblService: "SERVIZIO",
      tblNetto: "NETTO",
      tblIva: "IVA",
      tblBrutto: "BRUTTO",
      tblStatus: "STATO",
      tblActions: "AZIONI",
      btnSave: "Salva Transazione",
      btnCancel: "Annulla",
      statusPaid: "Pagato",
      statusPending: "In Sospeso",
      statusPartial: "Parziale",
      statusCancelled: "Annullato",
      paymentMethodLabel: "Metodo di Liquidazione",
      pdfFileLabel: "Allega PDF della Fattura",
      pdfDragHelp: "Trascina il file o cerca sul computer. Solo file PDF (Max. 200MB)",
      filterMês: "MESE",
      filterAno: "ANNO",
      filterCliente: "CLIENTE",
      filterStatusLabel: "STATO",
      filterTipoImposto: "ALIQUOTA IVA",
      searchPlaceholder: "Cerca per cliente o n°...",
      exportSelectedBtn: "Esporta Selezionati",
      includeReportBtn: "Includi nel Report",
      entriesFound: "Entrate trovate",
      exibindo: "Mostra",
      de: "di",
      relatorioTitle: "Report Interno delle Entrate",
      relatorioEntity: "ENTE EMITTENTE",
      relatorioNotes: "NOTE E STATISTICHE",
      relatorioNotesText: "Questo mese dimostra un'eccellente stabilità operativa. La percentuale di incasso è ottimale rispetto al fatturato lordo, riducendo le pendenze in sospeso.",
      configRelatorioTitle: "CONFIGURAZIONE DEL REPORT",
      exportCenterTitle: "CENTRO DI ESPORTAZIONE",
      btnUpdatePreview: "Aggiorna Anteprima",
      perfSummaryTitle: "Riepilogo Prestazioni",
      growthTrend: "Trend di Crescita",
      topCat: "Miglior Categoria",
      fiscalEfficiency: "Efficienza Fiscale",
      supportHelp: "Domande sui dati fiscali? Contatta il supporto contabilità",
      activeText: "Attivo",
      noEntries: "Nessuna entrata finanziaria registrata per i filtri attuali.",
      monthlyBudgetTitle: "Budget e Obiettivi Fiscali",
      monthlyBudgetSub: "Configura gli obiettivi lordo/netto di fatturazione per confrontare i risultati effettivi."
    }
  };

  const curr = tr[activeLang];

  const paymentMethodLabels = {
    transfer: activeLang === 'PT' ? 'Transferência' : activeLang === 'DE' ? 'Überweisung' : 'Bonifico',
    cash: activeLang === 'PT' ? 'Dinheiro' : activeLang === 'DE' ? 'Barzahlung' : 'Contanti',
    card: activeLang === 'PT' ? 'Cartão' : activeLang === 'DE' ? 'Direktkarte' : 'Carta',
    paypal: 'PayPal',
    other: activeLang === 'PT' ? 'Outro' : activeLang === 'DE' ? 'Sonstige' : 'Altro'
  };

  const statusLabels = {
    paid: curr.statusPaid,
    pending: curr.statusPending,
    partial: curr.statusPartial,
    cancelled: curr.statusCancelled
  };

  // Helper auth headers
  const getHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('admin_token') || 'criattus_admin_placeholder_token'}`
  });

  const [isUploadingPdf, setIsUploadingPdf] = useState(false);
  const [pdfUploadError, setPdfUploadError] = useState<string | null>(null);

  const handlePdfUpload = async (file: File) => {
    if (file.type !== 'application/pdf') {
      alert(activeLang === 'PT' ? 'Apenas arquivos PDF são permitidos!' : activeLang === 'DE' ? 'Nur PDF-Dateien sind zulässig!' : 'Sono consentiti solo file PDF!');
      return;
    }

    if (file.size > 200 * 1024 * 1024) {
      alert(activeLang === 'PT' ? 'Erro: O arquivo excede o tamanho limite de 200MB!' : activeLang === 'DE' ? 'Fehler: Datei überschreitet das Limit von 200MB!' : 'Errore: Il file supera il limite di 200MB!');
      return;
    }
    
    setIsUploadingPdf(true);
    setPdfUploadError(null);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/admin/fiscal-records/upload-pdf', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('admin_token') || 'criattus_admin_placeholder_token'}`
        },
        body: formData
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success && data.pdfFileUrl) {
          setEntryFormData(prev => ({
            ...prev,
            pdf_link: data.pdfFileUrl
          }));
        } else {
          setPdfUploadError(activeLang === 'PT' ? 'Erro no retorno de upload' : activeLang === 'DE' ? 'Fehler beim Upload-Rückruf' : 'Errore nel callback di caricamento');
        }
      } else {
        const errDetails = await res.json();
        setPdfUploadError(errDetails.error || 'Upload error');
      }
    } catch (err: any) {
      console.error("PDF upload failure", err);
      setPdfUploadError(err.message || 'Connection error');
    } finally {
      setIsUploadingPdf(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handlePdfUpload(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handlePdfUpload(e.dataTransfer.files[0]);
    }
  };

  // Fetch data
  const fetchData = async () => {
    setIsLoading(true);
    try {
      const headers = getHeaders();

      // 1. Fetch manually created income entries
      let manualEntries: IncomeEntry[] = [];
      const manualRes = await fetch('/api/admin/income-entries', { headers });
      if (manualRes.ok) {
        manualEntries = await manualRes.json();
      }

      // 2. Fetch invoices from system
      let invoiceEntries: IncomeEntry[] = [];
      const entRes = await fetch('/api/admin/invoices', { headers });
      if (entRes.ok) {
        const allInvoices = await entRes.json();
        // Include both paid and pending invoices, but exclude cancelled ones
        const activeInvoices = allInvoices.filter((inv: any) => inv.status !== 'cancelled');
        // Map to IncomeEntry format
        invoiceEntries = activeInvoices.map((inv: any) => {
          let ivaRate: '0' | '7' | '19' | '13b' = '19';
          if (inv.is_vat_exempt || inv.isVatExempt) {
            ivaRate = '0';
          }
          
          return {
            id: inv.id,
            date: inv.date || new Date().toISOString().substring(0, 10),
            client_name: inv.client_name || inv.clientName || 'Kunde',
            invoice_number: inv.invoice_number || inv.invoiceNumber || String(inv.id),
            service_type: 'Gebäudereinigung',
            description: inv.notes || 'Rechnung de faturamento',
            netto: Number(inv.net_amount ?? inv.netAmount ?? inv.subtotal ?? 0),
            iva_amount: Number(inv.vat_total ?? inv.vatTotal ?? 0),
            brutto: Number(inv.amount || 0),
            iva_rate: ivaRate,
            payment_method: inv.payment_type === 'cash' ? 'cash' : inv.payment_type === 'paypal' ? 'paypal' : inv.payment_type === 'card' ? 'card' : 'transfer',
            status: inv.status === 'paid' ? 'paid' : 'pending',
            expected_payment_date: inv.due_date || inv.dueDate || inv.date,
            actual_payment_date: inv.date,
            notes: inv.notes || '',
            is_confirmed: true,
            is_invoice: true
          };
        });
      }

      // Merge both lists, ensuring no duplicates by invoice number
      const combined: IncomeEntry[] = [...manualEntries];
      invoiceEntries.forEach((invEnt) => {
        const duplicate = combined.some(e => e.invoice_number.trim().toLowerCase() === invEnt.invoice_number.trim().toLowerCase());
        if (!duplicate) {
          combined.push(invEnt);
        }
      });

      // Sort by date descending
      combined.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setEntries(combined);

      const budRes = await fetch('/api/admin/income-budgets', { headers });
      if (budRes.ok) {
        const budData = await budRes.json();
        setBudgets(budData);
      }
      const logRes = await fetch('/api/admin/income-alteration-logs', { headers });
      if (logRes.ok) {
        const logData = await logRes.json();
        setAlterationLogs(logData);
      }
    } catch (err) {
      console.error("Error loading finance records", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter computation
  const filteredEntries = entries.filter(e => {
    const entryDate = new Date(e.date);
    const entryMonth = (entryDate.getMonth() + 1).toString().padStart(2, '0');
    const entryYear = entryDate.getFullYear().toString();

    const matchesYear = filterYear === 'all' || entryYear === filterYear;
    const matchesMonth = filterMonth === 'all' || entryMonth === filterMonth;
    
    // Status
    const matchesStatus = filterStatus === 'all' || e.status === filterStatus;

    // Client select
    const matchesClientVal = !filterClient || e.client_name === filterClient;

    // VAT Selection
    let matchesVat = true;
    if (filterVatType !== 'all') {
      if (filterVatType === '13b') {
        matchesVat = e.iva_rate === '13b';
      } else {
        matchesVat = e.iva_rate === filterVatType;
      }
    }

    // Free Text Search
    const searchLow = searchTerm.toLowerCase();
    const matchesSearch = !searchTerm || 
      e.client_name.toLowerCase().includes(searchLow) ||
      e.invoice_number.toLowerCase().includes(searchLow) ||
      (e.service_type && e.service_type.toLowerCase().includes(searchLow)) ||
      (e.description && e.description.toLowerCase().includes(searchLow));

    return matchesYear && matchesMonth && matchesStatus && matchesClientVal && matchesVat && matchesSearch;
  });

  // Financial sums of filtered items
  const sumBrutto = filteredEntries.reduce((acc, current) => acc + current.brutto, 0);
  const sumNetto = filteredEntries.reduce((acc, current) => acc + current.netto, 0);
  const sumIva = filteredEntries.reduce((acc, current) => acc + current.iva_amount, 0);
  const sumReceived = filteredEntries.filter(e => e.status === 'paid').reduce((acc, current) => acc + current.brutto, 0);
  const sumPending = filteredEntries.filter(e => e.status === 'pending' || e.status === 'partial').reduce((acc, current) => acc + current.brutto, 0);

  // Active budget configuration matching filters
  const currentBudget = budgets.find(b => b.month === filterMonth && b.year === filterYear) || {
    target_brutto: 12000,
    target_netto: 10000,
    min_target: 7000,
    ideal_target: 15000,
    target_per_client: '',
    notes: 'Inexistent meta configurada'
  };

  const budgetGoalReachedPct = currentBudget.target_brutto > 0 ? (sumBrutto / currentBudget.target_brutto) * 100 : 0;
  const budgetDesvio = sumBrutto - currentBudget.target_brutto;

  // Compile Dynamic Consolidated Period string
  const getConsolidatedPeriodText = () => {
    if (filterMonth === 'all') {
      return `${curr.subtitleOverview} ${filterYear}`;
    }
    const daysInMonth = new Date(Number(filterYear), Number(filterMonth), 0).getDate();
    return `${curr.subtitleOverview} 01.${filterMonth}.${filterYear} ${curr.to} ${daysInMonth}.${filterMonth}.${filterYear}`;
  };

  // Best Client Calculation
  const getBestClient = () => {
    const clients: { [key: string]: number } = {};
    filteredEntries.forEach(e => {
      clients[e.client_name] = (clients[e.client_name] || 0) + e.brutto;
    });
    let best = '—';
    let max = 0;
    Object.entries(clients).forEach(([name, sum]) => {
      if (sum > max) {
        max = sum;
        best = name;
      }
    });
    return { name: best, value: max };
  };
  const bestClient = getBestClient();

  // Handle Tax Rate Calculations
  const calcTaxes = (netVal: number, rate: '0' | '7' | '19' | '13b') => {
    if (rate === '13b' || rate === '0') return { iva: 0, brutto: netVal };
    const pct = Number(rate) / 100;
    const iva = netVal * pct;
    return { iva, brutto: netVal + iva };
  };

  const handleNettoMath = (val: number) => {
    const taxObj = calcTaxes(val, entryFormData.iva_rate);
    setEntryFormData(prev => ({
      ...prev,
      netto: val,
      iva_amount: taxObj.iva,
      brutto: Number(taxObj.brutto.toFixed(2))
    }));
  };

  const handleBruttoMath = (val: number) => {
    if (entryFormData.iva_rate === '13b' || entryFormData.iva_rate === '0') {
      setEntryFormData(prev => ({ ...prev, netto: val, iva_amount: 0, brutto: val }));
      return;
    }
    const pct = Number(entryFormData.iva_rate) / 100;
    const net = val / (1 + pct);
    const iva = val - net;
    setEntryFormData(prev => ({
      ...prev,
      netto: Number(net.toFixed(2)),
      iva_amount: Number(iva.toFixed(2)),
      brutto: val
    }));
  };

  const handleTaxRateModify = (newRate: '0' | '7' | '19' | '13b') => {
    const taxObj = calcTaxes(entryFormData.netto, newRate);
    setEntryFormData(prev => ({
      ...prev,
      iva_rate: newRate,
      iva_amount: taxObj.iva,
      brutto: Number(taxObj.brutto.toFixed(2))
    }));
  };

  // Submission handles
  const handleEntrySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const entry = entries.find(ent => ent.id === editingEntryId);
      const isInvoice = entry && (entry as any).is_invoice;

      if (isInvoice) {
        // Safe update of synced invoices
        const invoiceResp = await fetch('/api/admin/invoices', { headers: getHeaders() });
        if (invoiceResp.ok) {
          const allInvoices = await invoiceResp.json();
          const originalInvoice = allInvoices.find((inv: any) => inv.id === editingEntryId);
          if (originalInvoice) {
            const updatedInvoice = {
              ...originalInvoice,
              date: entryFormData.date,
              client_name: entryFormData.client_name,
              invoice_number: entryFormData.invoice_number,
              notes: entryFormData.description || entryFormData.notes,
              amount: entryFormData.brutto,
              net_amount: entryFormData.netto,
              vat_total: entryFormData.iva_amount,
              status: entryFormData.status,
              due_date: entryFormData.expected_payment_date,
              payment_type: entryFormData.payment_method === 'cash' ? 'cash' : entryFormData.payment_method === 'paypal' ? 'paypal' : entryFormData.payment_method === 'card' ? 'card' : 'standard'
            };
            await fetch(`/api/admin/invoices/${editingEntryId}`, {
              method: 'PUT',
              headers: getHeaders(),
              body: JSON.stringify(updatedInvoice)
            });
          }
        }
        await fetchData();
        setEditingEntryId(null);
        setActiveSubTab('dashboard');
      } else {
        const body = {
          ...entryFormData,
          id: editingEntryId || undefined
        };
        
        const method = editingEntryId ? 'PUT' : 'POST';
        const endpoint = editingEntryId ? `/api/admin/income-entries/${editingEntryId}` : '/api/admin/income-entries';

        const res = await fetch(endpoint, {
          method,
          headers: getHeaders(),
          body: JSON.stringify(body)
        });

        if (res.ok) {
          await fetchData();
          setEditingEntryId(null);
          setActiveSubTab('dashboard');
        }
      }

      // Reset entry forms
      setEntryFormData({
        date: new Date().toISOString().substring(0, 10),
        client_name: '',
        invoice_number: '',
        service_type: 'Gebäudereinigung',
        description: '',
        netto: 0,
        iva_amount: 0,
        brutto: 0,
        iva_rate: '19',
        payment_method: 'transfer',
        status: 'paid',
        expected_payment_date: new Date().toISOString().substring(0, 10),
        actual_payment_date: new Date().toISOString().substring(0, 10),
        notes: '',
        pdf_link: '',
        is_confirmed: true
      });
    } catch (err) {
      console.error("Save entry failure", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBudgetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const matchDb = budgets.find(b => b.month === budgetFormData.month && b.year === budgetFormData.year);
      const isEdit = !!matchDb;
      const budgetId = matchDb?.id;

      const endpoint = isEdit ? `/api/admin/income-budgets/${budgetId}` : '/api/admin/income-budgets';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(endpoint, {
        method,
        headers: getHeaders(),
        body: JSON.stringify({
          ...budgetFormData,
          id: budgetId || undefined
        })
      });

      if (res.ok) {
        await fetchData();
        alert(activeLang === 'PT' ? "Orçamento atualizado!" : activeLang === 'DE' ? "Budget aktualisiert!" : "Obiettivo aggiornato!");
      }
    } catch (err) {
      console.error("Save budget failure", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteEntry = async (id: string) => {
    if (!window.confirm(activeLang === 'PT' ? 'Deseja excluir esta entrada?' : 'Eintrag lösung?')) return;
    setIsLoading(true);
    try {
      const entry = entries.find(ent => ent.id === id);
      const isInvoice = entry && (entry as any).is_invoice;

      if (isInvoice) {
        // Safe cancellation of synced invoices
        const invoiceResp = await fetch('/api/admin/invoices', { headers: getHeaders() });
        if (invoiceResp.ok) {
          const allInvoices = await invoiceResp.json();
          const originalInvoice = allInvoices.find((inv: any) => inv.id === id);
          if (originalInvoice) {
            const updatedInvoice = { ...originalInvoice, status: 'cancelled' };
            await fetch(`/api/admin/invoices/${id}`, {
              method: 'PUT',
              headers: getHeaders(),
              body: JSON.stringify(updatedInvoice)
            });
          }
        }
        await fetchData();
      } else {
        const res = await fetch(`/api/admin/income-entries/${id}`, { 
          method: 'DELETE',
          headers: getHeaders()
        });
        if (res.ok) {
          await fetchData();
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditEntry = (e: IncomeEntry) => {
    setEditingEntryId(e.id || null);
    setEntryFormData({
      date: e.date.substring(0, 10),
      client_name: e.client_name,
      invoice_number: e.invoice_number,
      service_type: e.service_type || 'Gebäudereinigung',
      description: e.description || '',
      netto: e.netto,
      iva_amount: e.iva_amount,
      brutto: e.brutto,
      iva_rate: e.iva_rate,
      payment_method: e.payment_method,
      status: e.status,
      expected_payment_date: (e.expected_payment_date || e.date).substring(0, 10),
      actual_payment_date: (e.actual_payment_date || e.date).substring(0, 10),
      notes: e.notes || '',
      pdf_link: e.pdf_link || '',
      is_confirmed: e.is_confirmed
    });
    setActiveSubTab('add_entry');
  };

  // Compile Einnahmenhistorie for dynamic performance chart
  const compileHistoryTable = () => {
    const monthPairs: { [key: string]: { brutto: number; netto: number; iva: number } } = {};
    entries.forEach(e => {
      const d = new Date(e.date);
      const k = `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}`;
      if (!monthPairs[k]) monthPairs[k] = { brutto: 0, netto: 0, iva: 0 };
      monthPairs[k].brutto += e.brutto;
      monthPairs[k].netto += e.netto;
      monthPairs[k].iva += e.iva_amount;
    });

    return Object.keys(monthPairs).map(k => {
      const [yr, mn] = k.split('-');
      const targetBudget = budgets.find(b => b.month === mn && b.year === yr) || { target_brutto: 0 };
      const diff = monthPairs[k].brutto - targetBudget.target_brutto;
      return {
        key: k,
        month: mn,
        year: yr,
        brutto: monthPairs[k].brutto,
        netto: monthPairs[k].netto,
        iva: monthPairs[k].iva,
        target: targetBudget.target_brutto || 12000,
        difference: diff
      };
    }).sort((a, b) => a.key.localeCompare(b.key)).slice(-4); // last 4 active periods
  };

  const last4periods = compileHistoryTable();

  // Export functions
  const handleExportCSV = () => {
    const headers = ["Data", "Cliente", "Fatura Nº", "Serviço", "Netto (€)", "IVA Faturado", "Brutto (€)", "Forma", "Status"];
    const rows = filteredEntries.map(e => [
      e.date.split('T')[0],
      e.client_name,
      e.invoice_number,
      e.service_type,
      e.netto.toFixed(2),
      e.iva_rate === '13b' ? '§13b' : `${e.iva_rate}%`,
      e.brutto.toFixed(2),
      e.payment_method,
      e.status
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Controle_Entradas_${filterMonth}_${filterYear}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    const brandBlue: [number, number, number] = [0, 119, 255];
    const brandDark: [number, number, number] = [15, 23, 42];
    const brandGray: [number, number, number] = [100, 116, 139];
    const borderGray: [number, number, number] = [226, 232, 240];

    const titles = {
      PT: {
        headers: ["DATA", "CLIENTE", "FATURA", "SERVIÇO", "NETTO", "TAXA", "BRUTTO", "STATUS"],
        total: "TOTAL",
        statusPaid: "PAGO",
        statusPending: "PENDENTE",
        statusPartial: "PARCIAL",
        statusCancelled: "CANCELADO",
        footerPage: "Página",
        footerOf: "de",
        filename: `Relatorio_Faturamento_${filterMonth}_${filterYear}.pdf`
      },
      DE: {
        headers: ["DATUM", "KUNDE", "RECHNUNG", "DIENSTLEISTUNG", "NETTO", "SATZ", "BRUTTO", "STATUS"],
        total: "GESAMT",
        statusPaid: "BEZAHLT",
        statusPending: "AUSSTEHEND",
        statusPartial: "TEILWEISE",
        statusCancelled: "STORNIERT",
        footerPage: "Seite",
        footerOf: "von",
        filename: `Einnahmenbericht_${filterMonth}_${filterYear}.pdf`
      },
      IT: {
        headers: ["DATA", "CLIENTE", "FATTURA", "SERVIZIO", "NETTO", "ALIQUOTA", "LORDO", "STATO"],
        total: "TOTALE",
        statusPaid: "PAGATO",
        statusPending: "IN SOSPESO",
        statusPartial: "PARZIALE",
        statusCancelled: "ANNULLATO",
        footerPage: "Pagina",
        footerOf: "di",
        filename: `Report_Fatturato_${filterMonth}_${filterYear}.pdf`
      }
    };

    const t = titles[activeLang];

    const translateStatus = (st: string) => {
      if (st === 'paid') return t.statusPaid;
      if (st === 'pending') return t.statusPending;
      if (st === 'partial') return t.statusPartial;
      if (st === 'cancelled') return t.statusCancelled;
      return st.toUpperCase();
    };

    const addFooter = () => {
      const pageCount = (doc as any).internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(180, 180, 180);
        doc.text(`${COMPANY_INFO.name} | ${COMPANY_INFO.email} | ${t.footerPage} ${i} ${t.footerOf} ${pageCount}`, 105, 292, { align: 'center' });
      }
    };

    // Top Accent Bar (representing brandBlue)
    doc.setFillColor(brandBlue[0], brandBlue[1], brandBlue[2]);
    doc.rect(0, 0, 210, 15, 'F');

    // Logo image if available
    try {
      doc.addImage(COMPANY_INFO.logo, 'PNG', 20, 23, 40, 13);
    } catch (e) {}

    // Right-aligned header details representing the exact Rechnungs standard corporate info
    const companyName = "Soares Ferreira & Vianello GbR";
    const companyAddress = "Schellingstraße 12, 07548 Gera, Alemanha";
    const companyPhone = "+49 1522 6116815";
    const companyEmail = "thayarasoares@criattussolution.com";
    const taxId = "DE460467960";
    const taxNum = "161/220/05562";

    doc.setFontSize(11);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.setFont("helvetica", "bold");
    doc.text(companyName, 190, 29, { align: 'right' });
    
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.text(companyAddress, 190, 34, { align: 'right' });
    doc.text(`Tel: ${companyPhone}  |  E-Mail: ${companyEmail}`, 190, 38, { align: 'right' });
    doc.text(`St.-Nr: ${taxNum}  |  USt-IdNr: ${taxId}`, 190, 42, { align: 'right' });

    doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
    doc.setLineWidth(0.4);
    doc.line(20, 48, 190, 48);

    // DIN 5008 Sender line
    doc.setFontSize(6.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.text(`Abs.: ${companyName} | Schellingstr. 12 | 07548 Gera`, 20, 53);

    // Title Section
    doc.setFontSize(18);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.setFont("helvetica", "bold");
    doc.text(`${curr.relatorioTitle}`, 20, 64);

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.text(`${getConsolidatedPeriodText()}`, 20, 70);

    const dataRows = filteredEntries.map(e => [
      formatDate(e.date),
      e.client_name,
      e.invoice_number,
      e.service_type || '—',
      `${e.netto.toFixed(2)} €`,
      e.iva_rate === '13b' ? '§13b' : `${e.iva_rate}%`,
      `${e.brutto.toFixed(2)} €`,
      translateStatus(e.status)
    ]);

    autoTable(doc, {
      startY: 78,
      head: [[t.headers[0], t.headers[1], t.headers[2], t.headers[3], t.headers[4], t.headers[5], t.headers[6], t.headers[7]]],
      body: dataRows,
      foot: [[t.total, "", "", "", `${sumNetto.toFixed(2)} €`, "", `${sumBrutto.toFixed(2)} €`, ""]],
      theme: 'grid',
      headStyles: { fillColor: brandBlue, textColor: [255, 255, 255], fontStyle: 'bold' },
      styles: { fontSize: 8, halign: 'left' },
      margin: { left: 20, right: 20 }
    });

    addFooter();

    doc.save(t.filename);
  };

  const toggleSelectAll = () => {
    if (selectedEntryIds.length === filteredEntries.length) {
      setSelectedEntryIds([]);
    } else {
      setSelectedEntryIds(filteredEntries.map(e => e.id!).filter(Boolean));
    }
  };

  const toggleSelectEntry = (id: string) => {
    if (selectedEntryIds.includes(id)) {
      setSelectedEntryIds(prev => prev.filter(item => item !== id));
    } else {
      setSelectedEntryIds(prev => [...prev, id]);
    }
  };

  return (
    <div className="space-y-6 font-sans antialiased text-slate-800" id="admin_income_control_module">
      
      {/* 1. Header Metadata Bar */}
      <div className="bg-slate-50 border-b border-slate-100 px-4 py-2 text-[10px] md:text-xs font-semibold text-slate-500 rounded-2xl flex flex-col md:flex-row justify-between items-center gap-2">
        <span className="truncate">{curr.compHeader}</span>
        <div className="flex gap-4">
          <span className="text-[#34D399] flex items-center gap-1">● {curr.activeText}</span>
          <span className="font-mono text-slate-400">v4.2.1-Prod</span>
        </div>
      </div>

      {/* 2. Language Switcher and Tabbed Horizontal Submenu */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 bg-white p-3 border border-slate-100 rounded-3xl shadow-xs">
        {/* Language Selection Indicators acting as Buttons */}
        <div className="bg-slate-100 p-1.5 rounded-2xl flex gap-1 items-center self-start">
          <button 
            onClick={() => setActiveLang('PT')}
            className={`px-4 py-2 font-black text-xs rounded-xl tracking-tight transition-all duration-200 ${activeLang === 'PT' ? 'bg-white text-slate-900 shadow-xs border border-slate-200/50' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Controle de Entradas PT
          </button>
          <button 
            onClick={() => setActiveLang('DE')}
            className={`px-4 py-2 font-black text-xs rounded-xl tracking-tight transition-all duration-200 ${activeLang === 'DE' ? 'bg-white text-slate-900 shadow-xs border border-slate-200/50' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Einnahmenkontrolle DE
          </button>
          <button 
            onClick={() => setActiveLang('IT')}
            className={`px-4 py-2 font-black text-xs rounded-xl tracking-tight transition-all duration-200 ${activeLang === 'IT' ? 'bg-white text-slate-900 shadow-xs border border-slate-200/50' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Controllo Entrate IT
          </button>
        </div>

        {/* Dynamic Horizontal Submenu Tabs */}
        <div className="flex flex-wrap gap-1.5 w-full xl:w-auto">
          {[
            { id: 'dashboard', label: curr.tabDashboard },
            { id: 'add_entry', label: curr.tabAddEntry },
            { id: 'entries_list', label: curr.tabEntriesList },
            { id: 'budget', label: curr.tabBudget },
            { id: 'internal_report', label: curr.tabInternalReport }
          ].map(tab => {
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  if (tab.id === 'add_entry' && !editingEntryId) {
                    // Set clean base payload
                    setEditingEntryId(null);
                    setEntryFormData(prev => ({ ...prev, client_name: '', invoice_number: '', netto: 0, brutto: 0, iva_amount: 0 }));
                  }
                  setActiveSubTab(tab.id as any);
                }}
                className={`px-4 py-2 text-xs font-black rounded-full transition-all duration-200 ${isActive ? 'bg-[#34D399] text-white shadow-md' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ACTIVE SUB-TAB DISPATCHER */}

      {/* ----------------- SUB-TAB: DASHBOARD ----------------- */}
      {activeSubTab === 'dashboard' && (
        <div className="space-y-6">
          
          {/* Dashboard Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl md:text-2xl font-black tracking-tight text-slate-900">{curr.titleOverview}</h1>
              <p className="text-xs text-slate-400 mt-1 font-bold">{getConsolidatedPeriodText()}</p>
            </div>
            
            <button 
              onClick={() => {
                setEditingEntryId(null);
                setEntryFormData(prev => ({ ...prev, client_name: '', invoice_number: '', netto: 0, brutto: 0, iva_amount: 0 }));
                setActiveSubTab('add_entry');
              }}
              className="bg-slate-950 text-white font-black text-xs px-5 py-3 rounded-full flex items-center gap-2 hover:bg-slate-800 transition-all shadow-xs"
            >
              <Plus size={14} />
              <span>{curr.btnNewEntry}</span>
            </button>
          </div>

          {/* 4 Metrics Highlight Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* 1. Brutto Card */}
            <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs relative overflow-hidden group">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">{curr.bruttoLabel}</span>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">{formatCurrency(sumBrutto)}</p>
              <p className="text-[10px] text-emerald-500 font-bold mt-2 flex items-center gap-1">
                <TrendingUp size={12} />
                <span>+12% {curr.vsPrev}</span>
              </p>
              <div className="absolute top-4 right-4 text-emerald-500/10 bg-emerald-50 p-2.5 rounded-2xl group-hover:scale-105 transition-transform">
                <Building2 size={18} />
              </div>
            </div>

            {/* 2. Netto Card */}
            <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs relative overflow-hidden group">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">{curr.nettoLabel}</span>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">{formatCurrency(sumNetto)}</p>
              <p className="text-[10px] text-slate-450 font-semibold mt-2">{curr.taxEst}</p>
              <div className="absolute top-4 right-4 text-slate-500/10 bg-slate-50 p-2.5 rounded-2xl group-hover:scale-105 transition-transform">
                <Calculator size={18} />
              </div>
            </div>

            {/* 3. IVA tax Card */}
            <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs relative overflow-hidden group">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">{curr.ivaLabel}</span>
              <p className="text-2xl font-extrabold text-blue-600 mt-1">{formatCurrency(sumIva)}</p>
              <p className="text-[10px] text-slate-400 font-semibold mt-2">{curr.mwst}</p>
              <div className="absolute top-4 right-4 text-blue-500/10 bg-blue-50 p-2.5 rounded-2xl group-hover:scale-105 transition-transform">
                <Receipt size={18} />
              </div>
            </div>

            {/* 4. Total Received Card with custom left border highlight */}
            <div className="bg-white border-y border-r border-l-4 border-slate-100 border-l-[#34D399] rounded-3xl p-5 shadow-xs relative overflow-hidden group">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">{curr.receivedLabel}</span>
              <p className="text-2xl font-extrabold text-slate-900 mt-1">{formatCurrency(sumReceived)}</p>
              <p className="text-[10px] text-emerald-600 font-black mt-2 flex items-center gap-1">
                <Check size={12} className="text-[#34D399]" />
                <span>{((sumReceived / (sumBrutto || 1)) * 100).toFixed(0)}% {curr.clearance}</span>
              </p>
              <div className="absolute top-4 right-4 text-emerald-500/10 bg-emerald-50 p-2.5 rounded-2xl group-hover:scale-105 transition-transform">
                <Check size={18} className="text-[#34D399]" />
              </div>
            </div>
          </div>

          {/* Graphical representation and metadata */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left columnar chart space (Meta x Realizado comparative visual chart) */}
            <div className="bg-white border border-slate-100 rounded-3xl p-5 md:p-6 shadow-xs lg:col-span-2 space-y-4">
              <div>
                <h3 className="text-sm font-black text-slate-900">{curr.monthlyPerf}</h3>
                <p className="text-[11px] text-slate-400 mt-0.5 font-semibold">{curr.monthlyPerfSub}</p>
              </div>

              {/* Pure SVG and beautiful React custom Bar chart */}
              <div className="h-64 flex flex-col justify-end pt-4">
                <div className="flex-1 flex justify-around items-end gap-2 border-b border-slate-100 pb-1">
                  {last4periods.length === 0 ? (
                    <div className="text-xs text-slate-400 font-semibold mb-20 text-center w-full">Aguando lançamentos adicionais...</div>
                  ) : (
                    last4periods.map(period => {
                      const maxval = Math.max(...last4periods.map(p => Math.max(p.brutto, p.target)), 10000);
                      const tPct = (period.target / maxval) * 85; 
                      const rPct = (period.brutto / maxval) * 85;

                      return (
                        <div key={period.key} className="flex flex-col items-center flex-1 max-w-[100px] h-full justify-end group">
                          {/* Bars container */}
                          <div className="flex items-end gap-1.5 w-full h-full relative">
                            {/* Target Bar */}
                            <div 
                              style={{ height: `${tPct}%` }}
                              title={`${curr.targetLabel}: ${formatCurrency(period.target)}`}
                              className="w-1/2 bg-slate-100 hover:bg-slate-200 transition-all rounded-t-sm"
                            ></div>
                            {/* Realized Bar */}
                            <div 
                              style={{ height: `${rPct}%` }}
                              title={`${curr.realizedLabel}: ${formatCurrency(period.brutto)}`}
                              className="w-1/2 bg-emerald-800 hover:bg-emerald-900 transition-all rounded-t-sm"
                            ></div>
                          </div>
                          {/* Label info */}
                          <span className="text-[10px] font-black text-slate-500 mt-2">{period.month}/{period.year}</span>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Legend indicator */}
                <div className="flex gap-4 justify-center items-center pt-3 text-[10px] font-bold text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <span className="inline-block w-2.5 h-2.5 bg-slate-200 rounded-xs"></span>
                    <span>{curr.targetLabel}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="inline-block w-2.5 h-2.5 bg-emerald-800 rounded-xs"></span>
                    <span>{curr.realizedLabel}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right statistics checklist panel */}
            <div className="space-y-4">
              
              {/* META MENSAL circular gauge card */}
              <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs flex items-center justify-between gap-4">
                {/* SVG circular progress */}
                <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-slate-100"
                      strokeWidth="3.5"
                      stroke="currentColor"
                      fill="transparent"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className="text-[#34D399] transition-all duration-500"
                      strokeDasharray={`${Math.min(budgetGoalReachedPct, 100)}, 100`}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="transparent"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <div className="absolute text-center">
                    <span className="text-sm font-black text-slate-900">{budgetGoalReachedPct.toFixed(0)}%</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-wide">{curr.monthGoalTitle}</span>
                  <p className="text-lg font-black text-slate-900">{formatCurrency(currentBudget.target_brutto)}</p>
                  <p className="text-[10px] text-slate-400 font-bold">
                    {budgetDesvio < 0 
                      ? `${curr.goalMissing}: ${formatCurrency(Math.abs(budgetDesvio))}` 
                      : `Superado por: ${formatCurrency(budgetDesvio)}`
                    }
                  </p>
                </div>
              </div>

              {/* Second sub-card: complementary indicators list */}
              <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs space-y-3 font-semibold">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{curr.complementaryMetricsTitle}</span>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center py-1 border-b border-dashed border-slate-50">
                    <span className="text-slate-400">{curr.totalPendingLabel}</span>
                    <span className="font-mono text-red-500 font-extrabold">{formatCurrency(sumPending)}</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-dashed border-slate-50">
                    <span className="text-slate-400">{curr.bestClientLabel}</span>
                    <span className="text-slate-800 font-black truncate max-w-[140px]">{bestClient.name}</span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-400">{curr.totalEntriesLabel}</span>
                    <span className="font-mono text-slate-800 font-extrabold">{filteredEntries.length}</span>
                  </div>
                </div>
              </div>

              {/* AI automated analysis widget block */}
              <div className="bg-slate-50/50 border border-slate-100 rounded-3xl p-5 shadow-xs space-y-2">
                <div className="flex items-center gap-1.5 text-slate-800">
                  <Sparkles className="text-amber-500 w-4.5 h-4.5" />
                  <span className="text-xs font-black">{curr.aiAnalysisTitle}</span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-500 font-medium">
                  {activeLang === 'PT' 
                    ? `Faturamento brutto atingiu ${budgetGoalReachedPct.toFixed(1)}% do orçamento planejado (${formatCurrency(currentBudget.target_brutto)}). O faturamento líquido líquido é de ${formatCurrency(sumNetto)}, com valor acumulado correspondente de imposto MWSt em ${formatCurrency(sumIva)}.`
                    : activeLang === 'DE'
                    ? `Bruttoumsatz erreichte ${budgetGoalReachedPct.toFixed(1)}% des geplanten Budgets (${formatCurrency(currentBudget.target_brutto)}). Der Nettoertrag beläuft sich auf ${formatCurrency(sumNetto)}, mit einer entsprechenden Umsatzsteuersumme von ${formatCurrency(sumIva)}.`
                    : `Il fatturato lordo ha raggiunto il ${budgetGoalReachedPct.toFixed(1)}% del budget stimato (${formatCurrency(currentBudget.target_brutto)}). Il fatturato netto è pari a ${formatCurrency(sumNetto)}, con un'imposta IVA accumulata di ${formatCurrency(sumIva)}.`
                  }
                </p>
              </div>

            </div>
          </div>

          {/* Bottom section: Recent entries table list */}
          <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-xs">
            <div className="p-5 border-b border-slate-50 flex justify-between items-center">
              <span className="text-xs font-black text-slate-900 uppercase tracking-widest">{curr.recentEntriesTitle}</span>
              <button 
                onClick={() => setActiveSubTab('entries_list')}
                className="text-xs font-black text-[#34D399] flex items-center gap-1 hover:text-emerald-500 transition-colors"
              >
                <span>{curr.verTodasBtn}</span>
                <ChevronRight size={14} />
              </button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-semibold">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                    <th className="px-6 py-3">{curr.tblDate}</th>
                    <th className="px-5 py-3">{curr.tblClient}</th>
                    <th className="px-4 py-3">{curr.tblService}</th>
                    <th className="px-4 py-3 text-right">{curr.tblBrutto}</th>
                    <th className="px-4 py-3 text-center">{curr.tblStatus}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {filteredEntries.slice(0, 4).map(e => (
                    <tr key={e.id} className="hover:bg-slate-50/20">
                      <td className="px-6 py-4 font-mono text-slate-650">{formatDate(e.date)}</td>
                      <td className="px-5 py-4">
                        <div className="font-black text-slate-800">{e.client_name}</div>
                        <div className="font-mono text-[9px] text-[#34D399] mt-0.5">{e.invoice_number}</div>
                      </td>
                      <td className="px-4 py-4 text-slate-400 truncate max-w-[160px]">{e.service_type || '—'}</td>
                      <td className="px-4 py-4 text-right font-bold text-slate-800">{formatCurrency(e.brutto)}</td>
                      <td className="px-4 py-4 text-center">
                        <span className={`inline-block px-2.5 py-1 text-[9px] font-black rounded-full ${
                          e.status === 'paid' ? 'bg-emerald-50 text-emerald-600' :
                          e.status === 'pending' ? 'bg-red-50 text-red-600' :
                          e.status === 'partial' ? 'bg-orange-50 text-orange-600' : 'bg-slate-50 text-slate-400'
                        }`}>
                          {statusLabels[e.status]}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {filteredEntries.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400 font-semibold">{curr.noEntries}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}


      {/* ----------------- SUB-TAB: ADD / EDIT ENTRY FORM ----------------- */}
      {activeSubTab === 'add_entry' && (
        <form onSubmit={handleEntrySubmit} className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-xl md:text-2xl font-black text-slate-900">
                {editingEntryId ? curr.addEntryFormEditedTitle : curr.addEntryFormTitle}
              </h1>
              <p className="text-xs text-slate-405 font-bold mt-1">{curr.addEntryFormSub}</p>
            </div>
            <button 
              type="button" 
              onClick={() => setActiveSubTab('dashboard')}
              className="text-xs font-black text-slate-500 hover:text-slate-800 px-4 py-2 border border-slate-200 bg-white rounded-full transition-all"
            >
              {curr.btnCancel}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Card fields (General records) */}
            <div className="bg-white border border-slate-100 rounded-3xl p-5 md:p-6 shadow-xs lg:col-span-2 space-y-4">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest pb-2 border-b border-slate-50">{curr.generalInfoSection}</h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">{curr.tblDate} *</label>
                  <input 
                    type="date" 
                    value={entryFormData.date}
                    onChange={e => setEntryFormData(prev => ({ ...prev, date: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-emerald-400"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">{curr.filterAno}-nº (Rechnung) *</label>
                  <input 
                    type="text" 
                    value={entryFormData.invoice_number}
                    placeholder="ex: RE-2026-0049"
                    onChange={e => setEntryFormData(prev => ({ ...prev, invoice_number: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-emerald-400"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase">{curr.filterCliente} *</label>
                <input 
                  type="text" 
                  value={entryFormData.client_name}
                  placeholder="ex: Global Logistics AG"
                  onChange={e => setEntryFormData(prev => ({ ...prev, client_name: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-emerald-400"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">{curr.filterTipoImposto}</label>
                  <select 
                    value={entryFormData.iva_rate}
                    onChange={e => handleTaxRateModify(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 outline-none focus:border-emerald-400"
                  >
                    <option value="19">19% Standard (MWST)</option>
                    <option value="7">7% Ermäßigt</option>
                    <option value="0">0% Steuerfrei</option>
                    <option value="13b">§13b Reverse Charge</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">{curr.tblService}</label>
                  <input 
                    type="text" 
                    value={entryFormData.service_type}
                    onChange={e => setEntryFormData(prev => ({ ...prev, service_type: e.target.value }))}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:border-emerald-400"
                  />
                </div>
              </div>

              {/* PDF functional uploader widget */}
              <div className="space-y-1.5 pt-2">
                <label className="text-[10px] font-black text-slate-400 uppercase">{curr.pdfFileLabel}</label>
                
                {entryFormData.pdf_link ? (
                  <div className="border border-emerald-200 bg-emerald-50/10 rounded-2xl p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-emerald-55 text-[#34D399] rounded-xl flex items-center justify-center">
                        <FileText size={20} />
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-black text-slate-800">
                          {activeLang === 'PT' ? 'PDF Anexado com Sucesso' : activeLang === 'DE' ? 'PDF erfolgreich angehängt' : 'PDF allegato con successo'}
                        </p>
                        <a 
                          href={entryFormData.pdf_link} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-[10px] text-indigo-600 font-bold hover:underline block mt-0.5"
                        >
                          {activeLang === 'PT' ? 'Visualizar Documento ↗' : activeLang === 'DE' ? 'Dokument anzeigen ↗' : 'Visualizza documento ↗'}
                        </a>
                      </div>
                    </div>
                    <button 
                      type="button"
                      onClick={() => setEntryFormData(prev => ({ ...prev, pdf_link: '' }))}
                      className="text-xs font-black text-rose-500 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-xl transition-all cursor-pointer"
                    >
                      {activeLang === 'PT' ? 'Remover' : activeLang === 'DE' ? 'Entfernen' : 'Rimuovi'}
                    </button>
                  </div>
                ) : (
                  <div 
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    onClick={() => document.getElementById('pdf-file-input')?.click()}
                    className="border border-dashed border-slate-200 hover:border-[#34D399] rounded-2xl p-6 text-center cursor-pointer bg-slate-50/50 hover:bg-white transition-all group"
                  >
                    <input 
                      type="file" 
                      id="pdf-file-input" 
                      accept=".pdf" 
                      onChange={handleFileChange}
                      className="hidden" 
                    />
                    {isUploadingPdf ? (
                      <div className="space-y-2">
                        <RefreshCw className="mx-auto w-8 h-8 text-[#34D399] animate-spin" />
                        <p className="text-xs font-black text-emerald-600 animate-pulse">
                          {activeLang === 'PT' ? 'A carregar ficheiro...' : activeLang === 'DE' ? 'Wird hochgeladen...' : 'Caricamento in corso...'}
                        </p>
                      </div>
                    ) : (
                      <>
                        <Download className="mx-auto w-8 h-8 text-slate-350 mb-2 group-hover:scale-110 group-hover:text-[#34D399] transition-transform" />
                        <p className="text-xs font-black text-slate-700">{curr.pdfDragHelp}</p>
                        {pdfUploadError && (
                          <p className="text-[10px] text-rose-500 font-bold mt-2">{pdfUploadError}</p>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right Card fields (Values, Tax, and Status) */}
            <div className="space-y-6">
              
              {/* Values and Tax Block */}
              <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs space-y-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest pb-1 border-b border-slate-50">{curr.valuesTaxesSection}</h3>
                
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-450 uppercase">{curr.tblNetto} (€)</label>
                  <input 
                    type="number" 
                    step="0.01"
                    value={entryFormData.netto || ''}
                    placeholder="0.00"
                    onChange={e => handleNettoMath(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-800 font-mono text-right outline-none focus:border-emerald-400"
                  />
                </div>

                {/* Badges outputs side-by-side matching Image 2 */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-blue-50/60 border border-blue-100 rounded-2xl p-3 text-center">
                    <span className="text-[9px] font-black text-blue-500 uppercase">{curr.tblIva}</span>
                    <p className="text-sm font-extrabold text-blue-700 mt-0.5 font-mono">{entryFormData.iva_amount.toFixed(2)} €</p>
                  </div>
                  <div className="bg-slate-900 border border-slate-950 rounded-2xl p-3 text-center text-white">
                    <span className="text-[9px] font-black text-slate-400 uppercase">{curr.tblBrutto}</span>
                    <p className="text-sm font-extrabold text-white mt-0.5 font-mono">{entryFormData.brutto.toFixed(2)} €</p>
                  </div>
                </div>

                {entryFormData.iva_rate === '13b' && (
                  <div className="p-3 bg-amber-50 rounded-xl border border-amber-100 text-[10px] font-bold text-amber-700 leading-normal">
                    {curr.compHeader.includes("Reverse") ? "" : "§ 13b Reverse Charge ativo. Imposto contabilizado como autoliquidação pelo destinatário."}
                  </div>
                )}
              </div>

              {/* Status & payment toggle button matching Image 2 buttons */}
              <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs space-y-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest pb-1 border-b border-slate-50">{curr.statusPaymentSection}</h3>
                
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setEntryFormData(prev => ({ ...prev, status: 'pending' }))}
                    className={`px-4 py-3 font-black text-xs rounded-xl tracking-tight transition-all duration-200 border ${
                      entryFormData.status === 'pending' 
                        ? 'bg-rose-50 text-rose-600 border-rose-200 shadow-xs' 
                        : 'bg-white text-slate-550 border-slate-150 hover:bg-slate-50'
                    }`}
                  >
                    {curr.statusPending}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEntryFormData(prev => ({ ...prev, status: 'paid' }))}
                    className={`px-4 py-3 font-black text-xs rounded-xl tracking-tight transition-all duration-200 border ${
                      entryFormData.status === 'paid' 
                        ? 'bg-[#34D399] text-white border-emerald-400 shadow-xs' 
                        : 'bg-white text-slate-550 border-slate-150 hover:bg-slate-50'
                    }`}
                  >
                    {curr.statusPaid}
                  </button>
                </div>

                <div className="space-y-1 pt-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase">{curr.paymentMethodLabel}</label>
                  <select 
                    value={entryFormData.payment_method}
                    onChange={e => setEntryFormData(prev => ({ ...prev, payment_method: e.target.value as any }))}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-700 outline-none"
                  >
                    <option value="transfer">{paymentMethodLabels.transfer}</option>
                    <option value="cash">{paymentMethodLabels.cash}</option>
                    <option value="card">{paymentMethodLabels.card}</option>
                    <option value="paypal">PayPal</option>
                  </select>
                </div>
              </div>

              {/* Action operations */}
              <button
                type="submit"
                className="w-full bg-slate-950 hover:bg-slate-800 text-white font-black text-xs py-3.5 rounded-full transition-all shadow-md flex items-center justify-center gap-2"
              >
                <Save size={14} />
                <span>{curr.btnSave}</span>
              </button>

            </div>
          </div>
        </form>
      )}


      {/* ----------------- SUB-TAB: ALL ENTRIES REGISTRY LIST ----------------- */}
      {activeSubTab === 'entries_list' && (
        <div className="space-y-6">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl md:text-2xl font-black text-slate-900">{curr.tabEntriesList}</h1>
              <p className="text-xs text-slate-400 mt-1 font-semibold">{authNote()}</p>
            </div>

            <div className="flex gap-2">
              <button 
                onClick={handleExportCSV}
                className="bg-white border border-slate-200 hover:bg-slate-50 font-black text-xs px-4 py-2.5 rounded-full flex items-center gap-1.5 text-slate-700 transition-all shadow-2xs"
              >
                <FileSpreadsheet size={14} className="text-slate-500" />
                <span>CSV</span>
              </button>
              <button 
                onClick={handleExportPDF}
                className="bg-slate-950 hover:bg-slate-800 font-black text-xs px-4 py-2.5 rounded-full flex items-center gap-1.5 text-white transition-all shadow-xs"
              >
                <Download size={14} />
                <span>PDF</span>
              </button>
            </div>
          </div>

          {/* Filters Card Panel aligned with reference screenshots */}
          <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {/* MÊS */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{curr.filterMês}</label>
                <select 
                  value={filterMonth}
                  onChange={e => setFilterMonth(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-2.5 py-2.5 text-xs font-bold text-slate-700 outline-none"
                >
                  <option value="all">Filtro Geral</option>
                  {Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0')).map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              {/* ANO */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{curr.filterAno}</label>
                <select 
                  value={filterYear}
                  onChange={e => setFilterYear(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-2.5 py-2.5 text-xs font-bold text-slate-700 outline-none"
                >
                  <option value="all">Filtro Geral</option>
                  {['2024', '2025', '2026', '2027'].map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>

              {/* CLIENT SELECT dropdown */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{curr.filterCliente}</label>
                <select 
                  value={filterClient}
                  onChange={e => setFilterClient(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-2.5 py-2.5 text-xs font-bold text-slate-705 outline-none truncate"
                >
                  <option value="">Filtro Geral</option>
                  {Array.from(new Set(entries.map(e => e.client_name))).map(name => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </select>
              </div>

              {/* STATUS select */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{curr.filterStatusLabel}</label>
                <select 
                  value={filterStatus}
                  onChange={e => setFilterStatus(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-2.5 py-2.5 text-xs font-bold text-slate-700 outline-none"
                >
                  <option value="all">Filtro Geral</option>
                  <option value="paid">{curr.statusPaid}</option>
                  <option value="pending">{curr.statusPending}</option>
                  <option value="partial">{curr.statusPartial}</option>
                  <option value="cancelled">{curr.statusCancelled}</option>
                </select>
              </div>

              {/* TAX VAT SELECTOR */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{curr.filterTipoImposto}</label>
                <select 
                  value={filterVatType}
                  onChange={e => setFilterVatType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-2.5 py-2.5 text-xs font-bold text-slate-700 outline-none"
                >
                  <option value="all">Filtro Geral</option>
                  <option value="19">19% MWST</option>
                  <option value="7">7% Reduziert</option>
                  <option value="0">0% Isento</option>
                  <option value="13b">§13b Reverse Charge</option>
                </select>
              </div>
            </div>

            {/* Counts count bar and search box side-by-side */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-3 border-t border-slate-50">
              <span className="text-xs font-black text-slate-400">{filteredEntries.length} {curr.entriesFound}</span>
              
              <div className="relative w-full sm:max-w-xs">
                <input 
                  type="text" 
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder={curr.searchPlaceholder}
                  className="w-full bg-slate-50 border border-slate-100 rounded-full pl-8 pr-4 py-1.5 text-xs font-semibold text-slate-750 outline-none focus:border-emerald-400"
                />
                <Search size={14} className="absolute left-2.5 top-2.5 text-slate-400" />
              </div>
            </div>
          </div>

          {/* Main Entries Table Registry with checkboxes and actions */}
          <div className="bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-semibold">
                <thead>
                  <tr className="bg-slate-50/50 border-b border-slate-100 text-[10px] font-black uppercase text-slate-400 tracking-wider">
                    <th className="px-5 py-3.5 text-center w-12">
                      <input 
                        type="checkbox" 
                        checked={filteredEntries.length > 0 && selectedEntryIds.length === filteredEntries.length}
                        onChange={toggleSelectAll}
                        className="rounded border-slate-300 w-3.5 h-3.5 text-emerald-500 focus:ring-emerald-400"
                      />
                    </th>
                    <th className="px-4 py-3.5">{curr.tblDate}</th>
                    <th className="px-4 py-3.5">{curr.tblClient}</th>
                    <th className="px-4 py-3.5">RECHNUNG Nº</th>
                    <th className="px-4 py-3.5">{curr.tblService}</th>
                    <th className="px-4 py-3.5 text-right">{curr.tblNetto}</th>
                    <th className="px-4 py-3.5 text-right">{curr.tblBrutto}</th>
                    <th className="px-4 py-3.5 text-center">{curr.tblStatus}</th>
                    <th className="px-5 py-3.5 text-center">{curr.tblActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50 text-slate-700 font-semibold text-[11px]">
                  {filteredEntries.map(e => (
                    <tr key={e.id} className="hover:bg-slate-50/15">
                      <td className="px-5 py-4 text-center">
                        <input 
                          type="checkbox" 
                          checked={selectedEntryIds.includes(e.id!)}
                          onChange={() => toggleSelectEntry(e.id!)}
                          className="rounded border-slate-300 w-3.5 h-3.5 text-emerald-500 focus:ring-emerald-400"
                        />
                      </td>
                      <td className="px-4 py-4 font-mono">{formatDate(e.date)}</td>
                      <td className="px-4 py-4 font-black text-slate-900">{e.client_name}</td>
                      <td className="px-4 py-4 font-mono font-bold text-[#34D399]">{e.invoice_number}</td>
                      <td className="px-4 py-4 text-slate-400 truncate max-w-[140px]">{e.service_type || '—'}</td>
                      <td className="px-4 py-4 text-right font-mono text-slate-600">{e.netto.toFixed(2)} €</td>
                      <td className="px-4 py-4 text-right font-mono font-bold text-slate-900">{e.brutto.toFixed(2)} €</td>
                      <td className="px-4 py-4 text-center">
                        <span className={`inline-block px-2 py-0.5 text-[9px] font-black rounded-lg ${
                          e.status === 'paid' ? 'bg-emerald-50 text-emerald-600' :
                          e.status === 'pending' ? 'bg-rose-50 text-rose-600' :
                          e.status === 'partial' ? 'bg-amber-50 text-amber-600' : 'bg-slate-50 text-slate-400'
                        }`}>
                          {statusLabels[e.status]}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-1.5">
                           {e.pdf_link && (
                            <a 
                              href={e.pdf_link}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={activeLang === 'PT' ? "Ver PDF" : activeLang === 'DE' ? "PDF anzeigen" : "Visualizza PDF"}
                              className="p-1 text-red-500 hover:text-red-700 hover:bg-slate-50 rounded flex items-center justify-center transition-all"
                            >
                              <FileText size={13} />
                            </a>
                          )}
                          <button 
                            title="Visualizar"
                            onClick={() => handleEditEntry(e)}
                            className="p-1 text-slate-400 hover:text-emerald-500 hover:bg-slate-50 rounded"
                          >
                            <Eye size={13} />
                          </button>
                          <button 
                            title="Editar"
                            onClick={() => handleEditEntry(e)}
                            className="p-1 text-slate-400 hover:text-slate-950 hover:bg-slate-50 rounded"
                          >
                            <Edit size={13} />
                          </button>
                          <button 
                            title="Duplicar"
                            onClick={() => {
                              const dupe = { ...e, id: undefined, invoice_number: `${e.invoice_number}-CÓPIA` };
                              setEditingEntryId(null);
                              setEntryFormData(dupe);
                              setActiveSubTab('add_entry');
                            }}
                            className="p-1 text-slate-400 hover:text-blue-500 hover:bg-slate-50 rounded"
                          >
                            <Copy size={13} />
                          </button>
                          <button 
                            onClick={() => handleDeleteEntry(e.id!)}
                            className="p-1 text-slate-400 hover:text-red-500 hover:bg-slate-50 rounded"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredEntries.length === 0 && (
                    <tr>
                      <td colSpan={9} className="py-12 text-center text-slate-400 font-semibold">{curr.noEntries}</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination controls footer matching Image 3 style */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-between items-center text-xs font-bold text-slate-500">
              <span>{curr.exibindo} {filteredEntries.length} {curr.de} {filteredEntries.length} {curr.entriesFound}</span>
              <div className="flex gap-1.5">
                <button className="px-2 py-1 border border-slate-200 rounded hover:bg-white cursor-pointer disabled:opacity-50">{"<"}</button>
                <button className="px-3 py-1 bg-[#34D399] text-white rounded">1</button>
                <button className="px-2 py-1 border border-slate-200 rounded hover:bg-white cursor-pointer">{">"}</button>
              </div>
            </div>
          </div>

        </div>
      )}


      {/* ----------------- SUB-TAB: MONATSBUDGET PLAN ----------------- */}
      {activeSubTab === 'budget' && (
        <form onSubmit={handleBudgetSubmit} className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-xl md:text-2xl font-black text-slate-900">{curr.monthlyBudgetTitle}</h1>
              <p className="text-xs text-slate-404 font-semibold mt-1">{curr.monthlyBudgetSub}</p>
            </div>
          </div>

          <div className="bg-white border border-slate-100 rounded-3xl p-5 md:p-6 shadow-xs max-w-xl space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase">{curr.filterMês}</label>
                <select 
                  value={budgetFormData.month}
                  onChange={e => setBudgetFormData(prev => ({ ...prev, month: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 outline-none"
                >
                  {Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0')).map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase">{curr.filterAno}</label>
                <select 
                  value={budgetFormData.year}
                  onChange={e => setBudgetFormData(prev => ({ ...prev, year: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 outline-none"
                >
                  {['2024', '2025', '2026', '2027'].map(y => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-450 uppercase">{curr.targetLabel} Brutto (€)</label>
                <input 
                  type="number" 
                  value={budgetFormData.target_brutto}
                  onChange={e => setBudgetFormData(prev => ({ ...prev, target_brutto: Number(e.target.value) }))}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 font-mono text-right outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-450 uppercase">{curr.targetLabel} Netto (€)</label>
                <input 
                  type="number" 
                  value={budgetFormData.target_netto}
                  onChange={e => setBudgetFormData(prev => ({ ...prev, target_netto: Number(e.target.value) }))}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 font-mono text-right outline-none"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-450 uppercase">Mínimo Aceitável (Min)</label>
                <input 
                  type="number" 
                  value={budgetFormData.min_target}
                  onChange={e => setBudgetFormData(prev => ({ ...prev, min_target: Number(e.target.value) }))}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 font-mono text-right outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-450 uppercase">Meta Ideal (€)</label>
                <input 
                  type="number" 
                  value={budgetFormData.ideal_target}
                  onChange={e => setBudgetFormData(prev => ({ ...prev, ideal_target: Number(e.target.value) }))}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-800 font-mono text-right outline-none"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-400 uppercase">Metas por Clientes Estratégicos</label>
              <textarea 
                value={budgetFormData.target_per_client}
                rows={2}
                onChange={e => setBudgetFormData(prev => ({ ...prev, target_per_client: e.target.value }))}
                className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-705 outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-slate-950 hover:bg-slate-800 text-white font-black text-xs py-3 rounded-full transition-all shadow-md"
            >
              {curr.btnSave}
            </button>
          </div>
        </form>
      )}


      {/* ----------------- SUB-TAB: INTERNAL STATEMENT REPORT PREVIEW ----------------- */}
      {activeSubTab === 'internal_report' && (
        <div className="space-y-6">
          
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-xl md:text-2xl font-black text-slate-900">{curr.relatorioTitle}</h1>
              <p className="text-xs text-slate-400 mt-1 font-bold">Acompanhamento interno de balanço, faturamento e fluxo fiscal.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Left Column: Official visual document page preview matching Image 4 */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-md lg:col-span-2 space-y-6 font-sans border-t-8 border-t-[#065F5F]/60">
              
              {/* Document Letterhead */}
              <div className="flex justify-between items-start border-b border-slate-150 pb-5">
                <div className="space-y-1">
                  <span className="text-[10px] font-black text-slate-405 uppercase tracking-widest">{curr.relatorioEntity}</span>
                  <p className="text-sm font-black text-slate-900">Soares Ferreira & Vianello GbR</p>
                  <p className="text-[10px] text-slate-400 italic font-semibold leading-relaxed">
                    Schellingstr. 12, 07548 Gera, Germany<br />
                    admin@criattus-solutions.com | Steuernummer 161/220/05562
                  </p>
                </div>

                <div className="text-right">
                  <span className="inline-block px-3 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-black rounded-full mb-1">CRIATTUS BUDGET</span>
                  <p className="font-mono text-[9px] text-slate-400 font-bold">ID: #CS-202611-001</p>
                </div>
              </div>

              {/* Document title and month reference period */}
              <div className="text-center py-4 bg-slate-50/50 rounded-2xl border border-slate-100">
                <h2 className="text-base font-black text-slate-900 uppercase tracking-wider">{curr.relatorioTitle}</h2>
                <p className="text-xs text-[#34D399] font-black mt-1">Período: 01/{filterMonth}/{filterYear} - 30/{filterMonth}/{filterYear}</p>
              </div>

              {/* Three vertical-dashed metric badges */}
              <div className="grid grid-cols-3 gap-4 py-2">
                <div className="border-l-2 border-l-cyan-400 pl-3">
                  <span className="text-[9px] font-black text-slate-400 uppercase">RECEITA TOTAL</span>
                  <p className="text-base font-extrabold text-[#0D6EFD] mt-0.5 font-mono">{formatCurrency(sumBrutto)}</p>
                </div>
                <div className="border-l-2 border-l-[#34D399] pl-3">
                  <span className="text-[9px] font-black text-slate-400 uppercase">MARGEM NETTO</span>
                  <p className="text-base font-extrabold text-slate-950 mt-0.5 font-mono">{((sumNetto / (sumBrutto || 1)) * 100).toFixed(0)}%</p>
                </div>
                <div className="border-l-2 border-l-[#0D6EFD] pl-3">
                  <span className="text-[9px] font-black text-slate-400 uppercase">PROJEÇÃO ANUAL</span>
                  <p className="text-base font-extrabold text-slate-950 mt-0.5 font-mono">{formatCurrency(sumBrutto * 12)}</p>
                </div>
              </div>

              {/* Inline Items simple report list */}
              <div className="space-y-2">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider">Detalhamento dos Lançamentos</span>
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-sans text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 pb-2 text-slate-400 text-[10px] font-black uppercase">
                        <th className="py-2">DATA</th>
                        <th className="py-2">DESCRIÇÃO</th>
                        <th className="py-2 text-right">VALOR BRUTTO</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                      {filteredEntries.slice(0, 10).map(e => (
                        <tr key={e.id}>
                          <td className="py-2.5 font-mono">{formatDate(e.date)}</td>
                          <td className="py-2.5">
                            <div>{e.client_name}</div>
                            <div className="text-[9.5px] italic text-slate-400 font-medium">{e.service_type || 'Unterhaltsreinigung'}</div>
                          </td>
                          <td className="py-2.5 text-right font-mono font-bold text-slate-900">{formatCurrency(e.brutto)}</td>
                        </tr>
                      ))}
                      {filteredEntries.length === 0 && (
                        <tr>
                          <td colSpan={3} className="py-6 text-center text-slate-400 italic">Sem registros para o período especificado.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Dynamic totals section on document footer */}
              <div className="bg-slate-900 text-white rounded-2xl p-4 flex justify-between items-center">
                <span className="text-xs font-black uppercase tracking-wider">Soma Total do Período</span>
                <span className="text-lg font-extrabold font-mono">{formatCurrency(sumBrutto)}</span>
              </div>

              {/* Official standard Notes on the bottom paper preview */}
              <div className="space-y-1.5 pt-2">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{curr.relatorioNotes}</span>
                <div className="bg-slate-50 border border-slate-100 text-slate-500 rounded-2xl p-4 text-[11px] leading-relaxed font-semibold">
                  {curr.relatorioNotesText}
                </div>
              </div>

            </div>

            {/* Right Column: Controls, Exports and Setup parameters */}
            <div className="space-y-6">
              
              {/* Report setup control */}
              <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs space-y-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest pb-1 border-b border-slate-50">{curr.configRelatorioTitle}</h3>
                
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Mês de Referência</label>
                  <select 
                    value={filterMonth}
                    onChange={e => setFilterMonth(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 outline-none"
                  >
                    <option value="all">Filtro Geral</option>
                    {Array.from({ length: 12 }, (_, i) => (i + 1).toString().padStart(2, '0')).map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Idioma do Documento</label>
                  <select 
                    value={activeLang}
                    onChange={e => setActiveLang(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 outline-none"
                  >
                    <option value="PT">Português (BR)</option>
                    <option value="DE">Deutsch (DE)</option>
                    <option value="IT">Italiano (IT)</option>
                  </select>
                </div>

                <button 
                  onClick={fetchData}
                  className="w-full bg-slate-950 font-black text-xs py-3 rounded-full text-white flex items-center justify-center gap-2"
                >
                  <RefreshCw size={14} className="animate-spin duration-1000" />
                  <span>{curr.btnUpdatePreview}</span>
                </button>
              </div>

              {/* Export action tiles grid matching Image 4 */}
              <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs space-y-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest pb-1 border-b border-slate-50">{curr.exportCenterTitle}</h3>
                
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={handleExportPDF}
                    className="bg-slate-50 hover:bg-slate-100 border border-slate-100 p-4 rounded-2xl text-center cursor-pointer transition-all space-y-2"
                  >
                    <FileText className="mx-auto text-blue-500 w-5 h-5" />
                    <p className="text-[10px] font-black text-slate-700">Exportar PDF</p>
                  </button>
                  <button 
                    onClick={handleExportCSV}
                    className="bg-slate-50 hover:bg-slate-100 border border-slate-100 p-4 rounded-2xl text-center cursor-pointer transition-all space-y-2"
                  >
                    <FileSpreadsheet className="mx-auto text-emerald-500 w-5 h-5" />
                    <p className="text-[10px] font-black text-slate-700">Excel / XLSX</p>
                  </button>
                  <button 
                    onClick={handleExportCSV}
                    className="bg-slate-50 hover:bg-slate-100 border border-slate-100 p-4 rounded-2xl text-center cursor-pointer transition-all space-y-2"
                  >
                    <Info className="mx-auto text-cyan-600 w-5 h-5" />
                    <p className="text-[10px] font-black text-slate-700">CSV Export</p>
                  </button>
                  <button 
                    onClick={() => window.print()}
                    className="bg-slate-50 hover:bg-slate-100 border border-slate-100 p-4 rounded-2xl text-center cursor-pointer transition-all space-y-2"
                  >
                    <Printer className="mx-auto text-slate-600 w-5 h-5" />
                    <p className="text-[10px] font-black text-slate-700">Imprimir</p>
                  </button>
                </div>
              </div>

              {/* Performance highlights summary card */}
              <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs space-y-3 font-semibold">
                <span className="text-[10px] font-black text-slate-405 uppercase tracking-wide">{curr.perfSummaryTitle}</span>
                
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center py-1 border-b border-dashed border-slate-50">
                    <span className="text-slate-400">{curr.growthTrend}</span>
                    <span className="text-emerald-500 font-black">+8.4%</span>
                  </div>
                  <div className="flex justify-between items-center py-1 border-b border-dashed border-slate-50">
                    <span className="text-slate-400">{curr.topCat}</span>
                    <span className="text-slate-800 font-black">Gebäudereinigung</span>
                  </div>
                  <div className="flex justify-between items-center py-1">
                    <span className="text-slate-400">{curr.fiscalEfficiency}</span>
                    <span className="text-emerald-500 font-black">Otimizado</span>
                  </div>
                </div>
              </div>

              {/* Support question helper box */}
              <div className="border border-dashed border-[#0D6EFD]/40 bg-blue-50/20 rounded-3xl p-4 flex gap-3 items-start">
                <Info size={16} className="text-[#0D6EFD] shrink-0 mt-0.5" />
                <p className="text-[10.5px] leading-normal font-semibold text-slate-500">{curr.supportHelp}</p>
              </div>

            </div>
          </div>

        </div>
      )}


      {/* 3. Corporate Disclaimer legal footnote */}
      <div className="pt-6 border-t border-slate-100 text-center leading-relaxed max-w-2xl mx-auto space-y-1">
        <p className="font-bold text-[9px] text-slate-400 italic">"Este módulo administrativo atende de forma integral as obrigatoriedades fiscais de monitoramento do Steuernummer e USt-IdNr nos termos da regulamentação contábil federal da Alemanha."</p>
        <p className="text-[8px] text-slate-400 font-mono">© Soares Ferreira & Vianello GbR - Criattus Solutions Cleaner. Todos os direitos reservados.</p>
      </div>

    </div>
  );

  function authNote() {
    if (activeLang === 'PT') return "Gerencie e acompanhe todos os lançamentos financeiros da empresa.";
    if (activeLang === 'DE') return "Verwalten und verfolgen Sie alle Finanzbuchungen des Unternehmens.";
    return "Gestisci e monitora tutte le registrazioni finanziarie dell'azienda.";
  }
}
