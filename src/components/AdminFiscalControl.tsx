import React, { useState, useEffect } from 'react';
import { 
  Building2, Sparkles, LayoutDashboard, Database, PlusCircle, FileText, ClipboardList, History, Check, Globe
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { COMPANY_INFO } from '../constants';

import { FiscalRecord, Client, LangType } from './fiscal/fiscalTypes';
import DashboardFiscal from './fiscal/DashboardFiscal';
import ControleInterno from './fiscal/ControleInterno';
import NovoRegistro from './fiscal/NovoRegistro';
import RelatorioElster from './fiscal/RelatorioElster';
import LancamentosTabela from './fiscal/LancamentosTabela';
import HistoricoFiscal from './fiscal/HistoricoFiscal';

// Official constant corporate details requested in prompt
const CORPORATE_INFO = {
  name: "Soares Ferreira & Vianello GbR",
  trade_name: "Criattus Solutions Cleane",
  address: "Schellingstraße 12, 07548 Gera, Alemanha",
  finanzamt: "Finanzamt Gera",
  tax_number: "161/220/05562",
  vat_id: "DE460467960",
  bg_bau: "6609 2782 6387 001",
  activity: "Limpeza de edifícios (Gebäudereinigung)"
};

export default function AdminFiscalControl() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'controle' | 'novo' | 'elster' | 'lancamentos' | 'historico'>('dashboard');
  const [activeLang, setActiveLang] = useState<LangType>('PT');
  const [records, setRecords] = useState<FiscalRecord[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [editingRecord, setEditingRecord] = useState<FiscalRecord | null>(null);

  // Filter conditions 
  const currentYear = new Date().getFullYear().toString();
  const currentMonth = (new Date().getMonth() + 1).toString().padStart(2, '0');
  const [filterMonth, setFilterMonth] = useState<string>(currentMonth);
  const [filterYear, setFilterYear] = useState<string>(currentYear);

  // CRUD API calls
  const fetchRecords = async () => {
    setIsLoading(true);
    try {
      // 1. Fetch manually created fiscal records
      const fiscalResp = await fetch('/api/admin/fiscal-records', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('admin_token') || 'criattus_admin_placeholder_token'}`
        }
      });
      let manualRecords: FiscalRecord[] = [];
      if (fiscalResp.ok) {
        manualRecords = await fiscalResp.json();
      }

      // 2. Fetch invoices from system
      const resp = await fetch('/api/admin/invoices', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('admin_token') || 'criattus_admin_placeholder_token'}`
        }
      });
      let invoiceRecords: FiscalRecord[] = [];
      if (resp.ok) {
        const allInvoices = await resp.json();
        // Include both paid and pending invoices, but exclude cancelled ones
        const activeInvoices = allInvoices.filter((inv: any) => inv.status !== 'cancelled');
        // Map to FiscalRecord format
        invoiceRecords = activeInvoices.map((inv: any) => {
          let ivaRate: '0' | '7' | '19' | '13b' | 'exempt' = '19';
          if (inv.is_vat_exempt || inv.isVatExempt) {
            ivaRate = 'exempt';
          } else if (inv.payment_type === 'private' || inv.paymentType === 'private') {
            ivaRate = '0';
          }
          
          return {
            id: inv.id,
            date: inv.date || new Date().toISOString().substring(0, 10),
            client_name: inv.client_name || inv.clientName || 'Kunde',
            invoice_number: inv.invoice_number || inv.invoiceNumber || String(inv.id),
            description: inv.notes || 'Rechnung de faturamento',
            brutto: Number(inv.amount || 0),
            netto: Number(inv.net_amount ?? inv.netAmount ?? inv.subtotal ?? 0),
            iva_amount: Number(inv.vat_total ?? inv.vatTotal ?? 0),
            iva_rate: ivaRate,
            payment_method: inv.payment_type === 'cash' ? 'cash' : inv.payment_type === 'paypal' ? 'paypal' : inv.payment_type === 'card' ? 'card' : 'transfer',
            status: inv.status === 'paid' ? 'paid' : 'pending',
            notes: inv.notes || '',
            included_in_report: true,
            client_id: inv.client_id || inv.clientId,
            is_invoice: true
          };
        });
      }

      // Merge both lists, ensuring no duplicates by invoice number
      const combined: FiscalRecord[] = [...manualRecords];
      invoiceRecords.forEach((invRec) => {
        const duplicate = combined.some(r => r.invoice_number.trim().toLowerCase() === invRec.invoice_number.trim().toLowerCase());
        if (!duplicate) {
          combined.push(invRec);
        }
      });

      // Sort by date descending
      combined.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      setRecords(combined);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchClients = async () => {
    try {
      const resp = await fetch('/api/admin/clients', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('admin_token') || 'criattus_admin_placeholder_token'}`
        }
      });
      if (resp.ok) {
        const data = await resp.json();
        setClients(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchRecords();
    fetchClients();
  }, []);

  // Save / Update Record
  const handleSaveRecord = async (fd: Omit<FiscalRecord, 'id'>, isEdit: boolean, id?: string) => {
    setIsLoading(true);
    try {
      const url = isEdit ? `/api/admin/fiscal-records/${id}` : '/api/admin/fiscal-records';
      const method = isEdit ? 'PUT' : 'POST';

      const resp = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('admin_token') || 'criattus_admin_placeholder_token'}`
        },
        body: JSON.stringify(fd)
      });

      if (resp.ok) {
        // success message PT DE IT
        const msg = {
          PT: "Lançamento fiscal gravado com sucesso!",
          DE: "Steuereintrag erfolgreich gespeichert!",
          IT: "Registrazione fiscale salvata con successo!"
        }[activeLang];
        alert(msg);
        setEditingRecord(null);
        setActiveTab('lancamentos');
        await fetchRecords();
      } else {
        alert("Error saving record");
      }
    } catch (err) {
      console.error(err);
      alert("Error saving record");
    } finally {
      setIsLoading(false);
    }
  };

  // Delete individual record
  const handleDeleteRecord = async (id: string) => {
    try {
      const record = records.find(r => r.id === id);
      const isInvoice = record && (record as any).is_invoice;
      if (isInvoice) {
        // Safe cancellation of synced invoices
        const invoiceResp = await fetch('/api/admin/invoices', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('admin_token') || 'criattus_admin_placeholder_token'}`
          }
        });
        if (invoiceResp.ok) {
          const allInvoices = await invoiceResp.json();
          const originalInvoice = allInvoices.find((inv: any) => inv.id === id);
          if (originalInvoice) {
            const updatedInvoice = { ...originalInvoice, status: 'cancelled' };
            await fetch(`/api/admin/invoices/${id}`, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('admin_token') || 'criattus_admin_placeholder_token'}`
              },
              body: JSON.stringify(updatedInvoice)
            });
          }
        }
        const msg = {
          PT: "Rechnung cancelada fiscalmente!",
          DE: "Rechnung steuerlich storniert!",
          IT: "Rechnung annullata fiscalmente!"
        }[activeLang];
        alert(msg);
        await fetchRecords();
      } else {
        const resp = await fetch(`/api/admin/fiscal-records/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('admin_token') || 'criattus_admin_placeholder_token'}`
          }
        });
        if (resp.ok) {
          const msg = {
            PT: "Registro fiscal removido com sucesso!",
            DE: "Steuereintrag erfolgreich gelöscht!",
            IT: "Registrazione rimossa con successo!"
          }[activeLang];
          alert(msg);
          await fetchRecords();
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Duplicate entry
  const handleDuplicateRecord = async (record: FiscalRecord) => {
    try {
      const duplicatedData: Omit<FiscalRecord, 'id'> = {
        date: record.date,
        client_name: record.client_name,
        invoice_number: `${record.invoice_number}-COP`,
        description: record.description || '',
        brutto: record.brutto,
        netto: record.netto,
        iva_amount: record.iva_amount,
        iva_rate: record.iva_rate,
        payment_method: record.payment_method,
        status: record.status,
        notes: record.notes || '',
        included_in_report: record.included_in_report || false,
        pdfFileUrl: record.pdfFileUrl || '',
        pdfFileName: record.pdfFileName || '',
        pdfFileSize: record.pdfFileSize || 0,
        pdfUploadedAt: record.pdfUploadedAt || '',
        client_id: record.client_id || '',
        client_address_snapshot: record.client_address_snapshot || '',
        client_email_snapshot: record.client_email_snapshot || '',
        client_phone_snapshot: record.client_phone_snapshot || '',
      };

      const resp = await fetch('/api/admin/fiscal-records', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('admin_token') || 'criattus_admin_placeholder_token'}`
        },
        body: JSON.stringify(duplicatedData)
      });

      if (resp.ok) {
        alert(activeLang === 'PT' ? "Lançamento duplicado com sucesso!" : "Beleg erfolgreich dupliziert!");
        await fetchRecords();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Instant inline status update
  const handleUpdateStatus = async (id: string, newStatus: FiscalRecord['status']) => {
    try {
      const record = records.find(r => r.id === id);
      if (!record) return;

      const isInvoice = (record as any).is_invoice;
      if (isInvoice) {
        const invoiceResp = await fetch('/api/admin/invoices', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('admin_token') || 'criattus_admin_placeholder_token'}`
          }
        });
        if (invoiceResp.ok) {
          const allInvoices = await invoiceResp.json();
          const originalInvoice = allInvoices.find((inv: any) => inv.id === id);
          if (originalInvoice) {
            const updatedInvoice = { ...originalInvoice, status: newStatus };
            await fetch(`/api/admin/invoices/${id}`, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('admin_token') || 'criattus_admin_placeholder_token'}`
              },
              body: JSON.stringify(updatedInvoice)
            });
          }
        }
        // update locally
        setRecords(prev => prev.map(r => r.id === id ? { ...r, status: newStatus } : r));
      } else {
        const patched = { ...record, status: newStatus };
        const resp = await fetch(`/api/admin/fiscal-records/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('admin_token') || 'criattus_admin_placeholder_token'}`
          },
          body: JSON.stringify(patched)
        });
        if (resp.ok) {
          // update locally
          setRecords(prev => prev.map(r => r.id === id ? { ...r, status: newStatus } : r));
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleQuickTogglePaid = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'paid' ? 'pending' : 'paid';
    await handleUpdateStatus(id, newStatus);
  };

  // Remove individual physical attachment
  const handleRemovePdf = async (id: string) => {
    try {
      const record = records.find(r => r.id === id);
      if (!record) return;

      const patched = {
        ...record,
        pdfFileUrl: '',
        pdfFileName: '',
        pdfFileSize: 0,
        pdfUploadedAt: ''
      };

      const resp = await fetch(`/api/admin/fiscal-records/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('admin_token') || 'criattus_admin_placeholder_token'}`
        },
        body: JSON.stringify(patched)
      });

      if (resp.ok) {
        alert(activeLang === 'PT' ? "Anexo PDF removido!" : "PDF-Beleg entfernt!");
        await fetchRecords();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Create inline Client and insert inside selector database
  const handleClientAdded = async (newClient: Omit<Client, 'id'>): Promise<Client | null> => {
    try {
      const resp = await fetch('/api/admin/clients', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('admin_token') || 'criattus_admin_placeholder_token'}`
        },
        body: JSON.stringify(newClient)
      });
      if (resp.ok) {
        const responseJson = await resp.json();
        // reload clients
        await fetchClients();
        return responseJson;
      }
    } catch (err) {
      console.error(err);
    }
    return null;
  };

  // export CSV document format
  const handleExportCSV = () => {
    const csvHeader = [
      "Data", "Comprovante/Rechnung", "Cliente", "Descricao", "Netto (Eur)", "MwSt Aliquota", "MwSt Imposto (Eur)", "Brutto (Eur)", "Zahlungsart", "Status"
    ].join(",");

    const rows = records
      .filter(r => {
        const parts = r.date.split('-');
        return parts[0] === filterYear && (filterMonth === 'all' || parts[1] === filterMonth);
      })
      .map(r => [
        r.date,
        r.invoice_number,
        `"${r.client_name.replace(/"/g, '""')}"`,
        `"${(r.description || '').replace(/"/g, '""')}"`,
        r.netto,
        r.iva_rate,
        r.iva_amount,
        r.brutto,
        r.payment_method,
        r.status
      ].join(","));

    const content = "\uFEFF" + [csvHeader, ...rows].join("\n");
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Criattus_Performance_Membro_${filterYear}_${filterMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // print window layout
  const handlePrint = () => {
    window.print();
  };

  // export PDF matching exactly the styling guidelines and official data 
  const handleExportPDF = () => {
    const doc = new jsPDF();
    const brandBlue: [number, number, number] = [0, 119, 255];
    const brandDark: [number, number, number] = [15, 23, 42];
    const brandGray: [number, number, number] = [100, 116, 139];
    const borderGray: [number, number, number] = [226, 232, 240];
    const lightGray: [number, number, number] = [248, 250, 252];

    const titles = {
      PT: {
        title: "DECLARAÇÃO DE IVA (PRÉVIA DO FORMULÁRIO)",
        subtitle: `Faturamento apurado - Período de apuração fiscal: Ano ${filterYear} / Mês ${filterMonth}`,
        bruttoLabel: "TOTAL BRUTO",
        nettoLabel: "TOTAL LÍQUIDO",
        taxLabel: "TOTAL IVA 19%",
        finanzamtLabel: "Repartição de Finanças",
        taxNumberLabel: "Nº Identificação Fiscal",
        disclaimer: "Cópia gerada para arquivamento interno do Soares Ferreira & Vianello GbR de acordo com o Elster.",
        headers: ["Data", "Nº da Fatura", "Cliente", "Bruto", "Líquido", "Taxa IVA", "IVA Calculado"],
        footerPage: "Página",
        footerOf: "de",
        filename: `SoaresFerreira_RelatorioFiscal_${filterYear}_${filterMonth}.pdf`
      },
      DE: {
        title: "UMSATZSTEUER-VORANMELDUNG (BOGENVORSCHAU)",
        subtitle: `Ermittelter Umsatz - Zeitabschnitt der steuerlichen Erfassung: Jahr ${filterYear} / Monat ${filterMonth}`,
        bruttoLabel: "GESAMT BRUTTO",
        nettoLabel: "GESAMT NETTO",
        taxLabel: "GESAMT UST 19%",
        finanzamtLabel: "Finanzamt",
        taxNumberLabel: "Steuernummer",
        disclaimer: "Kopie generiert zur internen Archivierung der Soares Ferreira & Vianello GbR gemäß Elster.",
        headers: ["Datum", "Rechnungs-Nr.", "Kunde", "Brutto", "Netto", "USt-Satz", "USt-Betrag"],
        footerPage: "Seite",
        footerOf: "von",
        filename: `SoaresFerreira_Umsatzsteuer_Voranmeldung_${filterYear}_${filterMonth}.pdf`
      },
      IT: {
        title: "DICHIARAZIONE IVA (ANTEPRIMA MODULO)",
        subtitle: `Fatturato accertato - Periodo di liquidazione fiscale: Anno ${filterYear} / Mese ${filterMonth}`,
        bruttoLabel: "LORDO TOTALE",
        nettoLabel: "NETTO TOTALE",
        taxLabel: "IVA TOTALE 19%",
        finanzamtLabel: "Ufficio Imposte",
        taxNumberLabel: "Numero di Registrazione Fiscale",
        disclaimer: "Copia generata per archivio interno di Soares Ferreira & Vianello GbR secondo Elster.",
        headers: ["Data", "N. Fattura", "Cliente", "Lordo", "Netto", "Aliquota IVA", "IVA Calcolata"],
        footerPage: "Pagina",
        footerOf: "di",
        filename: `SoaresFerreira_ReportFiscale_${filterYear}_${filterMonth}.pdf`
      }
    };

    const t = titles[activeLang];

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
      doc.addImage(COMPANY_INFO.logo, 'PNG', 20, 25, 30, 15);
    } catch (e) {}

    // Right-aligned header details
    doc.setFontSize(14);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.setFont("helvetica", "bold");
    doc.text(COMPANY_INFO.name, 190, 30, { align: 'right' });
    
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.text(COMPANY_INFO.address, 190, 35, { align: 'right' });
    doc.text(`${t.finanzamtLabel}: ${CORPORATE_INFO.finanzamt} | ${t.taxNumberLabel}: ${CORPORATE_INFO.tax_number}`, 190, 39, { align: 'right' });

    doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
    doc.line(20, 50, 190, 50);

    // Title Section
    doc.setFontSize(18);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.setFont("helvetica", "bold");
    doc.text(t.title, 20, 62);

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.text(t.subtitle, 20, 68);

    // SUMS block section
    const periodInvoices = records.filter(r => {
      const parts = r.date.split('-');
      return parts[0] === filterYear && (filterMonth === 'all' || parts[1] === filterMonth);
    });

    const sumBrutto = periodInvoices.reduce((acc, r) => acc + r.brutto, 0);
    const sumNetto = periodInvoices.reduce((acc, r) => acc + r.netto, 0);
    const sumIva = periodInvoices.reduce((acc, r) => acc + r.iva_amount, 0);

    // KPI highlight block starting at y = 74
    doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
    doc.roundedRect(20, 74, 170, 22, 2, 2, 'F');

    doc.setFontSize(7.5);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.text(t.bruttoLabel, 25, 80);
    doc.text(t.nettoLabel, 80, 80);
    doc.text(t.taxLabel, 140, 80);

    doc.setFontSize(11);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.text(`${sumBrutto.toLocaleString('de-DE', { minimumFractionDigits: 2 })} €`, 25, 89);
    doc.text(`${sumNetto.toLocaleString('de-DE', { minimumFractionDigits: 2 })} €`, 80, 89);
    doc.text(`${sumIva.toLocaleString('de-DE', { minimumFractionDigits: 2 })} €`, 140, 89);

    // Auto Table faturas list starting at y = 102
    const headers = [[t.headers[0], t.headers[1], t.headers[2], t.headers[3], t.headers[4], t.headers[5], t.headers[6]]];
    const rows = periodInvoices.map(r => [
      r.date,
      r.invoice_number,
      r.client_name,
      `${r.brutto.toLocaleString('de-DE', { minimumFractionDigits: 2 })} €`,
      `${r.netto.toLocaleString('de-DE', { minimumFractionDigits: 2 })} €`,
      r.iva_rate === '13b' ? '§13b' : `${r.iva_rate}%`,
      `${r.iva_amount.toLocaleString('de-DE', { minimumFractionDigits: 2 })} €`
    ]);

    autoTable(doc, {
      startY: 102,
      head: headers,
      body: rows,
      theme: 'grid',
      headStyles: { fillColor: brandBlue, textColor: [255, 255, 255], fontStyle: 'bold' },
      styles: { fontSize: 8, halign: 'left' },
      margin: { left: 20, right: 20 }
    });

    const finalY = (doc as any).lastAutoTable.finalY || 180;
    
    // Disclaimer
    doc.setFontSize(7);
    doc.setFont("helvetica", "italic");
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.text(t.disclaimer, 20, finalY + 15);

    addFooter();

    doc.save(t.filename);
  };

  const handleEditRecord = (record: FiscalRecord) => {
    setEditingRecord(record);
    setActiveTab('novo');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans antialiased" id="main_fiscal_orchestrator">
      
      {/* Top sticky/elegant title corporate header details */}
      <div className="bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-md shadow-indigo-650 shrink-0">
                <Building2 size={24} className="text-white" />
              </div>

              <div>
                <p className="text-[10px] font-black uppercase text-indigo-400 tracking-widest">{CORPORATE_INFO.trade_name.toUpperCase()}</p>
                <h1 className="text-lg md:text-xl font-black text-white tracking-tight leading-flex">{CORPORATE_INFO.name}</h1>
                <p className="text-[10px] text-slate-400 mt-1 font-semibold">
                  Gera DE • Steuernummer: {CORPORATE_INFO.tax_number} • BG BAU: {CORPORATE_INFO.bg_bau}
                </p>
              </div>
            </div>

            {/* Language switcher select directly with flags */}
            <div className="flex bg-slate-800 p-1.5 rounded-2xl gap-2 z-10 select-none items-center self-stretch md:self-auto justify-end">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-2 hidden sm:inline">Idioma / Land:</span>
              <div className="flex gap-1 bg-slate-950 p-1 rounded-xl">
                {(['PT', 'DE', 'IT'] as const).map(lang => (
                  <button
                    key={lang}
                    onClick={() => setActiveLang(lang)}
                    className={`px-3 py-1.5 text-xs font-black rounded-lg transition-all flex items-center gap-1 ${
                      activeLang === lang 
                        ? 'bg-slate-800 text-white shadow-xs' 
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span>{lang === 'PT' ? '🇵🇹 PT' : lang === 'DE' ? '🇩🇪 DE' : '🇮🇹 IT'}</span>
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Primary horizontal navigation tabs - style matching visual reference mockup */}
      <div className="bg-white border-b border-slate-100 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-x-auto">
          <div className="flex gap-4 md:gap-6 py-4">
            
            {/* 1. Dashboard Tab */}
            <button
              onClick={() => { setActiveTab('dashboard'); setEditingRecord(null); }}
              className={`px-4.5 py-2 rounded-xl text-xs font-black tracking-tight transition flex items-center gap-2 select-none shrink-0 ${
                activeTab === 'dashboard'
                  ? 'bg-slate-950 text-white font-black shadow-md'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <LayoutDashboard size={14} />
              <span>Dashboard Fiscal</span>
            </button>

            {/* 2. Controle Interno Tab */}
            <button
              onClick={() => setActiveTab('controle')}
              className={`px-4 py-2 rounded-xl text-xs font-black tracking-tight transition flex items-center gap-2 select-none shrink-0 ${
                activeTab === 'controle'
                  ? 'bg-slate-950 text-white font-black shadow-md'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Database size={14} />
              <span>Controle Interno</span>
            </button>

            {/* 3. Novo Registro Tab */}
            <button
              onClick={() => { setActiveTab('novo'); if(!editingRecord) { setEditingRecord(null); } }}
              className={`px-4 py-2 rounded-xl text-xs font-black tracking-tight transition flex items-center gap-2 select-none shrink-0 ${
                activeTab === 'novo'
                  ? 'bg-slate-950 text-white font-black shadow-md'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <PlusCircle size={14} />
              <span>{editingRecord ? 'Editar Registro' : 'Novo Registro'}</span>
            </button>

            {/* 4. Relatorio Elster Tab */}
            <button
              onClick={() => setActiveTab('elster')}
              className={`px-4 py-2 rounded-xl text-xs font-black tracking-tight transition flex items-center gap-2 select-none shrink-0 ${
                activeTab === 'elster'
                  ? 'bg-slate-950 text-white font-black shadow-md'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <FileText size={14} />
              <span>Relatório Elster</span>
            </button>

            {/* 5. Lancamentos Tab */}
            <button
              onClick={() => setActiveTab('lancamentos')}
              className={`px-4 py-2 rounded-xl text-xs font-black tracking-tight transition flex items-center gap-2 select-none shrink-0 ${
                activeTab === 'lancamentos'
                  ? 'bg-slate-950 text-white font-black shadow-md'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <ClipboardList size={14} />
              <span>Lançamentos</span>
            </button>

            {/* 6. Historico Tab */}
            <button
              onClick={() => setActiveTab('historico')}
              className={`px-4 py-2 rounded-xl text-xs font-black tracking-tight transition flex items-center gap-2 select-none shrink-0 ${
                activeTab === 'historico'
                  ? 'bg-slate-950 text-white font-black shadow-md'
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <History size={14} />
              <span>Histórico</span>
            </button>

          </div>
        </div>
      </div>

      {/* Main Container Workspace Section */}
      <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-slate-950 border-t-transparent rounded-full" />
          </div>
        )}

        {!isLoading && (
          <>
            {activeTab === 'dashboard' && (
              <DashboardFiscal 
                activeLang={activeLang}
                filterMonth={filterMonth}
                filterYear={filterYear}
                records={records}
                onChangeMonth={setFilterMonth}
                onChangeYear={setFilterYear}
                onExportPDF={handleExportPDF}
                onNavigateToTab={setActiveTab}
                onEditRecord={handleEditRecord}
                onQuickTogglePaid={handleQuickTogglePaid}
              />
            )}

            {activeTab === 'controle' && (
              <ControleInterno 
                activeLang={activeLang}
                filterMonth={filterMonth}
                filterYear={filterYear}
                records={records}
                onChangeMonth={setFilterMonth}
                onChangeYear={setFilterYear}
                onExportCSV={handleExportCSV}
                onNavigateToTab={setActiveTab}
              />
            )}

            {activeTab === 'novo' && (
              <NovoRegistro 
                activeLang={activeLang}
                editingRecord={editingRecord}
                clients={clients}
                onSave={handleSaveRecord}
                onCancel={() => { setEditingRecord(null); setActiveTab('dashboard'); }}
                onClientAdded={handleClientAdded}
              />
            )}

            {activeTab === 'elster' && (
              <RelatorioElster 
                activeLang={activeLang}
                filterMonth={filterMonth}
                filterYear={filterYear}
                records={records}
                onChangeMonth={setFilterMonth}
                onChangeYear={setFilterYear}
                onExportPDF={handleExportPDF}
                onExportCSV={handleExportCSV}
                onPrint={handlePrint}
                onNavigateToTab={setActiveTab}
              />
            )}

            {activeTab === 'lancamentos' && (
              <LancamentosTabela 
                activeLang={activeLang}
                records={records}
                clients={clients}
                onAddNew={() => { setEditingRecord(null); setActiveTab('novo'); }}
                onEdit={handleEditRecord}
                onDelete={handleDeleteRecord}
                onDuplicate={handleDuplicateRecord}
                onUpdateStatus={handleUpdateStatus}
                onRemovePdf={handleRemovePdf}
                filterMonth={filterMonth}
                filterYear={filterYear}
                onChangeMonth={setFilterMonth}
                onChangeYear={setFilterYear}
              />
            )}

            {activeTab === 'historico' && (
              <HistoricoFiscal 
                activeLang={activeLang}
                records={records}
                filterYear={filterYear}
                filterMonth={filterMonth}
              />
            )}
          </>
        )}
      </div>

    </div>
  );
}
