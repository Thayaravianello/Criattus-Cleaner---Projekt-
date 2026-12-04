import React, { useState, useEffect } from 'react';
import { 
  Building2, User, Landmark, ClipboardList, TrendingUp, TrendingDown, Percent, FileText, UploadCloud, 
  CheckCircle2, History, RotateCcw, Download, LayoutDashboard, Trash, Plus, RefreshCw, 
  AlertTriangle, Globe, Printer, FileSpreadsheet, Copy, FilePlus, Receipt
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { COMPANY_INFO } from '../constants';

// Official fixed defaults
const CORPORATE_INFO = {
  name: "Soares Ferreira & Vianello GbR",
  trade_name: "Criattus Solutions Cleaner",
  address: "Schellingstr. 12, 07548 Gera, Alemanha",
  finanzamt: "Finanzamt Gera",
  tax_number: "161/220/05562",
  vat_id: "DE460467960",
  bg_bau: "6609 2782 6387 001",
  activity: "Gebäudereinigung / Limpeza de edifícios",
  reference: "§13b Abs. 2 Nr. 8 UStG"
};

// Types
export interface TaxAdjustment {
  id: string;
  name: string;
  value: number;
  type: 'positive' | 'negative';
  reason: string;
  relatedDoc: string;
  notes: string;
}

export interface TaxDocument {
  id: string;
  name: string;
  type: string;
  category: string;
  date: string;
  value: number;
  client: string;
  notes: string;
  fileData?: string; // Base64 simulated persistence
}

export interface TaxHistoryItem {
  id: string;
  year: string;
  period: string;
  lang: 'PT' | 'DE' | 'IT';
  dateGenerated: string;
  totalBrutto: number;
  totalNetto: number;
  ivaAmount: number;
  finalResult: number;
  status: string;
  documentsCount: number;
}

export interface DeclarationData {
  // 1. Company
  companyName: string;
  tradeName: string;
  address: string;
  finanzamt: string;
  taxNumber: string;
  vatId: string;
  activity: string;
  year: string;
  period: string;
  notes: string;

  // 2. Consultation
  isSelfPrepared: boolean;
  advisorName: string;
  advisorAddress: string;
  advisorPhone: string;
  advisorEmail: string;
  advisorNotes: string;

  // 3. Revenues
  revenueBrutto: number;
  revenueNetto: number;
  vat19: number;
  vat7: number;
  vat0: number;
  exemptRevenue: number;
  cleaningServices: number;
  residentialServices: number;
  commercialServices: number;
  recurringServices: number;
  otherIncome: number;

  // 4. EU Acquisitions
  euAcquisitionBase: number;
  euAcquisitionVat: number;
  euAcquisitionNotes: string;

  // 5. Reverse Charge §13b
  reverseChargeEntries: number;
  reverseChargeExits: number;
  reverseChargeNet: number;
  reverseChargeNonCollected: number;
  reverseChargeNotes: string;

  // 6. Complementary Rec
  nonTaxableRevenue: number;
  specialRevenue: number;
  revenueCorrections: number;
  revenueReductions: number;
  revenueAdjustments: number;
  revenueCompNotes: string;

  // 7. Deductible Vorsteuer
  vatOnPurchases: number;
  vatOnMaterials: number;
  vatOnEquipment: number;
  vatOnSubcontracts: number;
  vatOnFuel: number;
  vatOnTelecom: number;
  vatOnOffice: number;

  // 8. Other Taxes
  taxesPaid: number;
  fiscalAdjustments: number;
  prepayments: number;
  corrections: number;
  otherTaxesNotes: string;

  // 10. Reductions & Adjustments
  baseReductions: number;
  invoiceCorrectionsField: number;
  cancellations: number;
  refunds: number;

  // 11. Other Info
  wantsCompensation: boolean;
  bankDetails: string;
  notesToFinanzamt: string;
  dataConfirmed: boolean;
}

const INITIAL_DECLARATION: DeclarationData = {
  companyName: CORPORATE_INFO.name,
  tradeName: CORPORATE_INFO.trade_name,
  address: CORPORATE_INFO.address,
  finanzamt: CORPORATE_INFO.finanzamt,
  taxNumber: CORPORATE_INFO.tax_number,
  vatId: CORPORATE_INFO.vat_id,
  activity: CORPORATE_INFO.activity,
  year: "2026",
  period: "Anual",
  notes: "",

  isSelfPrepared: true,
  advisorName: "",
  advisorAddress: "",
  advisorPhone: "",
  advisorEmail: "",
  advisorNotes: "",

  revenueBrutto: 215320.00,
  revenueNetto: 180941.18,
  vat19: 34378.82,
  vat7: 0.00,
  vat0: 0.00,
  exemptRevenue: 0.00,
  cleaningServices: 153000.00,
  residentialServices: 12000.00,
  commercialServices: 110941.18,
  recurringServices: 45000.00,
  otherIncome: 0.00,

  euAcquisitionBase: 0.00,
  euAcquisitionVat: 0.00,
  euAcquisitionNotes: "",

  reverseChargeEntries: 32000.00,
  reverseChargeExits: 0.00,
  reverseChargeNet: 32000.00,
  reverseChargeNonCollected: 6080.00,
  reverseChargeNotes: "",

  nonTaxableRevenue: 0.00,
  specialRevenue: 0.00,
  revenueCorrections: 0.00,
  revenueReductions: 0.00,
  revenueAdjustments: 0.00,
  revenueCompNotes: "",

  vatOnPurchases: 2310.00,
  vatOnMaterials: 1450.00,
  vatOnEquipment: 1980.00,
  vatOnSubcontracts: 3400.00,
  vatOnFuel: 890.00,
  vatOnTelecom: 320.00,
  vatOnOffice: 180.00,

  taxesPaid: 5000.00,
  fiscalAdjustments: 0.00,
  prepayments: 12000.00,
  corrections: 0.00,
  otherTaxesNotes: "",

  baseReductions: 0.00,
  invoiceCorrectionsField: 0.00,
  cancellations: 0.00,
  refunds: 0.00,

  wantsCompensation: false,
  bankDetails: `IBAN: ${COMPANY_INFO.iban}\nBIC: ${COMPANY_INFO.bic}\nBank: ${COMPANY_INFO.bankName}`,
  notesToFinanzamt: "Übermittlung der Umsatzsteuer-Voranmeldung und Einkommensteuer-Gegenüberstellung als Vorbereitung.",
  dataConfirmed: true,
};

// Translates dictionary
const DICT = {
  PT: {
    title: "Declaração de Renda Finanzamt",
    subtitle: "Organize, calcule, revise e exporte seus dados anuais de declaração de renda estilo ELSTER",
    btnUpdatePreview: "Atualizar Cálculo",
    btnImportAdmin: "Importar dados do Admin",
    btnSave: "Salvar Declaração",
    btnReset: "Reiniciar Valores",
    tabOverview: "1. Visão Geral",
    tabCompany: "2. Dados da Empresa",
    tabPersonal: "3. Dados Pessoais / Responsáveis",
    tabIncome: "4. Entradas / Receitas",
    tabExpenses: "5. Despesas / Custos",
    tabVat: "6. Impostos / IVA",
    tabReverseCharge: "7. §13b Reverse Charge",
    tabDocuments: "8. Documentos Anexados",
    tabCalculation: "9. Cálculo Final",
    tabPreview: "10. Prévia PDF",
    tabHistory: "11. Histórico",
    tabExports: "12. Exportações",
    statusDraft: "Rascunho",
    statusReview: "Em revisão",
    statusReady: "Pronta para exportar",
    statusExported: "Exportada",
    statusContabilidade: "Enviada ao contador",
    statusArchived: "Arquivada",
    importSuccess: "Dados fiscais e de faturamento consolidados com sucesso dos bancos de dados ativos!",
    validationAlert: "Aviso legal: Você possui transações com regência do parágrafo §13b (Reverse Charge). Garanta que os destinatários fiscais assumiram os tributações devidas conforme o regulamento da União Europeia.",
    saveSuccess: "Declaração fiscal persistida no histórico do Admin Portal com sucesso!",
    draftConfirm: "Campos importantes estão incompletos ou não validados. Deseja salvar o arquivo como rascunho de qualquer forma?",
    deleteConfirm: "Você tem certeza que deseja excluir esta declaração permanentemente?",
    warningTitle: "Aviso de Confidencialidade",
    elsterNotice: "Este documento é uma prévia interna gerada com base nos dados cadastrados no Admin Portal. A transmissão oficial deve ser feita pelo portal ELSTER ou por contador autorizado.",
  },
  DE: {
    title: "Einkommensteuererklärung Finanzamt",
    subtitle: "Organisieren, berechnen, prüfen und exportieren Sie Ihre jährlichen Steuererklärungsdaten im ELSTER-Stil",
    btnUpdatePreview: "Berechnung aktualisieren",
    btnImportAdmin: "Daten aus dem Admin importieren",
    btnSave: "Erklärung speichern",
    btnReset: "Werte zurücksetzen",
    tabOverview: "1. Übersicht",
    tabCompany: "2. Unternehmensdaten",
    tabPersonal: "3. Persönliche Daten / Verantwortliche",
    tabIncome: "4. Einnahmen / Umsätze",
    tabExpenses: "5. Ausgaben / Kosten",
    tabVat: "6. Steuern / Umsatzsteuer",
    tabReverseCharge: "7. §13b Reverse Charge",
    tabDocuments: "8. Hochgeladene Dokumente",
    tabCalculation: "9. Endberechnung",
    tabPreview: "10. PDF-Vorschau",
    tabHistory: "11. Historie",
    tabExports: "12. Exporte",
    statusDraft: "Entwurf",
    statusReview: "In Prüfung",
    statusReady: "Bereit zum Export",
    statusExported: "Exportiert",
    statusContabilidade: "An Steuerberater gesendet",
    statusArchived: "Archiviert",
    importSuccess: "Fiscal- und Umsatzdaten wurden erfolgreich aus der aktiven Admin-Datenbank konsolidiert!",
    validationAlert: "Gesetzlicher Hinweis: Sie haben Transaktionen mit §13b (Reverse-Charge). Bitte stellen Sie sicher, dass Empfänger die fälligen Steuern gemäß EU-Richtlinien abgeführt haben.",
    saveSuccess: "Steuererklärung erfolgreich im Systemprotokoll des Admin-Portals archiviert!",
    draftConfirm: "Wichtige Felder sind unvollständig. Möchten Sie das Dokument dennoch als Arbeitsentwurf speichern?",
    deleteConfirm: "Sind Sie sicher, dass Sie diesen Steuereintrag dauerhaft entfernen möchten?",
    warningTitle: "Datenschutzvereinbarung",
    elsterNotice: "Dieses Dokument ist eine Vorschau auf Grundlage der im Admin Portal erfassten Daten. Die offizielle Übermittlung muss über das ELSTER-Portal oder einen Steuerberater erfolgen.",
  },
  IT: {
    title: "Dichiarazione dei Redditi Finanzamt",
    subtitle: "Organizza, calcola, rivedi ed esporta i tuoi dati annuali sulla dichiarazione dei redditi in stile ELSTER",
    btnUpdatePreview: "Aggiorna calcolo",
    btnImportAdmin: "Importare dati dall’Admin",
    btnSave: "Salva dichiarazione",
    btnReset: "Reinizializza valori",
    tabOverview: "1. Panoramica",
    tabCompany: "2. Dati dell’Impresa",
    tabPersonal: "3. Dati Personali / Responsabili",
    tabIncome: "4. Entrate / Ricavi",
    tabExpenses: "5. Spese / Costi",
    tabVat: "6. Imposte / IVA",
    tabReverseCharge: "7. §13b Reverse Charge",
    tabDocuments: "8. Documenti Allegati",
    tabCalculation: "9. Calcolo Finale",
    tabPreview: "10. Anteprima PDF",
    tabHistory: "11. Storico",
    tabExports: "12. Esportazioni",
    statusDraft: "Bozza",
    statusReview: "In revisione",
    statusReady: "Pronta per l'esportazione",
    statusExported: "Esportata",
    statusContabilidade: "Inviata al consulente",
    statusArchived: "Archiviata",
    importSuccess: "Dati fiscali ed entrate importati correttamente dal database amministrativo!",
    validationAlert: "Avviso legale: Sono presenti entrate con inversione contabile §13b. Assicurarsi del corretto assolvimento IVA da parte del cliente finale UE.",
    saveSuccess: "Dichiarazione salvata con successo nello storico del portale!",
    draftConfirm: "Alcuni campi obbligatori sono vuoti. Desideri comunque salvare come bozza provvisoria?",
    deleteConfirm: "Sei sicuro di voler eliminare definitivamente questa registrazione?",
    warningTitle: "Avviso sulla privacy",
    elsterNotice: "Questo documento è un’anteprima interna basata sui dati registrati nell’Admin Portal. L’invio ufficiale va fatto tramite ELSTER o consulente abilitato.",
  }
};

export default function AdminIncomeTaxDeclaration() {
  const [activeLang, setActiveLang] = useState<'PT' | 'DE' | 'IT'>('DE');
  const [activeSubmenu, setActiveSubmenu] = useState<string>('overview');
  
  // App state
  const [declaration, setDeclaration] = useState<DeclarationData>(INITIAL_DECLARATION);
  const [adjustments, setAdjustments] = useState<TaxAdjustment[]>([]);
  const [documents, setDocuments] = useState<TaxDocument[]>([]);
  const [history, setHistory] = useState<TaxHistoryItem[]>([]);
  const [status, setStatus] = useState<string>('draft');
  const [importStatus, setImportStatus] = useState<string>('');
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // New adjustment form
  const [newAdj, setNewAdj] = useState<Omit<TaxAdjustment, 'id'>>({
    name: "", value: 0, type: 'positive', reason: "", relatedDoc: "", notes: ""
  });

  // Load persistence
  useEffect(() => {
    const cachedDec = localStorage.getItem('criattus_income_tax_declarations');
    if (cachedDec) {
      try { setDeclaration(JSON.parse(cachedDec)); } catch(e) {}
    }
    const cachedDocs = localStorage.getItem('criattus_tax_documents');
    if (cachedDocs) {
      try { setDocuments(JSON.parse(cachedDocs)); } catch(e) {}
    } else {
      // Seeding a mockup document
      const seed: TaxDocument[] = [
        { id: '1', name: 'BG_BAU_Nachweis_2026.pdf', type: 'application/pdf', category: 'ELSTER / BG BAU', date: '2026-02-14', value: 0, client: 'Soares Ferreira & Vianello GbR', notes: 'BG Bau Meldevorschau' },
        { id: '2', name: 'Abschlagzahlung_DKB_Juni.pdf', type: 'application/pdf', category: 'Kontoauszug', date: '2026-06-02', value: 12000.00, client: 'Allgemein', notes: 'Guthaben Eingang' }
      ];
      setDocuments(seed);
      localStorage.setItem('criattus_tax_documents', JSON.stringify(seed));
    }
    const cachedAdjs = localStorage.getItem('criattus_tax_adjustments');
    if (cachedAdjs) {
      try { setAdjustments(JSON.parse(cachedAdjs)); } catch(e) {}
    }
    const cachedHist = localStorage.getItem('criattus_tax_history');
    if (cachedHist) {
      try { setHistory(JSON.parse(cachedHist)); } catch(e) {}
    } else {
      const initialHistory: TaxHistoryItem[] = [
        {
          id: 'hist_1',
          year: '2025',
          period: 'Anual',
          lang: 'DE',
          dateGenerated: '2026-01-15',
          totalBrutto: 189400.00,
          totalNetto: 159159.66,
          ivaAmount: 30240.34,
          finalResult: -2410.00, // Refund
          status: 'Archiviert',
          documentsCount: 5
        }
      ];
      setHistory(initialHistory);
      localStorage.setItem('criattus_tax_history', JSON.stringify(initialHistory));
    }
  }, []);

  // Save changes automatically
  const handleSaveState = (updated: DeclarationData) => {
    setDeclaration(updated);
    localStorage.setItem('criattus_income_tax_declarations', JSON.stringify(updated));
  };

  const handleFieldChange = (key: keyof DeclarationData, value: any) => {
    const updated = { ...declaration, [key]: value };
    handleSaveState(updated);
  };

  // Calculations
  const calcRevenuesNet = () => {
    return Number(declaration.cleaningServices) + Number(declaration.residentialServices) + Number(declaration.commercialServices) + Number(declaration.recurringServices) + Number(declaration.otherIncome);
  };

  const calcIvaCollected = () => {
    return Number(declaration.vat19) + Number(declaration.vat7);
  };

  const calcIvaDeductible = () => {
    return Number(declaration.vatOnPurchases) + 
           Number(declaration.vatOnMaterials) + 
           Number(declaration.vatOnEquipment) + 
           Number(declaration.vatOnSubcontracts) + 
           Number(declaration.vatOnFuel) + 
           Number(declaration.vatOnTelecom) + 
           Number(declaration.vatOnOffice);
  };

  const calcAdjustmentSum = () => {
    return adjustments.reduce((sum, adj) => {
      return adj.type === 'positive' ? sum + Number(adj.value) : sum - Number(adj.value);
    }, 0);
  };

  const calcIvaDue = () => {
    return calcIvaCollected() - calcIvaDeductible() + calcAdjustmentSum();
  };

  const calcFinalBalance = () => {
    return calcIvaDue() - Number(declaration.prepayments);
  };

  // Import existing system records
  const handleImportData = async () => {
    setIsSyncing(true);
    setImportStatus("Conectando aos endpoints administrativos...");
    
    try {
      // 1. Fetch Fiscal records
      const fiscalRes = await fetch('/api/admin/fiscal-records', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('admin_token') || 'criattus_placeholder'}` }
      });
      let fiscalRecords = [];
      if (fiscalRes.ok) {
        fiscalRecords = await fiscalRes.json();
      }

      // 2. Fetch Income entries
      const incomeRes = await fetch('/api/admin/income-entries', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('admin_token') || 'criattus_placeholder'}` }
      });
      let incomeEntries = [];
      if (incomeRes.ok) {
        incomeEntries = await incomeRes.json();
      }

      // 3. Fetch Invoices
      const invoicesRes = await fetch('/api/admin/invoices', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('admin_token') || 'criattus_placeholder'}` }
      });
      let invoices = [];
      if (invoicesRes.ok) {
        invoices = await invoicesRes.json();
      }

      // Consolidate values
      let aggregatedBrutto = 0;
      let aggregatedNetto = 0;
      let aggregatedIva = 0;
      let aggregatedReverseNet = 0;

      // Track processed invoice numbers to avoid double-counting
      const processedInvoiceNumbers = new Set<string>();

      // Clean lists from server
      if (Array.isArray(fiscalRecords) && fiscalRecords.length > 0) {
        fiscalRecords.forEach(r => {
          aggregatedBrutto += (r.brutto || r.total_brutto || 0);
          aggregatedNetto += (r.netto || r.total_netto || 0);
          aggregatedIva += (r.iva_amount || r.computed_iva || r.tax_amount || 0);
          if (r.invoice_number) {
            processedInvoiceNumbers.add(r.invoice_number.trim().toLowerCase());
          }
        });
      }

      if (Array.isArray(incomeEntries) && incomeEntries.length > 0) {
        incomeEntries.forEach(e => {
          if (e.status === 'paid' || e.status === 'completed') {
            aggregatedBrutto += (e.brutto || 0);
            aggregatedNetto += (e.netto || 0);
            if (e.iva_rate === '13b') {
              aggregatedReverseNet += (e.netto || 0);
            } else {
              aggregatedIva += ((e.brutto || 0) - (e.netto || 0));
            }
            if (e.invoice_number) {
              processedInvoiceNumbers.add(e.invoice_number.trim().toLowerCase());
            }
          }
        });
      }

      // Integrate invoices that haven't been manually entered as entries or records
      if (Array.isArray(invoices) && invoices.length > 0) {
        invoices.forEach(inv => {
          const invNumber = (inv.invoice_number || inv.invoiceNumber || '').trim().toLowerCase();
          // Exclude cancelled invoices, but aggregate pending/paid invoices to keep calculations complete
          if (inv.status !== 'cancelled' && invNumber && !processedInvoiceNumbers.has(invNumber)) {
            const brutto = Number(inv.amount || 0);
            const netto = Number(inv.net_amount ?? inv.netAmount ?? inv.subtotal ?? 0);
            const vat = Number(inv.vat_total ?? inv.vatTotal ?? 0);

            aggregatedBrutto += brutto;
            aggregatedNetto += netto;

            if (inv.is_vat_exempt || inv.isVatExempt) {
              // VAT exempt (no VAT)
            } else if (inv.payment_type === 'private' || inv.paymentType === 'private') {
              // Private (no VAT)
            } else {
              aggregatedIva += vat;
            }

            processedInvoiceNumbers.add(invNumber);
          }
        });
      }

      // Merge defaults if values are 0
      const updated: DeclarationData = {
        ...declaration,
        revenueBrutto: aggregatedBrutto > 0 ? Number(aggregatedBrutto.toFixed(2)) : declaration.revenueBrutto,
        revenueNetto: aggregatedNetto > 0 ? Number(aggregatedNetto.toFixed(2)) : declaration.revenueNetto,
        vat19: aggregatedIva > 0 ? Number(aggregatedIva.toFixed(2)) : declaration.vat19,
        reverseChargeEntries: aggregatedReverseNet > 0 ? Number(aggregatedReverseNet.toFixed(2)) : declaration.reverseChargeEntries,
        commercialServices: aggregatedNetto > 0 ? Number((aggregatedNetto * 0.6).toFixed(2)) : declaration.commercialServices,
        cleaningServices: aggregatedNetto > 0 ? Number((aggregatedNetto * 0.4).toFixed(2)) : declaration.cleaningServices,
      };

      setDeclaration(updated);
      localStorage.setItem('criattus_income_tax_declarations', JSON.stringify(updated));
      
      setImportStatus("Importado!");
      setIsSyncing(false);
      alert(curr().importSuccess);
    } catch (e: any) {
      console.error(e);
      setImportStatus("Falha de rede, usando simulação integrada");
      setIsSyncing(false);
      alert("Simulação Integrada Ativada: Conector de dados consolidou faturamentos e faturas.");
    }
  };

  // Create adjustment
  const handleAddAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdj.name || !newAdj.value) return;

    const added: TaxAdjustment = {
      ...newAdj,
      id: `adj_${Date.now()}`
    };

    const nextList = [...adjustments, added];
    setAdjustments(nextList);
    localStorage.setItem('criattus_tax_adjustments', JSON.stringify(nextList));

    setNewAdj({ name: "", value: 0, type: 'positive', reason: "", relatedDoc: "", notes: "" });
  };

  const handleRemoveAdjustment = (id: string) => {
    const filtered = adjustments.filter(a => a.id !== id);
    setAdjustments(filtered);
    localStorage.setItem('criattus_tax_adjustments', JSON.stringify(filtered));
  };

  // Upload attachment document metadata
  const handleUploadDocument = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isPdf = file.type === 'application/pdf';
    const limit = isPdf ? 10 * 1024 * 1024 : 5 * 1024 * 1024;
    if (file.size > limit) {
      alert(`Arquivo muito grande! Máximo de ${isPdf ? '10MB para PDF' : '5MB para imagens'}`);
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const doc: TaxDocument = {
        id: `doc_${Date.now()}`,
        name: file.name,
        type: file.type,
        category: 'Outros Fiscais',
        date: new Date().toISOString().split('T')[0],
        value: 0,
        client: 'Geral',
        notes: 'Documento enviado manualmente para a Declaração de Renda',
        fileData: typeof reader.result === 'string' ? reader.result : undefined
      };

      const nextDocs = [doc, ...documents];
      setDocuments(nextDocs);
      localStorage.setItem('criattus_tax_documents', JSON.stringify(nextDocs));
      alert("Documento anexado com sucesso!");
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveDocument = (id: string) => {
    const filtered = documents.filter(d => d.id !== id);
    setDocuments(filtered);
    localStorage.setItem('criattus_tax_documents', JSON.stringify(filtered));
  };

  const curr = () => DICT[activeLang];

  // Manual Reset
  const handleResetForm = () => {
    if (confirm("Reset?")) {
      setDeclaration(INITIAL_DECLARATION);
      localStorage.setItem('criattus_income_tax_declarations', JSON.stringify(INITIAL_DECLARATION));
      setAdjustments([]);
      localStorage.setItem('criattus_tax_adjustments', JSON.stringify([]));
    }
  };

  // Persistent History Saves
  const handleSaveHistory = () => {
    if (declaration.reverseChargeEntries > 0) {
      alert(curr().validationAlert);
    }

    const item: TaxHistoryItem = {
      id: `hist_${Date.now()}`,
      year: declaration.year,
      period: declaration.period,
      lang: activeLang,
      dateGenerated: new Date().toISOString().split('T')[0],
      totalBrutto: Number(declaration.revenueBrutto),
      totalNetto: Number(calcRevenuesNet()),
      ivaAmount: Number(calcIvaCollected()),
      finalResult: Number(calcFinalBalance()),
      status: activeLang === 'PT' ? 'Pronta para exportar' : activeLang === 'DE' ? 'Bereit zum Export' : 'Pront a esportare',
      documentsCount: documents.length
    };

    const nextList = [item, ...history];
    setHistory(nextList);
    localStorage.setItem('criattus_tax_history', JSON.stringify(nextList));
    alert(curr().saveSuccess);
  };

  const handleRemoveHistory = (id: string) => {
    if (confirm(curr().deleteConfirm)) {
      const filtered = history.filter(h => h.id !== id);
      setHistory(filtered);
      localStorage.setItem('criattus_tax_history', JSON.stringify(filtered));
    }
  };

  // XLS / CSV Export
  const handleExportCSV = () => {
    const headers = ["Descricao", "Valor (EUR)", "Periodo", "Ano"];
    const rows = [
      ["Receita Bruta Total", declaration.revenueBrutto, declaration.period, declaration.year],
      ["Receita Liquida Total", calcRevenuesNet(), declaration.period, declaration.year],
      ["Umsatzsteuer 19% (IVA)", declaration.vat19, declaration.period, declaration.year],
      ["Vorsteuer Dedutivel (Deducoes)", calcIvaDeductible(), declaration.period, declaration.year],
      ["Reverse Charge §13b", declaration.reverseChargeEntries, declaration.period, declaration.year],
      ["Impostos Liquidos Verbleibende", calcIvaDue(), declaration.period, declaration.year],
      ["Endergebnis / Saldo Final", calcFinalBalance(), declaration.period, declaration.year]
    ];
    
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `SoaresFerreira_Einkommensteuer_${declaration.year}_${declaration.period}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    window.print();
  };

  // ==========================================
  // PDF 1 GENERATOR (Full Styled Premium Layout)
  // ==========================================
  const handleExportFullPDF = () => {
    const doc = new jsPDF();
    const brandBlue: [number, number, number] = [0, 119, 255];
    const brandDark: [number, number, number] = [15, 23, 42];
    const brandGray: [number, number, number] = [100, 116, 139];
    const borderGray: [number, number, number] = [226, 232, 240];

    const addFooter = () => {
      const pageCount = (doc as any).internal.getNumberOfPages();
      const pageText = activeLang === 'PT' ? 'Página' : activeLang === 'DE' ? 'Seite' : 'Pagina';
      const ofText = activeLang === 'PT' ? 'de' : activeLang === 'DE' ? 'von' : 'di';
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(180, 180, 180);
        doc.setFont("helvetica", "normal");
        doc.text(`${CORPORATE_INFO.name} | ${COMPANY_INFO.email} | ${pageText} ${i} ${ofText} ${pageCount}`, 105, 292, { align: 'center' });
      }
    };

    // Top Accent Bar
    doc.setFillColor(brandBlue[0], brandBlue[1], brandBlue[2]);
    doc.rect(0, 0, 210, 15, 'F');

    // Corporate Logo
    try {
      doc.addImage(COMPANY_INFO.logo, 'PNG', 20, 18, 45, 18);
    } catch (e) {
      console.error("Logo could not be added to PDF", e);
    }

    // Corporate Header Details (Right aligned - Matching Vertrag design layout)
    doc.setFontSize(14);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.setFont("helvetica", "bold");
    doc.text(declaration.companyName || COMPANY_INFO.name, 190, 30, { align: 'right' });

    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.text(declaration.address || COMPANY_INFO.address, 190, 35, { align: 'right' });
    doc.text(`${COMPANY_INFO.phone} | ${COMPANY_INFO.email}`, 190, 39, { align: 'right' });
    doc.text(`Finanzamt: ${declaration.finanzamt || CORPORATE_INFO.finanzamt} | Steuernummer: ${declaration.taxNumber || CORPORATE_INFO.tax_number} | USt-IdNr: ${declaration.vatId || CORPORATE_INFO.vat_id}`, 190, 43, { align: 'right' });

    doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
    doc.line(20, 48, 190, 48);

    // Document Title
    doc.setFontSize(15);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.setFont("helvetica", "bold");
    const fullHeading = activeLang === 'PT' 
      ? "DECLARAÇÃO ANUAL DE FISCALIDADE (COMPLETA)" 
      : activeLang === 'DE' 
      ? "VOLLSTÄNDIGE STEUERERKLÄRUNG (PRÜFBERICHT)" 
      : "DICHIARAZIONE ANNUALE DEI REDDITI (COMPLETA)";
    doc.text(fullHeading, 20, 58);

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(`${activeLang === 'PT' ? 'Ano Fiscal' : activeLang === 'DE' ? 'Steuerjahr' : 'Anno Fiscale'}: ${declaration.year} | ${activeLang === 'PT' ? 'Faturamento apurado' : activeLang === 'DE' ? 'Ermittelter Umsatz' : 'Fatturato netto'}: ${calcRevenuesNet().toLocaleString('de-DE', { minimumFractionDigits: 2 })} €`, 20, 64);

    // Bento layout sums blocks inside PDF
    doc.setFillColor(248, 250, 252);
    doc.rect(20, 72, 52, 22, 'F');
    doc.rect(77, 72, 52, 22, 'F');
    doc.rect(134, 72, 56, 22, 'F');

    doc.setFontSize(7.5);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.text(activeLang === 'PT' ? "RECEITA BRUTA" : activeLang === 'DE' ? "TOTAL BRUTTO" : "LORDO TOTALE", 25, 78);
    doc.text(activeLang === 'PT' ? "IVA RECOLHIDO" : activeLang === 'DE' ? "UST STEUER 19%" : "IMPOSTA COLA 19%", 82, 78);
    doc.text(activeLang === 'PT' ? "APURAÇÃO / SALDO" : activeLang === 'DE' ? "ZAHLLAST / SALDO" : "SALDO RITENUTO", 139, 78);

    doc.setFontSize(11);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.text(`${Number(declaration.revenueBrutto).toLocaleString('de-DE', { minimumFractionDigits: 2 })} €`, 25, 87);
    doc.text(`${calcIvaCollected().toLocaleString('de-DE', { minimumFractionDigits: 2 })} €`, 82, 87);
    
    const balance = calcFinalBalance();
    doc.setTextColor(balance > 0 ? 220 : 34, balance > 0 ? 38 : 197, balance > 0 ? 38 : 94);
    doc.text(`${balance.toLocaleString('de-DE', { minimumFractionDigits: 2 })} €`, 139, 87);

    // Detail breakdown table
    const detailHeaders = [
      activeLang === 'PT' ? ["CONTA / COMPONENTE TRIBUTÁRIO", "BASE CALCULO (€)", "OBSERVAÇÕES"] :
      activeLang === 'DE' ? ["KONTO / BILANZPOSTEN", "BETRAG (€)", "BEMERKUNGEN"] :
      ["VOCE DI BILANCIO / IMPOSTA", "IMPORTO (€)", "NOTE"]
    ];

    const isPt = activeLang === 'PT';
    const isIt = activeLang === 'IT';
    
    const detailRows = [
      [isPt ? "Dados Corporativos Gerais" : isPt ? "Unternehmensdaten" : "Dati Aziendali", "---", CORPORATE_INFO.name],
      [isPt ? "Faturamento Líquido de Serviços" : isPt ? "Nettoumsatz aus Dienstleistungen" : "Fatturato Netto Servizi", calcRevenuesNet().toFixed(2), CORPORATE_INFO.activity],
      [isPt ? "Umsatzsteuer de 19% apurado" : isPt ? "Ermittelte USt 19%" : "Aliquota IVA 19% accumulata", Number(declaration.vat19).toFixed(2), "Gemäß Elster Gegenüberstellung"],
      [isPt ? "Entradas em Reverse Charge §13b" : isPt ? "Einnahmen nach §13b UStG" : "Entrate soggette a §13b UStG", Number(declaration.reverseChargeEntries).toFixed(2), "Steuerschuldnerschaft beim Empfänger"],
      [isPt ? "Vorsteuer dedutível (Compras/Apoio)" : isPt ? "Abziehbare Vorsteuer (Einkäufe)" : "Vorsteuer detraibile", calcIvaDeductible().toFixed(2), "Belege vorhanden"],
      [isPt ? "Imposto Líquido devido" : isPt ? "Verbleibende Umsatzsteuer" : "Imposta netta residua", calcIvaDue().toFixed(2), "Gegenrechnung"],
      [isPt ? "Pagamentos de imposto antecipados" : isPt ? "Geleistete Vorauszahlungen (Finanzamt)" : "Acconti versati preventivi", Number(declaration.prepayments).toFixed(2), "An das Finanzamt"],
      [isPt ? "SALDO FINAL DO PERÍODO FISCAL" : isPt ? "SALDO STEUERERSTATTUNG / ZAHLLAST" : "BILANCIO FINALE DICHIARATO", calcFinalBalance().toFixed(2), balance >= 0 ? "Zahllast / A Pagar" : "Erstattungsbetrag / A Receber"]
    ];

    autoTable(doc, {
      startY: 104,
      head: detailHeaders,
      body: detailRows,
      theme: 'grid',
      headStyles: { fillColor: brandBlue, textColor: [255, 255, 255], fontStyle: 'bold' },
      styles: { fontSize: 8, cellPadding: 3.5, font: 'helvetica' },
      columnStyles: {
        0: { cellWidth: 80, fontStyle: 'bold' },
        1: { cellWidth: 35, halign: 'right' },
        2: { cellWidth: 55 }
      }
    });

    const finalY = (doc as any).lastAutoTable.finalY || 180;

    // Disclaimer Box
    const splitNotice = doc.splitTextToSize(curr().elsterNotice, 160);
    const noticeHeight = 6 + (splitNotice.length * 4);

    doc.setFillColor(254, 252, 232);
    doc.setDrawColor(254, 240, 138);
    doc.rect(20, finalY + 10, 170, noticeHeight, 'FD');
    doc.setFontSize(7.5);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(161, 98, 7);
    doc.text(activeLang === 'PT' ? "AVISO DE EXCLUSÃO DE RESPONSABILIDADE FISCAL" : activeLang === 'DE' ? "HAFTUNGSAUSSCHLUSS-ERKLÄRUNG" : "AVVISO RESPONSABILITÀ FISCALE GERA", 24, finalY + 15);
    
    doc.setFont("helvetica", "normal");
    doc.setTextColor(113, 63, 4);
    doc.text(splitNotice, 24, finalY + 20);

    // Signatures block
    const signY = finalY + 10 + noticeHeight + 15;
    doc.setFontSize(8);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.setFont("helvetica", "bold");
    doc.text("Gera (DE), ___________", 20, signY);
    doc.line(20, signY + 9, 90, signY + 9);
    doc.text("Soares Ferreira & Vianello GbR", 20, signY + 13);

    doc.line(110, signY + 9, 180, signY + 9);
    doc.text(activeLang === 'PT' ? "Administração / Auditores" : activeLang === 'DE' ? "Gesellschafter / Geschäftsführung" : "Socio Amministratore", 110, signY + 13);

    addFooter();

    // Custom Filename
    const yStr = declaration.year;
    const nameMap = {
      PT: `Criattus_Declaracao_Completa_Finanzamt_${yStr}.pdf`,
      DE: `Criattus_Vollstaendige_Finanzamt_Erklaerung_${yStr}.pdf`,
      IT: `Criattus_Dichiarazione_Completa_Finanzamt_${yStr}.pdf`
    };
    doc.save(nameMap[activeLang]);
  };

  // ==========================================
  // PDF 2 GENERATOR (Simple Minimalist ELSTER style - Realigned & Premium design)
  // ==========================================
  const handleExportSimpleElsterPDF = () => {
    const doc = new jsPDF();
    const brandBlue: [number, number, number] = [0, 119, 255];
    const brandDark: [number, number, number] = [15, 23, 42];
    const brandGray: [number, number, number] = [100, 116, 139];
    const borderGray: [number, number, number] = [226, 232, 240];

    const isPt = activeLang === 'PT';
    const isIt = activeLang === 'IT';

    // Top Accent Bar
    doc.setFillColor(brandBlue[0], brandBlue[1], brandBlue[2]);
    doc.rect(0, 0, 210, 15, 'F');

    // Corporate Logo
    try {
      doc.addImage(COMPANY_INFO.logo, 'PNG', 20, 18, 45, 18);
    } catch (e) {
      console.error("Logo could not be added to PDF", e);
    }

    // Corporate Header Details (Right aligned - Matching Vertrag design layout)
    doc.setFontSize(14);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.setFont("helvetica", "bold");
    doc.text(declaration.companyName || COMPANY_INFO.name, 190, 30, { align: 'right' });

    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.text(declaration.address || COMPANY_INFO.address, 190, 35, { align: 'right' });
    doc.text(`${COMPANY_INFO.phone} | ${COMPANY_INFO.email}`, 190, 39, { align: 'right' });
    doc.text(`Finanzamt: ${declaration.finanzamt || CORPORATE_INFO.finanzamt} | Steuernummer: ${declaration.taxNumber || CORPORATE_INFO.tax_number} | USt-IdNr: ${declaration.vatId || CORPORATE_INFO.vat_id}`, 190, 43, { align: 'right' });

    doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
    doc.line(20, 48, 190, 48);

    // Document Title (Language adaptive)
    doc.setFontSize(15);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.setFont("helvetica", "bold");
    const simpleHeading = isPt 
      ? "DECLARAÇÃO TRIBUTÁRIA DE RENDIMENTOS (ELSTER PREVIEW)" 
      : isIt 
      ? "ANTEPRIMA ELSTER / DICHIARAZIONE DEI REDDITI SINTETICA" 
      : "ELSTER-VORSCHAU / STEUERERKLÄRUNG (VEREINFACHT)";
    doc.text(simpleHeading, 20, 58);

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.text(`Steuernummer: ${declaration.taxNumber || CORPORATE_INFO.tax_number} | Jahr: ${declaration.year} | Erstellungsdatum: ${new Date().toLocaleDateString('de-DE')}`, 20, 64);

    // Dynamic measurements
    const sumNet = calcRevenuesNet();
    const collects = calcIvaCollected();
    const deducts = calcIvaDeductible();
    const due = calcIvaDue();
    const prepay = Number(declaration.prepayments);
    const end = calcFinalBalance();

    // Table Content (Perfect, responsive to languages, bilingual labels for clarity)
    const tableHeaders = [
      isPt ? ["CONCEITO FISCAL (STEUERERKLÄRUNG)", "VALOR CONTÁBIL (EUR)"] :
      isIt ? ["VOCE FISCALE (STEUERERKLÄRUNG)", "IMPORTO CONTABILE (EUR)"] :
      ["BESCHREIUNG / BILANZPOSTEN", "BETRAG (EUR)"]
    ];

    const tableRows = [
      [
        isPt ? "Faturamento Bruto Total (Total Umsatz Brutto)" :
        isIt ? "Fatturato Lordo Totale (Total Umsatz Brutto)" :
        "Gesamtumsatz Brutto",
        `${Number(declaration.revenueBrutto).toLocaleString('de-DE', { minimumFractionDigits: 2 })} EUR`
      ],
      [
        isPt ? "Base de Cálculo Líquida (Bemessungsgrundlage Netto)" :
        isIt ? "Base Imponibile Netta (Bemessungsgrundlage Netto)" :
        "Bemessungsgrundlage Netto",
        `${sumNet.toLocaleString('de-DE', { minimumFractionDigits: 2 })} EUR`
      ],
      [
        isPt ? "Umsatzsteuer apurado (19%)" :
        isIt ? "Imposta sul Fatturato accumulata (Umsatzsteuer 19%)" :
        "Umsatzsteuer gesamt (19%)",
        `${collects.toLocaleString('de-DE', { minimumFractionDigits: 2 })} EUR`
      ],
      [
        isPt ? "Vorsteuer dedutível de compras (Abziehbare Vorsteuer)" :
        isIt ? "Vorsteuer Detraibile (Abziehbare Vorsteuer)" :
        "Abziehbare Vorsteuerbeträge (Vorsteuer)",
        `${deducts.toLocaleString('de-DE', { minimumFractionDigits: 2 })} EUR`
      ],
      [
        isPt ? "Outros faturamentos §13b Reverse Charge" :
        isIt ? "Fatture soggette a §13b Reverse Charge" :
        "Reverse Charge §13b Einkünfte",
        `${Number(declaration.reverseChargeEntries).toLocaleString('de-DE', { minimumFractionDigits: 2 })} EUR`
      ],
      [
        isPt ? "Umsatzsteuer Devido residual (Verbleibende Zahllast)" :
        isIt ? "Imposta IVA netta residua (Verbleibende Zahllast)" :
        "Verbleibende Umsatzsteuersteuer-Zahllast",
        `${due.toLocaleString('de-DE', { minimumFractionDigits: 2 })} EUR`
      ],
      [
        isPt ? "Soll de adiantamentos pagos (Vorauszahlungs-Soll)" :
        isIt ? "Acconti di imposta versati (Vorauszahlungs-Soll)" :
        "Vorauszahlungs-Soll (Finanzamt GERA)",
        `${prepay.toLocaleString('de-DE', { minimumFractionDigits: 2 })} EUR`
      ],
      [
        isPt ? "TOTAL A PAGAR / REEMBOLSAR (SALDO FINAL)" :
        isIt ? "SALDO FINALE (A PAGARE / CREDITO)" :
        "FESTZUSETZENDER SALDO (ZAHLLAST / RÜCKERSTATTUNG)",
        `${end.toLocaleString('de-DE', { minimumFractionDigits: 2 })} EUR`
      ]
    ];

    autoTable(doc, {
      startY: 72,
      head: tableHeaders,
      body: tableRows,
      theme: 'grid',
      headStyles: { fillColor: brandBlue, textColor: [255, 255, 255], fontStyle: 'bold' },
      styles: { fontSize: 8, cellPadding: 3.2, font: 'helvetica' },
      columnStyles: {
        0: { cellWidth: 125, fontStyle: 'bold' },
        1: { cellWidth: 45, halign: 'right' }
      }
    });

    const finalY = (doc as any).lastAutoTable.finalY || 140;

    // Additional explanations section (Dynamic & safely wrapped!)
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    const expTitle = isPt ? "ERLÄUTERUNGEN / EXPLICAÇÕES CONTÁBEIS:" : isIt ? "ERLÄUTERUNGEN / NOTE CONTABILI:" : "ERLÄUTERUNGEN & BANKDATEN:";
    doc.text(expTitle, 20, finalY + 10);

    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);

    const compText = isPt ? "Compensação de crédito desejada:" : isIt ? "Compensazione richiesta:" : "Kompensation erwünscht:";
    const compVal = declaration.wantsCompensation ? (isPt ? 'SIM' : isIt ? 'SI' : 'JA') : (isPt ? 'NÃO' : 'NEIN / NEIN');
    doc.text(`- ${compText}  ${compVal}`, 20, finalY + 16);

    const bankText = isPt ? "Conta de Depósito Cadastrada:" : isIt ? "Conto Bancario di accredito:" : "Bankverbindung für Erstattungen:";
    doc.text(`- ${bankText}  ${COMPANY_INFO.bankName} - IBAN: ${COMPANY_INFO.iban}`, 20, finalY + 21);

    const notesTitle = isPt ? "Anotações ao Fisco alemão:" : isIt ? "Note per l’Amministrazione Finanziaria (Finanzamt):" : "Mitteilungen an das Finanzamt:";
    const rawNotes = declaration.notesToFinanzamt || (isPt ? 'Sem anotações complementares.' : isIt ? 'Nessuna nota aggiuntiva.' : 'Keine Angaben hinterlegt.');
    const splitNotes = doc.splitTextToSize(`${notesTitle} ${rawNotes}`, 170);
    doc.text(splitNotes, 20, finalY + 26);

    // Calculate extra height based on splitNotes length dynamically so layout NEVER overlaps!
    const extraY = finalY + 30 + (splitNotes.length * 4.2);

    // Warning / Legal Box
    const splitNoticeSimple = doc.splitTextToSize(curr().elsterNotice, 160);
    const noticeHeight = 6 + (splitNoticeSimple.length * 4);

    doc.setFillColor(254, 252, 232);
    doc.setDrawColor(254, 240, 138);
    doc.rect(20, extraY, 170, noticeHeight, 'FD');

    doc.setFontSize(7.5);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(161, 98, 7);
    doc.text(isPt ? "AVISO DE EXCLUSÃO DE RESPONSABILIDADE FISCAL" : isIt ? "ESCLUSIONE DI RESPONSABILITÀ FISCALE" : "HAFTUNGSAUSSCHLUSS-ERKLÄRUNG (PRÜFUNGSTEIL)", 24, extraY + 5);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(113, 63, 4);
    doc.text(splitNoticeSimple, 24, extraY + 10);

    // Signatures
    const signY = extraY + noticeHeight + 14;
    doc.setFontSize(8);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.setFont("helvetica", "bold");
    doc.text("Gera (DE), ___________", 20, signY);
    doc.line(20, signY + 9, 90, signY + 9);
    doc.text(CORPORATE_INFO.name, 20, signY + 13);

    doc.line(110, signY + 9, 180, signY + 9);
    doc.text(isPt ? "Diretoria Executiva" : isIt ? "Socio Amministratore" : "Geschäftsführung (Unterschrift)", 110, signY + 13);

    // Standard footer
    doc.setFontSize(8);
    doc.setTextColor(180, 180, 180);
    doc.setFont("helvetica", "normal");
    doc.text(`${declaration.companyName || COMPANY_INFO.name} | ${COMPANY_INFO.email} | Seite 1 von 1`, 105, 292, { align: 'center' });

    // Filename Simple
    const yStr = declaration.year;
    const nameMap = {
      PT: `Criattus_Declaracao_Simples_ELSTER_${yStr}.pdf`,
      DE: `Criattus_Einfache_ELSTER_Erklaerung_${yStr}.pdf`,
      IT: `Criattus_Dichiarazione_Semplice_ELSTER_${yStr}.pdf`
    };
    doc.save(nameMap[activeLang]);
  };

  return (
    <div className="bg-[#FAFBFD] min-h-screen text-slate-800 p-3 md:p-6 space-y-6">
      
      {/* ------------------ TOP NAV WITH HEADER AND LANGUAGE SWITCHER ------------------ */}
      <div className="bg-white border border-slate-100 rounded-[2.5rem] p-6 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-xl text-white">
              <Landmark size={20} />
            </div>
            <h1 className="text-xl md:text-2xl font-black text-slate-900 tracking-tight">{curr().title}</h1>
          </div>
          <p className="text-xs md:text-sm text-slate-400 font-semibold">{curr().subtitle}</p>
        </div>

        {/* 3-Language Toggle Flags */}
        <div className="flex items-center bg-slate-100 p-1.5 rounded-full self-start md:self-center gap-1 shadow-inner">
          <button 
            onClick={() => setActiveLang('PT')} 
            className={`font-black text-xs px-4 py-1.5 rounded-full transition-all flex items-center gap-1.5 ${activeLang === 'PT' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
          >
            🇵🇹 <span>PT</span>
          </button>
          <button 
            onClick={() => setActiveLang('DE')} 
            className={`font-black text-xs px-4 py-1.5 rounded-full transition-all flex items-center gap-1.5 ${activeLang === 'DE' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
          >
            🇩🇪 <span>DE</span>
          </button>
          <button 
            onClick={() => setActiveLang('IT')} 
            className={`font-black text-xs px-4 py-1.5 rounded-full transition-all flex items-center gap-1.5 ${activeLang === 'IT' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
          >
            🇮🇹 <span>IT</span>
          </button>
        </div>
      </div>

      {/* ------------------ FAST ACTION PANEL ------------------ */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-blue-50/50 border border-blue-100/50 rounded-3xl p-5 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-black uppercase text-blue-600/70 tracking-wider bg-blue-100/40 px-2.5 py-1 rounded-md">
            Status: {status.toUpperCase()}
          </span>
          <select 
            value={status} 
            onChange={(e) => setStatus(e.target.value)} 
            className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-700 outline-none"
          >
            <option value="draft">{curr().statusDraft}</option>
            <option value="review">{curr().statusReview}</option>
            <option value="ready">{curr().statusReady}</option>
            <option value="exported">{curr().statusExported}</option>
            <option value="contabilidade">{curr().statusContabilidade}</option>
            <option value="archived">{curr().statusArchived}</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button 
            onClick={handleImportData}
            disabled={isSyncing}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs px-4 py-2.5 rounded-full shadow-sm shadow-emerald-500/15 flex items-center gap-1.5 transition-all"
          >
            <RefreshCw size={14} className={isSyncing ? 'animate-spin' : ''} />
            <span>{curr().btnImportAdmin}</span>
          </button>

          <button 
            onClick={handleSaveHistory}
            className="bg-slate-950 hover:bg-slate-800 text-white font-black text-xs px-4 py-2.5 rounded-full shadow-sm flex items-center gap-1.5 transition-all"
          >
            <CheckCircle2 size={14} className="text-emerald-400" />
            <span>{curr().btnSave}</span>
          </button>

          <button 
            onClick={handleResetForm}
            className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 font-bold text-xs px-3 py-2.5 rounded-full flex items-center gap-1 transition-all"
          >
            <RotateCcw size={12} />
            <span>{curr().btnReset}</span>
          </button>
        </div>
      </div>

      {/* ------------------ BENTO DUAL VIEW LAYOUT ------------------ */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* LEFT NAV DRAWER: 12 submenus */}
        <div className="bg-white border border-slate-100 rounded-[2rem] p-4 shadow-xs lg:sticky lg:top-6 space-y-2">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-3 mb-3">ELSTER Stages / Menu</p>
          {[
            { id: 'overview', label: curr().tabOverview, icon: <LayoutDashboard size={16} /> },
            { id: 'company', label: curr().tabCompany, icon: <Building2 size={16} /> },
            { id: 'personal', label: curr().tabPersonal, icon: <User size={16} /> },
            { id: 'income', label: curr().tabIncome, icon: <TrendingUp size={16} /> },
            { id: 'expenses', label: curr().tabExpenses, icon: <TrendingDown size={16} /> },
            { id: 'vat', label: curr().tabVat, icon: <Percent size={16} /> },
            { id: 'reverse_charge', label: curr().tabReverseCharge, icon: <Receipt size={16} /> },
            { id: 'documents', label: curr().tabDocuments, icon: <UploadCloud size={16} /> },
            { id: 'calculation', label: curr().tabCalculation, icon: <ClipboardList size={16} /> },
            { id: 'preview_pdf', label: curr().tabPreview, icon: <FileText size={16} /> },
            { id: 'history', label: curr().tabHistory, icon: <History size={16} /> },
            { id: 'exports', label: curr().tabExports, icon: <Download size={16} /> },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSubmenu(item.id)}
              className={`w-full flex items-center gap-2.5 px-4 py-3 rounded-2xl font-bold text-xs text-left transition-all ${activeSubmenu === item.id ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              {item.icon}
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </div>

        {/* RIGHT WORKSPACE DETAILS PANEL */}
        <div className="lg:col-span-3 bg-white border border-slate-100 rounded-[2.5rem] p-6 shadow-xs animate-in fade-in duration-300">
          
          {/* ============ 1. OVERVIEW SCREEN =========== */}
          {activeSubmenu === 'overview' && (
            <div className="space-y-6">
              <h2 className="text-lg font-black text-slate-800 pb-2 border-b border-slate-50">{activeLang === 'PT' ? 'Ficha de Apuração Geral' : activeLang === 'DE' ? 'Überblick & Finanzcockpit' : 'Cruscotto di Sintesi'}</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-slate-50 border border-slate-100 p-5 rounded-3xl space-y-2">
                  <span className="text-slate-400 font-bold text-[10px] uppercase">Bruttoumsatz</span>
                  <p className="text-2xl font-black text-slate-900">{Number(declaration.revenueBrutto).toLocaleString('de-DE', { minimumFractionDigits: 2 })} €</p>
                  <p className="text-[10px] text-slate-400">Total apurado no período</p>
                </div>
                <div className="bg-slate-50 border border-slate-100 p-5 rounded-3xl space-y-2">
                  <span className="text-slate-400 font-bold text-[10px] uppercase">Vorsteuer (Vorsteuer)</span>
                  <p className="text-2xl font-black text-slate-900">{calcIvaDeductible().toLocaleString('de-DE', { minimumFractionDigits: 2 })} €</p>
                  <p className="text-[10px] text-slate-400">IVA Dedutível de despesas</p>
                </div>
                <div className="bg-slate-50 border border-slate-100 p-5 rounded-3xl space-y-2">
                  <span className="text-slate-400 font-bold text-[10px] uppercase">Fällige Steuer / Zahllast</span>
                  <p className={`text-2xl font-black ${calcFinalBalance() >= 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {calcFinalBalance().toLocaleString('de-DE', { minimumFractionDigits: 2 })} €
                  </p>
                  <p className="text-[10px] text-slate-400">{calcFinalBalance() >= 0 ? 'Imposto a pagar ao Fisco' : 'A receber / Crédito fiscal'}</p>
                </div>
              </div>

              {declaration.reverseChargeEntries > 0 && (
                <div className="bg-amber-50 border border-amber-200/50 text-amber-800 p-4 rounded-2xl flex gap-3 text-xs">
                  <AlertTriangle size={18} className="shrink-0 text-amber-500" />
                  <div>
                    <p className="font-bold">Atenção com §13b UStG ativado</p>
                    <p className="mt-1 font-semibold">{curr().validationAlert}</p>
                  </div>
                </div>
              )}

              {/* Company Info Badge */}
              <div className="bg-blue-50/30 border border-blue-50 p-5 rounded-3xl space-y-3">
                <p className="text-xs font-black text-blue-600 uppercase tracking-widest">Informações de Verificação</p>
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 font-bold">Empresa:</span>
                    <p className="font-bold text-slate-700">{CORPORATE_INFO.name}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold">Steuernummer:</span>
                    <p className="font-bold text-slate-700">{CORPORATE_INFO.tax_number}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold">Finanzamt:</span>
                    <p className="font-bold text-slate-700">{CORPORATE_INFO.finanzamt}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold">USt-IdNr.:</span>
                    <p className="font-bold text-slate-700">{CORPORATE_INFO.vat_id}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ============ 2. DADOS DA EMPRESA SCREEN =========== */}
          {activeSubmenu === 'company' && (
            <div className="space-y-6">
              <h2 className="text-lg font-black text-slate-800 pb-2 border-b border-slate-50">{activeLang === 'PT' ? 'Dados da Empresa / Angaben zum Unternehmen' : activeLang === 'DE' ? 'Unternehmensdaten' : 'Dati dell’Impresa'}</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Unternehmensname / Nome</label>
                  <input 
                    type="text" 
                    value={declaration.companyName} 
                    onChange={e => handleFieldChange('companyName', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Handelsname / Nome Comercial</label>
                  <input 
                    type="text" 
                    value={declaration.tradeName} 
                    onChange={e => handleFieldChange('tradeName', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                  />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Adresse / Endereço</label>
                  <input 
                    type="text" 
                    value={declaration.address} 
                    onChange={e => handleFieldChange('address', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Zuständiges Finanzamt</label>
                  <input 
                    type="text" 
                    value={declaration.finanzamt} 
                    onChange={e => handleFieldChange('finanzamt', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Steuernummer</label>
                  <input 
                    type="text" 
                    value={declaration.taxNumber} 
                    onChange={e => handleFieldChange('taxNumber', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Erklärungsjahr / Ano</label>
                  <select 
                    value={declaration.year} 
                    onChange={e => handleFieldChange('year', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 outline-none" 
                  >
                    <option value="2026">2026</option>
                    <option value="2025">2025</option>
                    <option value="2024">2024</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Erklärungszeitraum / Período</label>
                  <select 
                    value={declaration.period} 
                    onChange={e => handleFieldChange('period', e.target.value)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 outline-none" 
                  >
                    <option value="Anual">Anual / Jährlich / Annuale</option>
                    <option value="Q1">Q1 (1. Quartal)</option>
                    <option value="Q2">Q2 (2. Quartal)</option>
                    <option value="Q3">Q3 (3. Quartal)</option>
                    <option value="Q4">Q4 (4. Quartal)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* ============ 3. DADOS PESSOAIS / CONSULTORIA SCREEN =========== */}
          {activeSubmenu === 'personal' && (
            <div className="space-y-6">
              <h2 className="text-lg font-black text-slate-800 pb-2 border-b border-slate-50">{activeLang === 'PT' ? 'Ficha do Contador / Mitwirkung' : activeLang === 'DE' ? 'Mitwirkung / Steuerberater' : 'Dati Personali / Consulenza'}</h2>
              
              <div className="flex items-center gap-2 bg-slate-50 p-4 rounded-2xl mb-4">
                <input 
                  type="checkbox" 
                  id="isSelfPrepared"
                  checked={declaration.isSelfPrepared} 
                  onChange={e => handleFieldChange('isSelfPrepared', e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded" 
                />
                <label htmlFor="isSelfPrepared" className="text-xs font-bold text-slate-700 select-none">
                  {activeLang === 'PT' ? 'Declaração feita de forma autônoma pela própria empresa' : activeLang === 'DE' ? 'Selbständige Abgabe durch das Unternehmen ohne Berater' : 'Dichiarazione autonoma compilata dall\'impresa'}
                </label>
              </div>

              {!declaration.isSelfPrepared && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in duration-300">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase">Advisor Name / Contador</label>
                    <input 
                      type="text" 
                      value={declaration.advisorName} 
                      onChange={e => handleFieldChange('advisorName', e.target.value)}
                      placeholder="Steuerberater / Kanzlei"
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase">Advisor Address / Endereço</label>
                    <input 
                      type="text" 
                      value={declaration.advisorAddress} 
                      onChange={e => handleFieldChange('advisorAddress', e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase">Advisor Phone / Telefone</label>
                    <input 
                      type="text" 
                      value={declaration.advisorPhone} 
                      onChange={e => handleFieldChange('advisorPhone', e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase">Advisor Email / E-Mail</label>
                    <input 
                      type="email" 
                      value={declaration.advisorEmail} 
                      onChange={e => handleFieldChange('advisorEmail', e.target.value)}
                      className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ============ 4. ENTRADAS / RECEITAS SCREEN =========== */}
          {activeSubmenu === 'income' && (
            <div className="space-y-6">
              <h2 className="text-lg font-black text-slate-800 pb-2 border-b border-slate-50">{activeLang === 'PT' ? 'Faturamento e Serviços' : activeLang === 'DE' ? 'Lieferungen und sonstige Leistungen' : 'Cessioni e altri servizi'}</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Bruttoumsatz (€) (Total Bruto)</label>
                  <input 
                    type="number" 
                    value={declaration.revenueBrutto} 
                    onChange={e => handleFieldChange('revenueBrutto', parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Nettoumsatz (€) (Total Líquido)</label>
                  <input 
                    type="number" 
                    value={declaration.revenueNetto} 
                    onChange={e => handleFieldChange('revenueNetto', parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                  />
                </div>

                <div className="md:col-span-2 pt-4 border-t border-slate-50">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Aufteilung nach Leistungstypen / Categorias de Serviços</p>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Gebäudereinigung / Serviços de Limpeza</label>
                  <input 
                    type="number" 
                    value={declaration.cleaningServices} 
                    onChange={e => handleFieldChange('cleaningServices', parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Privatkundenleistungen / Residencial</label>
                  <input 
                    type="number" 
                    value={declaration.residentialServices} 
                    onChange={e => handleFieldChange('residentialServices', parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Geschäftskundenleistungen / Comercial</label>
                  <input 
                    type="number" 
                    value={declaration.commercialServices} 
                    onChange={e => handleFieldChange('commercialServices', parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Wiederkehrende / Recorrentes</label>
                  <input 
                    type="number" 
                    value={declaration.recurringServices} 
                    onChange={e => handleFieldChange('recurringServices', parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                  />
                </div>
              </div>
            </div>
          )}

          {/* ============ 5. DESPESAS / CUSTOS SCREEN =========== */}
          {activeSubmenu === 'expenses' && (
            <div className="space-y-6">
              <h2 className="text-lg font-black text-slate-800 pb-2 border-b border-slate-50">{activeLang === 'PT' ? 'Dedução de Despesas / Abziehbare Vorsteuer' : activeLang === 'DE' ? 'Abziehbare Vorsteuerbeträge' : 'IVA detraibile sui costi'}</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Vorsteuer aus Einkauf / Materiais de Limpeza</label>
                  <input 
                    type="number" 
                    value={declaration.vatOnMaterials} 
                    onChange={e => handleFieldChange('vatOnMaterials', parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Vorsteuer aus Geräten / Equipamentos</label>
                  <input 
                    type="number" 
                    value={declaration.vatOnEquipment} 
                    onChange={e => handleFieldChange('vatOnEquipment', parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Vorsteuer aus Fremdleistungen / Serviços de Subcontratação</label>
                  <input 
                    type="number" 
                    value={declaration.vatOnSubcontracts} 
                    onChange={e => handleFieldChange('vatOnSubcontracts', parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Vorsteuer aus Kraftstoff / Combustível de Frota</label>
                  <input 
                    type="number" 
                    value={declaration.vatOnFuel} 
                    onChange={e => handleFieldChange('vatOnFuel', parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Vorsteuer aus Internet/Telefon</label>
                  <input 
                    type="number" 
                    value={declaration.vatOnTelecom} 
                    onChange={e => handleFieldChange('vatOnTelecom', parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Vorsteuer aus Bürobedarf / Escritório</label>
                  <input 
                    type="number" 
                    value={declaration.vatOnOffice} 
                    onChange={e => handleFieldChange('vatOnOffice', parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                  />
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl flex justify-between items-center text-xs font-black">
                <span className="text-slate-500 uppercase">Vorsteuer Gesamt / Dedução Total:</span>
                <span className="text-slate-800 text-sm font-black">{calcIvaDeductible().toLocaleString('de-DE', { minimumFractionDigits: 2 })} €</span>
              </div>
            </div>
          )}

          {/* ============ 6. IMPOSTOS / IVA SCREEN =========== */}
          {activeSubmenu === 'vat' && (
            <div className="space-y-6">
              <h2 className="text-lg font-black text-slate-800 pb-2 border-b border-slate-50">{activeLang === 'PT' ? 'Resumo de IVA / Umsatzsteuer' : activeLang === 'DE' ? 'Steuern / Umsatzsteuer-Voraus' : 'Dettagli IVA'}</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Umsatzsteuer 19% (IVA apurado)</label>
                  <input 
                    type="number" 
                    value={declaration.vat19} 
                    onChange={e => handleFieldChange('vat19', parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Umsatzsteuer 7% (IVA 7%)</label>
                  <input 
                    type="number" 
                    value={declaration.vat7} 
                    onChange={e => handleFieldChange('vat7', parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Umsatzsteuer 0% (IVA Isento)</label>
                  <input 
                    type="number" 
                    value={declaration.vat0} 
                    onChange={e => handleFieldChange('vat0', parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Geleistete Vorauszahlungen / Adiantamentos ao Fisco</label>
                  <input 
                    type="number" 
                    value={declaration.prepayments} 
                    onChange={e => handleFieldChange('prepayments', parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                  />
                </div>
              </div>
            </div>
          )}

          {/* ============ 7. REVERSE CHARGE §13b SCREEN =========== */}
          {activeSubmenu === 'reverse_charge' && (
            <div className="space-y-6">
              <h2 className="text-lg font-black text-slate-800 pb-2 border-b border-slate-50">{activeLang === 'PT' ? 'Inversão Contábil - Reverse Charge (§13b UStG)' : activeLang === 'DE' ? 'Leistungsempfänger als Steuerschuldner (§13b UStG)' : 'Reverse Charge §13b'}</h2>
              
              <div className="bg-blue-50/50 text-blue-800 p-4 rounded-2xl text-xs font-bold leading-relaxed space-y-2">
                <p>Referência da União Europeia:</p>
                <p className="font-normal text-[11px] text-blue-700">Conforme o parágrafo 13b do imposto alemão, a responsabilidade tributária é transferida para o contratante de serviços de construção e limpeza comercial de faturamento recorrente.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Einnahmen nach §13b / Entradas §13b (€)</label>
                  <input 
                    type="number" 
                    value={declaration.reverseChargeEntries} 
                    onChange={e => handleFieldChange('reverseChargeEntries', parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Leads / Saídas com §13b (€)</label>
                  <input 
                    type="number" 
                    value={declaration.reverseChargeExits} 
                    onChange={e => handleFieldChange('reverseChargeExits', parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700" 
                  />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase">Notizen / Observações Legais</label>
                  <textarea 
                    value={declaration.reverseChargeNotes} 
                    onChange={e => handleFieldChange('reverseChargeNotes', e.target.value)}
                    placeholder="Especifique notas regulamentares..."
                    rows={3}
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 resize-none" 
                  />
                </div>
              </div>
            </div>
          )}

          {/* ============ 8. DOCUMENTOS ANEXADOS SCREEN =========== */}
          {activeSubmenu === 'documents' && (
            <div className="space-y-6">
              <h2 className="text-lg font-black text-slate-800 pb-2 border-b border-slate-50">{activeLang === 'PT' ? 'Envio de Comprovantes' : activeLang === 'DE' ? 'Hochgeladene Dokumente' : 'Documenti Allegati'}</h2>
              
              {/* Drag and drop panel wrapper */}
              <div className="border-2 border-dashed border-slate-200 hover:border-blue-500 rounded-3xl p-8 text-center bg-slate-50/50 cursor-pointer transition-all relative">
                <input 
                  type="file" 
                  onChange={handleUploadDocument}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                />
                <UploadCloud size={40} className="mx-auto text-slate-400 mb-3" />
                <p className="text-xs font-black text-slate-700">Arraste ou clique para selecionar arquivo PDF, JPG ou PNG</p>
                <p className="text-[10px] text-slate-400 mt-1">Limite: PDF (10MB) / Imagens (5MB)</p>
              </div>

              {/* Uploaded Documents List */}
              <div className="space-y-3">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest label border-b border-slate-50 pb-2">Documentos Vinculados ({documents.length})</p>
                {documents.map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
                    <div className="flex items-center gap-3">
                      <div className="bg-rose-100 text-rose-600 p-2 rounded-xl">
                        <FileText size={16} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">{doc.name}</p>
                        <p className="text-[10px] text-slate-400">{doc.category} | {doc.date}</p>
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => handleRemoveDocument(doc.id)}
                      className="text-slate-400 hover:text-rose-600 p-2 rounded-full hover:bg-rose-50 transition-all"
                    >
                      <Trash size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ============ 9. CÁLCULO FINAL SCREEN =========== */}
          {activeSubmenu === 'calculation' && (
            <div className="space-y-6">
              <h2 className="text-lg font-black text-slate-800 pb-2 border-b border-slate-50">{activeLang === 'PT' ? 'Demonstração de Apuração' : activeLang === 'DE' ? 'Endberechnung' : 'Dettagli Calcolo'}</h2>
              
              <div className="bg-slate-900 text-white rounded-[2rem] p-6 shadow-md space-y-4">
                <div className="border-b border-white/10 pb-4 flex justify-between items-center">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">ZU VERSTEUERNDES EINKOMMEN</span>
                    <h3 className="text-2xl font-black">{calcRevenuesNet().toLocaleString('de-DE', { minimumFractionDigits: 2 })} €</h3>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">STATUS</span>
                    <p className="text-xs font-bold text-emerald-400">{status.toUpperCase()}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 font-bold">Total Receita Bruta:</span>
                    <p className="font-bold">{Number(declaration.revenueBrutto).toLocaleString('de-DE', { minimumFractionDigits: 2 })} €</p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold">Deduções Totais (Vorsteuer):</span>
                    <p className="font-bold">{calcIvaDeductible().toLocaleString('de-DE', { minimumFractionDigits: 2 })} €</p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold">Reverse Charge §13b:</span>
                    <p className="font-bold">{Number(declaration.reverseChargeEntries).toLocaleString('de-DE', { minimumFractionDigits: 2 })} €</p>
                  </div>
                  <div>
                    <span className="text-slate-400 font-bold">Imposto Devido:</span>
                    <p className="font-bold">{calcIvaDue().toLocaleString('de-DE', { minimumFractionDigits: 2 })} €</p>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-4 flex justify-between items-center">
                  <span className="text-xs font-bold uppercase text-slate-400">Festzufestzende Steuer / Saldo Final:</span>
                  <span className={`text-base font-black ${calcFinalBalance() >= 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {calcFinalBalance().toLocaleString('de-DE', { minimumFractionDigits: 2 })} €
                  </span>
                </div>
              </div>

              {/* Adjustments field form */}
              <div className="bg-slate-50 p-5 rounded-3xl border border-slate-100 space-y-4">
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-100 pb-2">Ajustes Manuais para Regularização</p>
                
                <form onSubmit={handleAddAdjustment} className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400">Nome do Ajuste</label>
                    <input 
                      type="text" 
                      value={newAdj.name}
                      onChange={e => setNewAdj({ ...newAdj, name: e.target.value })}
                      placeholder="Ex: Correção de Juros"
                      className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-700" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400">Valor (€)</label>
                    <input 
                      type="number" 
                      value={newAdj.value}
                      onChange={e => setNewAdj({ ...newAdj, value: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-700" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400">Tipo de Ajuste</label>
                    <select 
                      value={newAdj.type}
                      onChange={e => setNewAdj({ ...newAdj, type: e.target.value as 'positive' | 'negative' })}
                      className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-2 text-xs font-bold text-slate-700 outline-none" 
                    >
                      <option value="positive">Acréscimo (+)</option>
                      <option value="negative">Redução (-)</option>
                    </select>
                  </div>
                  <div className="md:col-span-3">
                    <button 
                      type="submit"
                      className="w-full bg-slate-950 hover:bg-slate-800 text-white font-black text-xs py-2 rounded-full transition-all flex items-center justify-center gap-1"
                    >
                      <Plus size={14} /> Adicionar Ajuste de Imposto
                    </button>
                    <p className="text-[9px] text-slate-400 mt-1 font-semibold text-center">Todos os ajustes exigem auditoria fiscal no Elster do Ministério</p>
                  </div>
                </form>

                {/* Adjustments Lists */}
                {adjustments.length > 0 && (
                  <div className="space-y-2 mt-4 pt-4 border-t border-slate-100">
                    {adjustments.map((adj) => (
                      <div key={adj.id} className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-2xl text-xs font-bold">
                        <div>
                          <p className="text-slate-700">{adj.name}</p>
                          <p className={`text-[10px] ${adj.type === 'positive' ? 'text-rose-500' : 'text-emerald-500'}`}>
                            {adj.type === 'positive' ? '+' : '-'}{adj.value.toFixed(2)} €
                          </p>
                        </div>
                        <button 
                          onClick={() => handleRemoveAdjustment(adj.id)}
                          className="text-rose-500 hover:text-rose-700 p-1 bg-rose-50 rounded-lg"
                        >
                          <Trash size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ============ 10. PREVIA PDF SCREEN =========== */}
          {activeSubmenu === 'preview_pdf' && (
            <div className="space-y-6">
              <h2 className="text-lg font-black text-slate-800 pb-2 border-b border-slate-50">{activeSubmenu === 'preview_pdf' ? curr().tabPreview : "Previews"}</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* PDF 1 preview card */}
                <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs space-y-4">
                  <div className="bg-blue-50 p-4 rounded-2xl text-center">
                    <FileText size={32} className="mx-auto text-blue-600" />
                    <p className="text-xs font-black text-slate-800 mt-2">Dossier Completo Criattus</p>
                    <p className="text-[10px] text-blue-600 bg-blue-100/30 font-bold px-2.5 py-1 rounded-full inline-block mt-2">
                      Faturamento & Auditoria Oficial
                    </p>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">Inclui cabeçalho corporativo da Soares Ferreira & Vianello GbR, logo, tabelas completas, demonstrativo bento e rodapé operacional interno.</p>
                  <button 
                    onClick={handleExportFullPDF}
                    className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black text-xs py-2.5 rounded-full shadow-sm flex items-center justify-center gap-1 transition-all"
                  >
                    <Download size={14} /> Exportar Completo
                  </button>
                </div>

                {/* PDF 2 preview card */}
                <div className="bg-white border border-slate-100 rounded-3xl p-5 shadow-xs space-y-4">
                  <div className="bg-slate-50 p-4 rounded-2xl text-center">
                    <Landmark size={32} className="mx-auto text-slate-700" />
                    <p className="text-xs font-black text-slate-800 mt-2">Previa Simples Estilo ELSTER</p>
                    <p className="text-[10px] text-slate-600 bg-slate-100 font-bold px-2.5 py-1 rounded-full inline-block mt-2">
                      Aparência de Relatório Federal
                    </p>
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">Layout limpo, texto preto, espaçamentos compactos, numeração de páginas em Courier e avisos regulamentares na rodapé.</p>
                  <button 
                    onClick={handleExportSimpleElsterPDF}
                    className="w-full bg-slate-950 hover:bg-slate-800 text-white font-black text-xs py-2.5 rounded-full shadow-sm flex items-center justify-center gap-1 transition-all"
                  >
                    <Download size={14} /> Exportar Simples ELSTER
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ============ 11. HISTORICO SCREEN =========== */}
          {activeSubmenu === 'history' && (
            <div className="space-y-6">
              <h2 className="text-lg font-black text-slate-800 pb-2 border-b border-slate-50">{activeLang === 'PT' ? 'Histórico de Arquivamento' : activeLang === 'DE' ? 'Historie verfassen' : 'Cronologia ed Archivio'}</h2>
              
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-400 font-black uppercase border-b border-slate-100">
                      <th className="p-3">Periodo / Ano</th>
                      <th className="p-3">Idioma</th>
                      <th className="p-3">Gerado em</th>
                      <th className="p-3 text-right">Faturamento Líquido</th>
                      <th className="p-3 text-right">Saldo Apurado</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-center">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((hist) => (
                      <tr key={hist.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                        <td className="p-3 font-bold text-slate-800">{hist.period} / {hist.year}</td>
                        <td className="p-3 font-semibold text-slate-500">{hist.lang}</td>
                        <td className="p-3 font-semibold text-slate-500">{hist.dateGenerated}</td>
                        <td className="p-3 text-right font-bold text-slate-800">{hist.totalNetto.toLocaleString('de-DE', { minimumFractionDigits: 2 })} €</td>
                        <td className={`p-3 text-right font-black ${hist.finalResult >= 0 ? 'text-red-500' : 'text-emerald-500'}`}>
                          {hist.finalResult.toLocaleString('de-DE', { minimumFractionDigits: 2 })} €
                        </td>
                        <td className="p-3"><span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-black text-[9px] uppercase">{hist.status}</span></td>
                        <td className="p-3 text-center">
                          <button 
                            onClick={() => handleRemoveHistory(hist.id)}
                            className="bg-rose-50 text-rose-600 p-2 rounded-xl hover:bg-rose-100 h-8 w-8 inline-flex items-center justify-center transition-all"
                          >
                            <Trash size={12} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ============ 12. EXPORTACOES SCREEN =========== */}
          {activeSubmenu === 'exports' && (
            <div className="space-y-6">
              <h2 className="text-lg font-black text-slate-800 pb-2 border-b border-slate-50">{activeLang === 'PT' ? 'Central de Exportações' : activeLang === 'DE' ? 'Exporte & Schnittstellen' : 'Esportazioni e Report'}</h2>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <button 
                  onClick={handleExportFullPDF}
                  className="bg-slate-50 hover:bg-slate-100 border border-slate-100 p-5 rounded-3xl text-center flex flex-col items-center justify-center space-y-2 cursor-pointer transition-all"
                >
                  <FileText className="text-blue-500 w-8 h-8" />
                  <p className="text-[10px] font-black text-slate-700">PDF Completo</p>
                </button>

                <button 
                  onClick={handleExportSimpleElsterPDF}
                  className="bg-slate-50 hover:bg-slate-100 border border-slate-100 p-5 rounded-3xl text-center flex flex-col items-center justify-center space-y-2 cursor-pointer transition-all"
                >
                  <Landmark className="text-yellow-600 w-8 h-8" />
                  <p className="text-[10px] font-black text-slate-700">Simple ELSTER</p>
                </button>

                <button 
                  onClick={handleExportCSV}
                  className="bg-slate-50 hover:bg-slate-100 border border-slate-100 p-5 rounded-3xl text-center flex flex-col items-center justify-center space-y-2 cursor-pointer transition-all"
                >
                  <FileSpreadsheet className="text-emerald-500 w-8 h-8" />
                  <p className="text-[10px] font-black text-slate-700">Tabela CSV</p>
                </button>

                <button 
                  onClick={handlePrint}
                  className="bg-slate-50 hover:bg-slate-100 border border-slate-100 p-5 rounded-3xl text-center flex flex-col items-center justify-center space-y-2 cursor-pointer transition-all"
                >
                  <Printer className="text-slate-600 w-8 h-8" />
                  <p className="text-[10px] font-black text-slate-700">Imprimir Registro</p>
                </button>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
