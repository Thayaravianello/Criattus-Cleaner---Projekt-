import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  Users, FileText, Calendar, Plus, CheckCircle2, 
  Clock, Trash2, Save, Image as ImageIcon, ListChecks,
  ChevronRight, Search, LayoutDashboard, Settings, Lock, Mail, AlertCircle,
  Upload, Download, File, X, Sparkles, ShieldCheck, Menu, LogOut, Printer,
  Eye, FileCheck, CreditCard, Wallet, User, Package, ShoppingCart, 
  ClipboardList, BarChart3, History, Truck, UserCheck, AlertTriangle, 
  ArrowRightLeft, Repeat, Home, Bell, PieChart, MessageSquare, 
  CalendarRange, ClipboardCheck, HelpCircle, RotateCw, MapPin, Building2, Edit2 as Edit, Pencil, Package2, Building,
  Phone, Check, ChevronDown, Receipt, FilePlus, Gift, Key, Send, Landmark, Video, FolderOpen, QrCode
} from 'lucide-react';
import QRCode from 'qrcode';
import { AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { COMPANY_INFO, TAX_NOTES } from '../constants';
import { api, fetchAPI } from '../lib/api';
import AdminVouchers from '../components/AdminVouchers';
import AdminFiscalControl from '../components/AdminFiscalControl';
import AdminIncomeControl from '../components/AdminIncomeControl';
import AdminFamilyBudget from '../components/AdminFamilyBudget';
import AdminIncomeTaxDeclaration from '../components/AdminIncomeTaxDeclaration';
import AdminWorkedHours from '../components/AdminWorkedHours';
import AdminCustomerDocuments from '../components/AdminCustomerDocuments';
import AdminClientFolders from '../components/AdminClientFolders';
import AdminPrivateBnBOffers from '../components/AdminPrivateBnBOffers';
import AdminPostEnvelopes from '../components/AdminPostEnvelopes';
import AdminPersonalCalendar from '../components/AdminPersonalCalendar';
import { Heart } from 'lucide-react';

const formatLocalDate = (day: Date): string => {
  const y = day.getFullYear();
  const m = String(day.getMonth() + 1).padStart(2, '0');
  const d = String(day.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const parseLocalDate = (dateStr: any): Date => {
  if (!dateStr) return new Date();
  if (dateStr instanceof Date) return dateStr;
  const parts = dateStr.split('T')[0].split('-');
  if (parts.length === 3) {
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  }
  return new Date(dateStr);
};

const getWeekNumber = (d: Date): number => {
  const target = new Date(d.valueOf());
  const dayNr = (d.getDay() + 6) % 7;
  target.setDate(target.getDate() - dayNr + 3);
  const firstThursday = target.valueOf();
  target.setMonth(0, 1);
  if (target.getDay() !== 4) {
    target.setMonth(0, 1 + ((4 - target.getDay() + 7) % 7));
  }
  return 1 + Math.ceil((firstThursday - target.valueOf()) / 604800000);
};

const getWeekRangeString = (dateStr: string): string => {
  const d = parseLocalDate(dateStr);
  const day = d.getDay();
  const diffToMonday = d.getDate() - (day === 0 ? 6 : day - 1);
  const monday = new Date(d.setDate(diffToMonday));
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  
  const opt: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit', year: 'numeric' };
  return `Woche ${getWeekNumber(monday)} (${monday.toLocaleDateString('de-DE', opt)} - ${sunday.toLocaleDateString('de-DE', opt)})`;
};

const INITIAL_CONTRACT_CHECKLIST = [
  { category: 'Treppenhaus', item: 'Bodenbeläge kehren, Schmutz vor dem Wischen aufnehmen', frequency: '1x wöchentlich', selected: true },
  { category: 'Treppenhaus', item: 'Bodenbeläge feucht wischen', frequency: '1x wöchentlich', selected: true },
  { category: 'Treppenhaus', item: 'Handläufe + Geländer reinigen, Spinnenweben entfernen', frequency: '1x wöchentlich', selected: true },
  { category: 'Treppenhaus', item: 'Griffspuren Eingangstür, Außenbeleuchtung reinigen', frequency: '1x wöchentlich', selected: true },
  { category: 'Treppenhaus', item: 'Griffspuren, Aufzugskabine, Führungsschienen, Aufzugstüren reinigen', frequency: '1x wöchentlich', selected: true },
  { category: 'Treppenhaus', item: 'Reinigung der Fußleisten', frequency: '1x monatlich', selected: true },
  { category: 'Treppenhaus', item: 'Kontrolle der Beleuchtung', frequency: '1x wöchentlich', selected: true },
  { category: 'Treppenhaus', item: 'Lüften des Treppenhauses', frequency: '1x wöchentlich', selected: true },
  { category: 'Treppenhaus', item: 'Reinigung der Fensterbänke', frequency: '1x monatlich', selected: true },
  { category: 'Treppenhaus', item: 'Briefkästen und Klingeltableau feucht abwischen', frequency: '1x monatlich', selected: true },
  { category: 'Treppenhaus', item: 'Metall-Fußabtreter Hauseingang', frequency: '1x monatlich', selected: true },
  { category: 'Treppenhaus', item: 'Treppenfugen reinigen', frequency: '1x monatlich', selected: false },
  { category: 'Treppenhaus', item: 'Treppenbeleuchtung, Lampenschirme reinigen', frequency: '4x jährlich', selected: false },
  { category: 'Kellerräume', item: 'Kellergänge & Gemeinschaftsräume kehren', frequency: '1x monatlich', selected: false },
  { category: 'Kellerräume', item: 'Wasch- und Trockenräume kehren', frequency: '1x monatlich', selected: false },
  { category: 'Kellerräume', item: 'Reinigen der Kellertür (innen/außen)', frequency: '1x monatlich', selected: false },
  { category: 'Kellerräume', item: 'Spinnenweben entfernen (Keller)', frequency: '1x monatlich', selected: false },
  { category: 'Kellerräume', item: 'Kellerfenster außen reinigen', frequency: '1x monatlich', selected: false },
  { category: 'Glasreinigung', item: 'Treppenhausfenster inkl. Rahmen (beidseitig)', frequency: '4x jährlich', selected: false },
  { category: 'Glasreinigung', item: 'Vorbauten (Glasvordach), Seitenverglasung', frequency: '4x jährlich', selected: false },
  { category: 'Zusatzleistungen Innen', item: 'Reinigung der Heizkörper', frequency: '2x jährlich', selected: false },
  { category: 'Zusatzleistungen Innen', item: 'Reinigung von Lichtschaltern und Steckdosen', frequency: '1x monatlich', selected: false },
  { category: 'Außenbereich', item: 'Kehren der Außenwege', frequency: '1x wöchentlich', selected: false },
  { category: 'Außenbereich', item: 'Reinigung des Müllplatzes', frequency: '1x wöchentlich', selected: false },
  { category: 'Außenbereich', item: 'Entfernung von Unkraut', frequency: 'Nach Bedarf', selected: false },
  { category: 'Außenbereich', item: 'Laubbeseitigung', frequency: 'Saisonal', selected: false },
];

// Helper function to render text in jsPDF that is justified but leaves the last line left-aligned.
const renderJustifiedParagraph = (
  doc: any,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) => {
  const paragraphs = text.split('\n');
  let currentY = y;
  
  paragraphs.forEach((para, paraIndex) => {
    const trimmed = para.trim();
    if (!trimmed) {
      if (paraIndex < paragraphs.length - 1) {
        currentY += lineHeight;
      }
      return;
    }
    
    const lines = doc.splitTextToSize(trimmed, maxWidth);
    lines.forEach((line: string, lineIndex: number) => {
      const isLastLine = lineIndex === lines.length - 1;
      const cleanLine = line.trim();
      
      if (!cleanLine) {
        currentY += lineHeight;
        return;
      }

      if (isLastLine) {
        doc.text(cleanLine, x, currentY);
      } else {
        const words = cleanLine.split(/\s+/);
        if (words.length <= 1) {
          doc.text(cleanLine, x, currentY);
        } else {
          // Calculate total width of all individual words
          let totalWordsWidth = 0;
          words.forEach(word => {
            totalWordsWidth += doc.getTextWidth(word);
          });
          
          const remainingSpace = maxWidth - totalWordsWidth;
          const gapWidth = remainingSpace / (words.length - 1);
          const normalSpaceWidth = doc.getTextWidth(' ');
          
          // Safeguard: if the gap is too wide (over 2.2x normal space) or we have fewer than 3 words,
          // draw normally to prevent ugly visual stretch.
          if (gapWidth > normalSpaceWidth * 2.2 || words.length < 3) {
            doc.text(cleanLine, x, currentY);
          } else {
            let currentX = x;
            words.forEach((word) => {
              doc.text(word, currentX, currentY);
              currentX += doc.getTextWidth(word) + gapWidth;
            });
          }
        }
      }
      currentY += lineHeight;
    });
  });
  
  return currentY;
};

const loadImageBase64 = (url: string): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          const dataURL = canvas.toDataURL('image/jpeg');
          resolve(dataURL);
        } else {
          resolve('');
        }
      } catch (e) {
        console.error("CORS / Canvas error:", e);
        resolve('');
      }
    };
    img.onerror = () => {
      console.warn("Load image error for url:", url);
      resolve('');
    };
    img.src = url;
  });
};

export default function AdminPortal() {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('admin_auth') === 'true');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [clients, setClients] = useState<any[]>([]);
  const [selectedQrInvoice, setSelectedQrInvoice] = useState<any | null>(null);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');

  const handleShowQrCode = async (inv: any) => {
    try {
      const pType = inv.payment_type || inv.paymentType || 'standard';
      const isPrivate = pType === 'private';

      let bank = settings.bank_name || COMPANY_INFO.bankName;
      let owner = settings.company_name || COMPANY_INFO.name;
      let iban = settings.iban || COMPANY_INFO.iban;
      let bic = settings.bic || COMPANY_INFO.bic;

      if (pType === 'klarna') {
        bank = "Klarna Bank";
        owner = "Nicholas Vianello";
        iban = "DE45 1001 0300 2318 5821 58";
        bic = "KLRNDEBE";
      } else if (pType === 'wise') {
        bank = "Wise Bank";
        owner = "Thayara Soares Ferreira";
        iban = "BE47 9674 4135 1780";
        bic = "TRWIBEB1XXX";
      } else if (pType === 'wise_adelma') {
        bank = "Wise Bank";
        owner = "Adelma Soares Teixeira";
        iban = "BE26 9051 5305 8529";
        bic = "TRWIBEB1XXX";
      } else {
        bank = "DKB BANK";
        owner = "Nicholas Vianello";
        iban = "DE03 1203 0000 1082 6412 32";
        bic = "BYLADEM1001";
      }
      if (isPrivate) owner = "Thayara Soares Ferreira";

      const cleanIban = iban.replace(/\s+/g, "");
      const cleanBic = bic ? bic.replace(/\s+/g, "") : "";
      const cleanAmount = inv.amount ? parseFloat(inv.amount).toFixed(2) : "0.00";
      const invNum = inv.invoice_number || inv.invoiceNumber || String(inv.id);
      const clientName = inv.client_name || inv.clientName || "Kunde";
      const refText = `Rechnung ${invNum} ${clientName}`.substring(0, 140);

      const qrText = [
        "BCD",
        "002",
        "1",
        "SCT",
        cleanBic,
        owner.substring(0, 70),
        cleanIban,
        `EUR${cleanAmount}`,
        "",
        "",
        refText,
        ""
      ].join("\n");

      const dataUrl = await QRCode.toDataURL(qrText, { margin: 2, width: 256 });
      setQrCodeDataUrl(dataUrl);
      setSelectedQrInvoice({
        ...inv,
        bank,
        owner,
        iban,
        bic,
        qrText
      });
    } catch (err) {
      console.error("Failed to generate QR-Code:", err);
    }
  };

  const handleDownloadQrCode = async (inv: any) => {
    try {
      const pType = inv.payment_type || inv.paymentType || 'standard';
      const isPrivate = pType === 'private';

      let bank = settings.bank_name || COMPANY_INFO.bankName;
      let owner = settings.company_name || COMPANY_INFO.name;
      let iban = settings.iban || COMPANY_INFO.iban;
      let bic = settings.bic || COMPANY_INFO.bic;

      if (pType === 'klarna') {
        bank = "Klarna Bank";
        owner = "Nicholas Vianello";
        iban = "DE45 1001 0300 2318 5821 58";
        bic = "KLRNDEBE";
      } else if (pType === 'wise') {
        bank = "Wise Bank";
        owner = "Thayara Soares Ferreira";
        iban = "BE47 9674 4135 1780";
        bic = "TRWIBEB1XXX";
      } else if (pType === 'wise_adelma') {
        bank = "Wise Bank";
        owner = "Adelma Soares Teixeira";
        iban = "BE26 9051 5305 8529";
        bic = "TRWIBEB1XXX";
      } else {
        bank = "DKB BANK";
        owner = "Nicholas Vianello";
        iban = "DE03 1203 0000 1082 6412 32";
        bic = "BYLADEM1001";
      }
      if (isPrivate) owner = "Thayara Soares Ferreira";

      const cleanIban = iban.replace(/\s+/g, "");
      const cleanBic = bic ? bic.replace(/\s+/g, "") : "";
      const cleanAmount = inv.amount ? parseFloat(inv.amount).toFixed(2) : "0.00";
      const invNum = inv.invoice_number || inv.invoiceNumber || String(inv.id);
      const clientName = inv.client_name || inv.clientName || "Kunde";
      const refText = `Rechnung ${invNum} ${clientName}`.substring(0, 140);

      const qrText = [
        "BCD",
        "002",
        "1",
        "SCT",
        cleanBic,
        owner.substring(0, 70),
        cleanIban,
        `EUR${cleanAmount}`,
        "",
        "",
        refText,
        ""
      ].join("\n");

      const dataUrl = await QRCode.toDataURL(qrText, { margin: 2, width: 512 });
      
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `sepa-qrcode-${invNum}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error("Failed to download QR-Code:", err);
    }
  };
  const [appointments, setAppointments] = useState<any[]>([]);

  // States for Customer Internal Scheduling (Admin Side)
  const [customerAppointments, setCustomerAppointments] = useState<any[]>([]);

  const getCombinedAppointments = () => {
    const combined: any[] = [];
    
    // Process standard appointments
    appointments.forEach(app => {
      combined.push({
        id: app.id,
        dbId: app.id,
        date: app.date,
        time: app.time || '00:00',
        clientName: app.client_name || app.client_name_db || 'Kunde',
        clientEmail: app.client_email || '',
        clientPhone: app.client_phone || '',
        serviceType: app.package_id ? `Paket ${app.package_id}` : 'Besichtigung',
        notes: app.notes || '',
        status: app.status || 'pending',
        type: 'standard',
        raw: app
      });
    });

    // Process customer appointments (from Kalender Kundenbereich)
    customerAppointments.forEach(app => {
      combined.push({
        id: app.id,
        dbId: app.id,
        date: app.date,
        time: app.startTime || '00:00',
        clientName: app.customerName || 'Kunde',
        clientEmail: app.customerEmail || '',
        clientPhone: '',
        serviceType: app.serviceType || 'Reinigung',
        notes: app.notes || '',
        status: app.status === 'Bestätigt' ? 'confirmed' : app.status === 'Abgelehnt' ? 'cancelled' : app.status === 'Erledigt' ? 'completed' : 'pending',
        rawStatus: app.status,
        type: 'customer',
        raw: app
      });
    });

    // Sort by date descending (newest/most recent first), then by time descending
    return combined.sort((a, b) => {
      const getTimestamp = (dateStr: any, timeStr?: string) => {
        if (!dateStr) return 0;
        let s = String(dateStr).trim();
        // If format is DD.MM.YYYY, convert to YYYY-MM-DD
        if (/^\d{2}\.\d{2}\.\d{4}$/.test(s)) {
          const parts = s.split('.');
          s = `${parts[2]}-${parts[1]}-${parts[0]}`;
        }
        const time = (timeStr || '00:00').trim();
        const d = new Date(`${s}T${time}`);
        return isNaN(d.getTime()) ? 0 : d.getTime();
      };

      const tA = getTimestamp(a.date, a.time);
      const tB = getTimestamp(b.date, b.time);
      return tB - tA; // descending
    });
  };
  const [custAppFilterStatus, setCustAppFilterStatus] = useState<string>('all');
  const [custAppFilterClient, setCustAppFilterClient] = useState<string>('all');
  const [custAppFilterService, setCustAppFilterService] = useState<string>('all');
  const [custAppFilterViewType, setCustAppFilterViewType] = useState<'month' | 'week' | 'day' | 'list'>('list');
  const [custAppSelectedDate, setCustAppSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);

  const getFilteredCustApps = () => {
    const list = customerAppointments.filter(app => {
      const matchesStatus = custAppFilterStatus === 'all' || app.status === custAppFilterStatus;
      const matchesClient = custAppFilterClient === 'all' || app.customerId === custAppFilterClient;
      const matchesService = custAppFilterService === 'all' || app.serviceType === custAppFilterService;
      
      if (custAppFilterViewType === 'day') {
        return matchesStatus && matchesClient && matchesService && app.date === custAppSelectedDate;
      } else if (custAppFilterViewType === 'week') {
        const sel = parseLocalDate(custAppSelectedDate);
        const startOfWeek = new Date(sel);
        startOfWeek.setDate(sel.getDate() - (sel.getDay() === 0 ? 6 : sel.getDay() - 1));
        startOfWeek.setHours(0,0,0,0);
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23,59,59,999);
        
        const appDate = parseLocalDate(app.date);
        return matchesStatus && matchesClient && matchesService && appDate >= startOfWeek && appDate <= endOfWeek;
      }
      return matchesStatus && matchesClient && matchesService;
    });

    return [...list].sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.startTime || '00:00'}`);
      const dateB = new Date(`${b.date}T${b.startTime || '00:00'}`);
      return dateB.getTime() - dateA.getTime();
    });
  };

  const handleExportAppointmentsPDF = () => {
    const appsToExport = getFilteredCustApps();
    if (appsToExport.length === 0) {
      alert("Keine Termine zum Exportieren vorhanden.");
      return;
    }

    const doc = new jsPDF();
    
    // Styling constants
    const brandBlue: [number, number, number] = [0, 119, 255];
    const brandDark: [number, number, number] = [15, 23, 42];
    const brandGray: [number, number, number] = [100, 116, 139];
    const borderGray: [number, number, number] = [226, 232, 240];

    // Top Accent Bar
    doc.setFillColor(brandBlue[0], brandBlue[1], brandBlue[2]);
    doc.rect(0, 0, 210, 15, 'F');

    // Add Logo
    try {
      doc.addImage(COMPANY_INFO.logo, 'PNG', 20, 18, 45, 18);
    } catch (e) {
      console.error("Logo could not be added", e);
    }

    // Company Header Info Right Aligned
    doc.setFontSize(14);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.setFont("helvetica", "bold");
    doc.text(settings.company_name || COMPANY_INFO.name, 190, 30, { align: 'right' });
    
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.text(settings.company_address || COMPANY_INFO.address, 190, 35, { align: 'right' });
    doc.text(`${settings.company_phone || COMPANY_INFO.phone} | ${settings.company_email || COMPANY_INFO.email}`, 190, 39, { align: 'right' });

    // Divider line
    doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
    doc.line(20, 50, 190, 50);

    // Title / Header
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.text("KUNDENKALENDER", 20, 68);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    const dateRangeStr = custAppFilterViewType === 'list' 
      ? 'Gesamte Liste' 
      : custAppFilterViewType === 'week' 
      ? `Woche von ${custAppSelectedDate}` 
      : `Monat von ${custAppSelectedDate}`;
    doc.text(`Exportierte Termine - ${dateRangeStr}`, 20, 75);

    // Build table rows
    const tableRows = appsToExport.map((app, index) => {
      const formattedDate = parseLocalDate(app.date).toLocaleDateString('de-DE', {
        weekday: 'short',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
      const timeStr = `${app.startTime || '--:--'} Uhr`;
      const durationStr = `${app.durationHours || 3} Std.`;
      
      return [
        (index + 1).toString(),
        `${formattedDate}\n${timeStr}`,
        app.customerName || 'Kein Name',
        `${app.serviceType || 'Reinigung'}\n(${durationStr})`,
        app.objectAddress || 'Keine Adresse',
        app.notes || '-',
        app.status || 'Ausstehend'
      ];
    });

    autoTable(doc, {
      startY: 82,
      head: [['Pos.', 'Datum & Zeit', 'Kunde', 'Leistung', 'Adresse', 'Zusatzinfos', 'Status']],
      body: tableRows,
      theme: 'grid',
      headStyles: { fillColor: brandDark, textColor: [255, 255, 255], fontStyle: 'bold', halign: 'left', fontSize: 9 },
      styles: { fontSize: 8, cellPadding: 3, lineColor: [220, 225, 230], font: 'helvetica' },
      columnStyles: {
        0: { halign: 'center', cellWidth: 10 },
        1: { fontStyle: 'bold', cellWidth: 32 },
        2: { fontStyle: 'bold', cellWidth: 35 },
        3: { cellWidth: 30 },
        4: { cellWidth: 42 },
        5: { cellWidth: 32 },
        6: { halign: 'center', cellWidth: 19 }
      },
      margin: { left: 5, right: 5 }
    });

    // Add Footer with Page Numbers
    const pageCount = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(180, 180, 180);
      doc.text(`${settings.company_name || COMPANY_INFO.name} | Schellingstr. 12, 07548 Gera | Seite ${i} von ${pageCount}`, 105, 292, { align: 'center' });
    }

    doc.save(`Kundenkalender_Export_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const handlePrintAppointments = () => {
    const appsToPrint = getFilteredCustApps();
    if (appsToPrint.length === 0) {
      alert("Keine Termine zum Drucken vorhanden.");
      return;
    }

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert("Bitte erlauben Sie Popups für diesen Druckvorgang.");
      return;
    }

    const dateRangeStr = custAppFilterViewType === 'list' 
      ? 'Gesamte Liste' 
      : custAppFilterViewType === 'week' 
      ? `Woche von ${custAppSelectedDate}` 
      : `Monat von ${custAppSelectedDate}`;

    let lastWeekRangeStr = '';
    let rowsHtml = '';
    
    appsToPrint.forEach((app, index) => {
      const formattedDate = parseLocalDate(app.date).toLocaleDateString('de-DE', {
        weekday: 'short',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
      
      const currentWeekRangeStr = getWeekRangeString(app.date);
      if (currentWeekRangeStr !== lastWeekRangeStr) {
        lastWeekRangeStr = currentWeekRangeStr;
        rowsHtml += `
          <tr class="week-header-row">
            <td colspan="7" style="background-color: #f1f5f9; color: #1e3a8a; font-weight: 800; font-size: 13px; padding: 10px; border: 1px solid #cbd5e1;">
              📅 ${currentWeekRangeStr}
            </td>
          </tr>
        `;
      }
      
      rowsHtml += `
        <tr>
          <td style="text-align: center; vertical-align: middle;">${index + 1}</td>
          <td><strong>${formattedDate}</strong><br><span style="color: #2563eb; font-weight: bold; font-family: monospace;">${app.startTime || '--:--'} Uhr</span></td>
          <td><strong>${app.customerName || 'Kein Name'}</strong><br><span style="font-size: 11px; color: #64748b;">${app.customerEmail || ''}</span></td>
          <td><strong>${app.serviceType || 'Reinigung'}</strong><br><span style="font-size: 11px; color: #64748b;">⏱️ ${app.durationHours || 3} Std.</span></td>
          <td>${app.objectAddress || 'Keine Adresse'}</td>
          <td style="font-style: italic; color: #475569;">${app.notes ? '"' + app.notes + '"' : '-'}</td>
          <td style="text-align: center; vertical-align: middle;"><span style="font-size: 11px; font-weight: bold; text-transform: uppercase;">${app.status || 'Ausstehend'}</span></td>
        </tr>
      `;
    });

    printWindow.document.write(`
      <html>
        <head>
          <title>Kundenkalender Termine</title>
          <style>
            body {
              font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
              color: #1e293b;
              margin: 30px;
              line-height: 1.4;
            }
            h1 {
              font-size: 24px;
              color: #0f172a;
              margin-bottom: 5px;
            }
            p.meta {
              font-size: 13px;
              color: #64748b;
              margin-top: 0;
              margin-bottom: 25px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 15px;
            }
            th {
              background-color: #0f172a;
              color: white;
              font-size: 11px;
              text-transform: uppercase;
              letter-spacing: 0.05em;
              padding: 10px;
              text-align: left;
              border: 1px solid #cbd5e1;
            }
            td {
              padding: 12px 10px;
              font-size: 12px;
              border: 1px solid #e2e8f0;
              vertical-align: top;
            }
            tr.week-header-row td {
              background-color: #f1f5f9 !important;
            }
            tr:nth-child(even) td {
              background-color: #f8fafc;
            }
            @media print {
              body { margin: 15px; }
              button { display: none; }
            }
          </style>
        </head>
        <body>
          <h1>Kundenkalender Termine</h1>
          <p class="meta">Gedruckt am: ${new Date().toLocaleDateString('de-DE')} | Zeitraum: ${dateRangeStr}</p>
          <table>
            <thead>
              <tr>
                <th style="width: 4%; text-align: center;">Pos.</th>
                <th style="width: 16%;">Datum & Zeit</th>
                <th style="width: 18%;">Kunde</th>
                <th style="width: 15%;">Leistung</th>
                <th style="width: 25%;">Adresse</th>
                <th style="width: 14%;">Zusatzinfos</th>
                <th style="width: 8%; text-align: center;">Status</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // For manual appointment creation/editing modal
  const [isCustAppModalOpen, setIsCustAppModalOpen] = useState(false);
  const [custAppModalAction, setCustAppModalAction] = useState<'create' | 'edit'>('create');
  const [custAppSelectedApp, setCustAppSelectedApp] = useState<any>(null);

  // Manual Creation/Editing Form State
  const [custAppFormClientId, setCustAppFormClientId] = useState('');
  const [custAppFormServiceType, setCustAppFormServiceType] = useState('Unterhaltsreinigung');
  const [custAppFormDate, setCustAppFormDate] = useState('');
  const [custAppFormStartTime, setCustAppFormStartTime] = useState('');
  const [custAppFormDuration, setCustAppFormDuration] = useState(3);
  const [custAppFormDurationText, setCustAppFormDurationText] = useState('');
  const [custAppFormNotes, setCustAppFormNotes] = useState('');
  const [custAppFormStatus, setCustAppFormStatus] = useState('Bestätigt');

  const [invoices, setInvoices] = useState<any[]>([]);
  const [contracts, setContracts] = useState<any[]>([]);
  const [privateContracts, setPrivateContracts] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [quotes, setQuotes] = useState<any[]>([]);
  const [quoteToCancel, setQuoteToCancel] = useState<any>(null);
  const [quoteToDelete, setQuoteToDelete] = useState<any>(null);
  const [customerLetters, setCustomerLetters] = useState<any[]>([]);
  const [letterToDelete, setLetterToDelete] = useState<any>(null);
  const [customerLetterForm, setCustomerLetterForm] = useState({
    id: '',
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    address: '',
    zipCity: '',
    docNumber: `KS-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`,
    date: new Date().toISOString().split('T')[0],
    subject: '',
    message: '',
    showCompanyDetails: true,
    signatureName: 'Thayara Soares Ferreira',
    signatureTitle: 'Geschäftsführung'
  });
  const [contactMessages, setContactMessages] = useState<any[]>([]);
  const [viewingReport, setViewingReport] = useState<any>(null);
  const [selectedClient, setSelectedClient] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [settings, setSettings] = useState<any>({});
  const [sharedFiles, setSharedFiles] = useState<any[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [docComment, setDocComment] = useState('');
  const [docClientId, setDocClientId] = useState('');
  const [docFile, setDocFile] = useState<File | null>(null);
  const [isSendingPortalAccess, setIsSendingPortalAccess] = useState(false);
  const [isEditingClient, setIsEditingClient] = useState(false);
  const [isEditingSupplier, setIsEditingSupplier] = useState(false);
  const [editClientForm, setEditClientForm] = useState<any>(null);
  const [editSupplierForm, setEditSupplierForm] = useState<any>(null);
  const [galleryItems, setGalleryItems] = useState<any[]>([]);
  const [serviceAreas, setServiceAreas] = useState<any[]>([]);
  const [galleryForm, setGalleryForm] = useState({ title: '', description: '', category: 'Treppenhausreinigung' });
  const [serviceAreaForm, setServiceAreaForm] = useState({ city: '', neighborhoods: '' });
  const [beforeImage, setBeforeImage] = useState<File | null>(null);
  const [afterImage, setAfterImage] = useState<File | null>(null);

  // Footer Gallery state
  const [footerGalleryItems, setFooterGalleryItems] = useState<any[]>([]);
  const [footerGalleryForm, setFooterGalleryForm] = useState({ title: '', description: '' });
  const [footerGalleryMedia, setFooterGalleryMedia] = useState<File | null>(null);
  const [isFooterGalleryUploading, setIsFooterGalleryUploading] = useState(false);

  // Video Gallery state
  const [videoItems, setVideoItems] = useState<any[]>([]);
  const [videoForm, setVideoForm] = useState({ title: '', description: '', externalUrl: '' });
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [isVideoUploading, setIsVideoUploading] = useState(false);

  // Authenticated fetch helper
  const authFetch = async (url: string, options: any = {}) => {
    try {
      const data = await fetchAPI(url, options);
      return {
        ok: true,
        json: async () => data,
        status: 200
      };
    } catch (error: any) {
      console.error(`AuthFetch Error [${url}]:`, error);
      // Return a failed response if possible, or rethrow
      // Most of this file's code expects it to throw if fetch fails, 
      // or checks res.ok if it returns. Since fetchAPI throws on !ok,
      // we'll let it throw so it hits the try-catch blocks in the callers.
      throw error;
    }
  };

  // Operational Module States
  const [buildings, setBuildings] = useState<any[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [weeklySchedule, setWeeklySchedule] = useState<any>({
    monday: [], tuesday: [], wednesday: [], thursday: [], friday: []
  });
  const [visits, setVisits] = useState<any[]>([]);
  const [isSavingBuilding, setIsSavingBuilding] = useState(false);
  const [isSavingInventory, setIsSavingInventory] = useState(false);
  const [isSavingVisit, setIsSavingVisit] = useState(false);
  const [addingTaskToDay, setAddingTaskToDay] = useState<string | null>(null);

  // Declaration Form State
  const [declarationForm, setDeclarationForm] = useState({
    type: 'employee' as 'employee' | 'partnership' | 'owner',
    name: '',
    birthDate: '',
    address: '',
    role: '',
    startDate: new Date().toISOString().split('T')[0],
    city: 'Gera',
    date: new Date().toISOString().split('T')[0],
    customText: '',
    showCompanyDetails: true,
    steuernummer: '161/221/05432',
    docNumber: `AB-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`
  });

  // SEPA Module States
  const [sepaTab, setSepaTab] = useState<'kuendigung' | 'ermachtigung'>('kuendigung');
  const [sepaKuendigungForm, setSepaKuendigungForm] = useState({
    senderName: 'Thayara Soares Ferreira',
    senderStreet: 'Schellingstr. 12',
    senderZipCity: '07548 Gera',
    senderPhone: '01766133846',
    senderEmail: 'thayaravianello@criattussolution.com',
    recipientName: '',
    recipientContact: '',
    recipientStreet: '',
    recipientZipCity: '',
    date: new Date().toISOString().split('T')[0],
    subject: 'Kündigung der SEPA-Einzugsermächtigung',
    customerNumber: `203557 0697`,
    contractNumber: `1436263277`,
    iban: 'DE03120300001082641232',
    bic: 'BYLADEM1001',
    bankName: 'DKB',
    noLogo: false,
    anrede: 'Sehr geehrte Damen und Herren,',
    text: `hiermit widerrufe bzw. kündige ich die Ihnen erteilte SEPA-Einzugsermächtigung fristgerecht, ersatzweise zum nächstmöglichen Zeitpunkt.\n\nBitte senden Sie mir eine schriftliche Bestätigung unter Angabe des Beendigungszeitpunktes zu.`,
    greeting: 'Mit freundlichen Grüßen',
    signature: ''
  });

  const [sepaClients, setSepaClients] = useState<any[]>([]);
  const [sepaClientsLoading, setSepaClientsLoading] = useState<boolean>(false);
  const [showSepaClientModal, setShowSepaClientModal] = useState<boolean>(false);
  const [editingSepaClient, setEditingSepaClient] = useState<any>(null);
  const [sepaClientForm, setSepaClientForm] = useState({
    recipientName: '',
    recipientContact: '',
    recipientStreet: '',
    recipientZipCity: '',
    customerNumber: '',
    contractNumber: '',
    iban: '',
    bic: '',
    bankName: ''
  });

  const [sepaErmachtigungForm, setSepaErmachtigungForm] = useState({
    companyName: COMPANY_INFO.name,
    companyContact: '',
    companyStreet: COMPANY_INFO.address.split(',')[0],
    companyZipCity: COMPANY_INFO.address.split(',').slice(1).join(',').trim(),
    companyPhone: COMPANY_INFO.phone,
    companyEmail: COMPANY_INFO.email,
    creditorId: `DE98ZZZ00002${Math.floor(100000 + Math.random() * 900000)}`,
    mandateRef: `MR-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`,
    payerName: '',
    payerContact: '',
    payerStreet: '',
    payerZipCity: '',
    payerAccountHolder: '',
    payerIban: '',
    payerBic: '',
    payerBank: '',
    date: new Date().toISOString().split('T')[0],
    city: 'Gera',
    subject: 'SEPA-Lastschriftmandat / Autorisierung',
    paymentType: 'wiederkehrend' as 'wiederkehrend' | 'einmalig',
    noLogo: false,
    anrede: 'Sehr geehrte Damen und Herren,',
    text: `hiermit erteile ich die Ermächtigung, Zahlungen mittels SEPA-Lastschrift von meinem Konto einzuziehen. Zugleich weise ich mein Kreditinstitut an, die von ${COMPANY_INFO.name} auf mein Konto gezogenen Lastschriften einzulösen.\n\nHinweis: Ich kann innerhalb von acht Wochen, beginnend mit dem Belastungsdatum, die Erstattung des belasteten Betrages verlangen. Es gelten dabei die mit meinem Kreditinstitut vereinbarten Bedingungen.`,
    notes: '',
    signature: ''
  });

  const [buildingForm, setBuildingForm] = useState({
    name: '',
    buildingName: '',
    clientNumber: '',
    address: '',
    city: '',
    zip: '',
    phone: '',
    email: '',
    contactPerson: '',
    notes: '',
    status: 'active',
    frequency: '1x pro Woche',
    preferredDays: [] as string[],
    preferredTime: '',
    estimatedDuration: 60,
    assignedStaff: [] as string[],
    serviceType: 'Unterhaltsreinigung',
    checklist: [] as string[],
    accessInstructions: '',
    hasKey: false,
    priority: 'medium',
    contractStart: new Date().toISOString().split('T')[0],
    monthlyValue: 0,
    vat: 19
  });

  const [inventoryForm, setInventoryForm] = useState({
    name: '',
    category: 'Reinigungsmittel',
    unit: 'Flasche',
    currentQuantity: 0,
    minQuantity: 5,
    idealQuantity: 20,
    supplier: '',
    price: 0,
    notes: ''
  });

  const [visitForm, setVisitForm] = useState({
    buildingId: '',
    buildingName: '',
    date: new Date().toISOString().split('T')[0],
    time: '08:00',
    status: 'pending',
    assignedStaff: ['Team A'],
    duration: 60,
    notes: '',
    productsUsed: [] as string[]
  });
  
  // Form states
  const [invoiceForm, setInvoiceForm] = useState({ 
    id: null as string | null,
    invoiceNumber: `RE-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`,
    date: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'pending',
    notes: '',
    taxNote: TAX_NOTES.standard,
    isVatExempt: false,
    discount: 0,
    discountType: 'fixed' as 'fixed' | 'percent',
    items: [
      { art_nr: 'A01', description: 'Gebäudereinigung Service', quantity: 1, einheit: 'Std.', unitPrice: 0, discount: 0, total: 0 }
    ],
    customClientMode: false,
    clientName: '',
    clientAddress: '',
    clientNumber: '',
    clientEmail: ''
  });
  const [contractForm, setContractForm] = useState({
    id: null as string | null,
    contractNumber: `VT-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`,
    clientName: '',
    address: '',
    responsiblePerson: '',
    phone: '',
    email: '',
    propertyType: 'Wohnhaus',
    floors: 4,
    apartments: 11,
    packageId: 'A',
    frequency: '1x pro Woche',
    areas: {
      treppenhaus: true,
      keller: false,
      aussenbereich: false,
      muellplatz: false,
      fenster: false,
      eingangsbereich: true,
    },
    checklist: INITIAL_CONTRACT_CHECKLIST,
    customItems: [] as string[],
    monthlyPrice: 0,
    pricePerCleaning: 0,
    hourlyRate: 35,
    discount: 0,
    extraFee: 0,
    hasVAT: true,
    taxNote: TAX_NOTES.standard,
    paymentDate: 1,
    paymentMethod: 'Überweisung',
    paymentType: 'standard',
    bankName: 'DKB BANK',
    ownerName: 'Criattus Solutions Cleaner GbR',
    iban: 'DE03 1203 0000 1082 6412 32',
    bic: 'BYLADEM1001',
    duration: '12 Monate',
    noticePeriod: '1 Monat',
    startDate: new Date().toISOString().split('T')[0],
    insurance: true,
    serviceHours: 'Frei wählbar',
    notes: ''
  });

  const [customItemInput, setCustomItemInput] = useState('');
  const [isSavingContract, setIsSavingContract] = useState(false);

  const [privateContractForm, setPrivateContractForm] = useState({
    id: null as string | null,
    contractNumber: `VP-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`,
    clientName: '',
    clientEmail: '',
    clientAddress: '',
    clientPhone: '',
    clientType: 'Privathaushalt', // 'Privathaushalt', 'Ferienwohnung', 'Airbnb / BNB', 'Umzugsreinigung', 'Einmalige Reinigung', 'Regelmäßige Reinigung ohne Mindestlaufzeit'
    serviceAddress: '',
    cleaningType: 'Unterhaltsreinigung', // 'Unterhaltsreinigung', 'Grundreinigung', 'Endreinigung nach Umzug', 'Badreinigung', 'Küchenreinigung', 'Bodenreinigung', 'Fensterreinigung', 'Airbnb/BNB Reinigung', 'Sonstiges'
    frequency: 'Einmalig', // 'Einmalig', 'Wöchentlich', 'Alle zwei Wochen', 'Monatlich', 'Nach Bedarf'
    startDate: new Date().toISOString().split('T')[0],
    serviceHours: '10:00 Uhr',
    hourlyRate: 35,
    hasVAT: true,
    vatRate: '19%',
    isVatExempt: false,
    monthlyPrice: 0,
    notes: '',
    status: 'draft',
    hasWiderruf: true,
    termsAccepted: false,
    selectedBankAccount: 'Klarna',
    showCustomerEmail: true,
    paymentTerm: 'same_day',
    individualPaymentTerm: '',
    cancellationTerm: '48_hours',
    individualCancellationTerm: '',
    billingType: 'monthly_fixed', // 'monthly_fixed' | 'hourly_demand' | 'cleaning_demand'
    taxTreatment: 'standard', // 'standard' | 'exempt' | 'reverse_charge' | 'individual'
    customTaxFormulation: '',
    openCollaboration: false,
    includedParagraphs: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19']
  });
  const [isSavingPrivateContract, setIsSavingPrivateContract] = useState(false);
  const [selectedPrivateClientId, setSelectedPrivateClientId] = useState<string>('new');
  const [clientSearchQuery, setClientSearchQuery] = useState<string>('');

  const calculateInvoiceTotals = (items: any[], isVatExempt: boolean, discount: number = 0, discountType: 'fixed' | 'percent' = 'fixed') => {
    const parseSafe = (v: any) => {
      if (typeof v === 'number') return v;
      if (!v) return 0;
      let s = String(v).replace('€', '').trim();
      s = s.replace(/\./g, '').replace(',', '.');
      const n = parseFloat(s);
      return isNaN(n) ? 0 : n;
    };

    const subtotal = (items || []).reduce((sum, item) => {
      const q = parseSafe(item.quantity);
      const p = parseSafe(item.unit_price || item.unitPrice);
      const d = parseSafe(item.discount || item.discountPercent); // item-level discount (%)
      const itemTotal = (q * p) * (1 - (d / 100));
      return sum + itemTotal;
    }, 0);

    const discountVal = parseSafe(discount);
    const calculatedDiscount = discountType === 'percent' ? (subtotal * (discountVal / 100)) : discountVal;
    
    const netAmount = subtotal - calculatedDiscount;
    const vatTotal = isVatExempt ? 0 : netAmount * 0.19;
    const amount = netAmount + vatTotal;
    
    return { subtotal, discount: calculatedDiscount, netAmount, vatTotal, amount };
  };

  const handleExportData = () => {
    let dataToExport: any[] = [];
    let filename = `export_${activeTab}_${new Date().toISOString().split('T')[0]}.csv`;

    switch (activeTab) {
      case 'dashboard':
        dataToExport = clients;
        filename = `all_clients_${new Date().toISOString().split('T')[0]}.csv`;
        break;
      case 'invoices':
        dataToExport = invoices;
        break;
      case 'ops_buildings':
        dataToExport = buildings;
        break;
      case 'ops_inventory':
        dataToExport = inventory;
        break;
      case 'sepa':
        alert("Export not available for SEPA tools yet.");
        return;
      case 'settings':
        alert("Export not available for settings.");
        return;
      default:
        // Try to match other tabs if any
        if (activeTab === 'ops_dashboard') dataToExport = buildings;
        else dataToExport = clients;
    }

    if (!dataToExport || dataToExport.length === 0) {
      alert("No data available to export for this section.");
      return;
    }

    // Filter out complex objects or flatten them
    const firstItem = dataToExport[0];
    const headers = Object.keys(firstItem).filter(key => {
      const val = firstItem[key];
      return typeof val !== 'object' || val === null || val instanceof Date;
    });
    
    const csvContent = [
      headers.join(','),
      ...dataToExport.map(row => 
        headers.map(header => {
          const val = row[header];
          if (val === null || val === undefined) return '';
          // Handle dates if they are Firestore timestamps or objects
          if (val && typeof val === 'object' && val.toDate) return `"${val.toDate().toISOString()}"`;
          return typeof val === 'string' ? `"${val.replace(/"/g, '""')}"` : val;
        }).join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const [clientRegForm, setClientRegForm] = useState({ 
    name: '', 
    email: '', 
    phone: '', 
    address: '', 
    clientType: 'private'
  });

  const [quoteForm, setQuoteForm] = useState(() => {
    const savedChecklist = localStorage.getItem('quote_checklist');
    const savedCustomItems = localStorage.getItem('quote_custom_items');
    
    return {
      id: null as string | null,
      quoteNumber: `AN-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString().split('T')[0],
      clientName: '',
      clientCompany: '',
      clientAddress: '',
      clientEmail: '',
      clientPhone: '',
      cleaningType: 'Unterhaltsreinigung',
      frequency: '1x pro Woche',
      taxNote: TAX_NOTES.standard,
      items: [
        { description: 'Gebäudereinigung Service', quantity: 1, unitPrice: 0, total: 0 }
      ],
      checklist: savedChecklist ? JSON.parse(savedChecklist) : INITIAL_CONTRACT_CHECKLIST.map(item => ({ ...item, selected: false })),
      customItems: savedCustomItems ? JSON.parse(savedCustomItems) : [] as string[],
      notes: '',
      discount: 0,
      discountType: 'fixed' as 'fixed' | 'percent',
      isVatExempt: false
    };
  });

  useEffect(() => {
    localStorage.setItem('quote_checklist', JSON.stringify(quoteForm.checklist));
    localStorage.setItem('quote_custom_items', JSON.stringify(quoteForm.customItems));
  }, [quoteForm.checklist, quoteForm.customItems]);
  const [reportForm, setReportForm] = useState({ 
    appointmentId: '', 
    notes: '', 
    checklist: [
      // Paket A
      { name: 'Treppenstufen gefegt & gewischt', completed: true },
      { name: 'Handläufe & Geländer gereinigt', completed: true },
      { name: 'Spinnweben entfernt', completed: true },
      { name: 'Fußleisten gereinigt', completed: true },
      { name: 'Beleuchtung kontrolliert', completed: true },
      { name: 'Treppenhaus gelüftet', completed: true },
      // Paket B
      { name: 'Fensterbänke abgewischt', completed: true },
      { name: 'Hauseingangstür gereinigt', completed: true },
      { name: 'Briefkastenanlage gesäubert', completed: true },
      { name: 'Klingel- & Sprechanlage gereinigt', completed: true },
      { name: 'Schmutzfangmatten gereinigt', completed: true },
      // Paket C
      { name: 'Treppenhausfenster (beidseitig)', completed: true },
      { name: 'Heizkörper im Treppenhaus', completed: true },
      { name: 'Lichtschalter & Steckdosen', completed: true },
      { name: 'Keller- & Gemeinschaftstüren', completed: true },
      // Paket D
      { name: 'Außenwege & Müllplatz gekehrt', completed: true },
      { name: 'Unkraut in Gehwegfugen entfernt', completed: true },
      { name: 'Laubbeseitigung', completed: true },
      { name: 'Leuchtmittel ausgetauscht', completed: true },
      { name: 'Grünanlagen gewässert', completed: true }
    ],
    media: [] as { file: File | null, description: string, comparison_type: 'before' | 'after' }[]
  });

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
    fetchSettings();
    fetchGallery();
    fetchFooterGallery();
    
    // SEPA persistence - Load saved data
    const savedKuendigung = localStorage.getItem('sepa_kuendigung_form');
    const savedErmachtigung = localStorage.getItem('sepa_ermachtigung_form');
    if (savedKuendigung) {
      try {
        setSepaKuendigungForm(JSON.parse(savedKuendigung));
      } catch (e) { console.error("Error parsing saved SEPA Kuendigung data", e); }
    }
    if (savedErmachtigung) {
      try {
        setSepaErmachtigungForm(JSON.parse(savedErmachtigung));
      } catch (e) { console.error("Error parsing saved SEPA Ermachtigung data", e); }
    }

    // Initialize mock operational data if empty
    if (buildings.length === 0) {
      setBuildings([
        { id: '1', name: 'Müller Hausverwaltung', buildingName: 'Sonnenpark A', address: 'Schellingstr. 12', city: 'Gera', zip: '07548', frequency: '1x pro Woche', estimatedDuration: 60, status: 'active', priority: 'high' },
        { id: '2', name: 'Schmidt & Co', buildingName: 'Gera Center', address: 'Marktplatz 1', city: 'Gera', zip: '07545', frequency: '2x pro Woche', estimatedDuration: 90, status: 'active', priority: 'medium' }
      ]);
    }
    if (inventory.length === 0) {
      setInventory([
        { id: '1', name: 'Allzweckreiniger', category: 'Reinigungsmittel', currentQuantity: 2, minQuantity: 5, idealQuantity: 10, unit: 'Flaschen' },
        { id: '2', name: 'Mikrofasertücher', category: 'Zubehör', currentQuantity: 15, minQuantity: 10, idealQuantity: 30, unit: 'Stück' },
        { id: '3', name: 'Bodenwischer-Bezüge', category: 'Zubehör', currentQuantity: 0, minQuantity: 5, idealQuantity: 15, unit: 'Stück' }
      ]);
    }
    if (visits.length === 0) {
      setVisits([
        { id: '1', buildingName: 'Sonnenpark A', date: new Date().toISOString().split('T')[0], time: '08:00', status: 'completed', assignedStaff: ['Team A'], duration: 65 },
        { id: '2', buildingName: 'Gera Center', date: new Date().toISOString().split('T')[0], time: '10:30', status: 'pending', assignedStaff: ['Team B'], duration: 0 }
      ]);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'contracts') {
      setContractForm(prev => ({
        ...prev,
        payment_type: 'standard',
        bankName: 'DKB BANK',
        ownerName: 'Criattus Solutions Cleaner GbR',
        iban: 'DE03 1203 0000 1082 6412 32',
        bic: 'BYLADEM1001'
      }));
    }
  }, [activeTab]);

  // SEPA persistence - Save data
  useEffect(() => {
    localStorage.setItem('sepa_kuendigung_form', JSON.stringify(sepaKuendigungForm));
  }, [sepaKuendigungForm]);

  useEffect(() => {
    localStorage.setItem('sepa_ermachtigung_form', JSON.stringify(sepaErmachtigungForm));
  }, [sepaErmachtigungForm]);

  const validateIBAN = (iban: string) => {
    const regex = /^[A-Z]{2}[0-9]{2}[A-Z0-9]{1,30}$/;
    return regex.test(iban.replace(/\s/g, '').toUpperCase());
  };

  const generateSepaKuendigungPDF = () => {
    const form = sepaKuendigungForm;
    if (!form.senderName || !form.recipientName || !form.date) {
      alert("Bitte füllen Sie alle Pflichtfelder aus (Absender, Empfänger, Datum).");
      return;
    }

    const doc = new jsPDF();
    const brandBlue: [number, number, number] = [0, 119, 255];
    const brandDark: [number, number, number] = [15, 23, 42];
    const brandGray: [number, number, number] = [100, 116, 139];
    const lightGray: [number, number, number] = [248, 250, 252];
    const borderGray: [number, number, number] = [226, 232, 240];

    const isNicholas = form.senderName && form.senderName.toLowerCase().includes("nicholas");
    const addFooter = () => {
      const pageCount = (doc as any).internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(180, 180, 180);
        const footerName = form.noLogo 
          ? (isNicholas ? "Nicholas Vianello" : "Thayara Soares Ferreira") 
          : (settings.company_name || COMPANY_INFO.name);
        const footerEmail = form.noLogo
          ? (isNicholas ? "nicholasvianello@criattussolution.com" : "thayarasoares@criattussolution.com")
          : (settings.company_email || COMPANY_INFO.email);
        doc.text(`${footerName} | ${footerEmail} | Seite ${i} von ${pageCount}`, 105, 292, { align: 'center' });
      }
    };

    // Top Accent Bar
    doc.setFillColor(brandBlue[0], brandBlue[1], brandBlue[2]);
    doc.rect(0, 0, 210, 15, 'F');

    if (!form.noLogo) {
      try {
        doc.addImage(COMPANY_INFO.logo, 'PNG', 20, 25, 30, 15);
      } catch (e) {}
    }

    doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
    doc.line(20, 50, 190, 50);

    // Title Section
    doc.setFontSize(22);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.setFont("helvetica", "bold");
    doc.text("SEPA-KÜNDIGUNG", 20, 70);

    doc.setFontSize(10);
    doc.text(`Datum: ${new Date(form.date).toLocaleDateString('de-DE')}`, 190, 70, { align: 'right' });

    // Absender (Sender) Section
    doc.setFontSize(10);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.setFont("helvetica", "bold");
    doc.text(form.senderName, 20, 85);
    
    doc.setFont("helvetica", "normal");
    doc.text(form.senderStreet, 20, 90);
    doc.text(form.senderZipCity, 20, 95);
    
    let currentY = 95;
    if (form.senderPhone) {
      currentY += 5;
      doc.text(`Tel: ${form.senderPhone}`, 20, currentY);
    }
    if (form.senderEmail) {
      currentY += 5;
      doc.text(`Email: ${form.senderEmail}`, 20, currentY);
    }

    // Empfänger (Recipient) Section
    let y = Math.max(115, currentY + 15);
    doc.setFontSize(10);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.setFont("helvetica", "bold");
    doc.text(form.recipientName, 20, y);
    
    doc.setFont("helvetica", "normal");
    if (form.recipientContact) {
      y += 5;
      doc.text(`z. Hd. ${form.recipientContact}`, 20, y);
    }
    y += 5;
    doc.text(form.recipientStreet, 20, y);
    y += 5;
    doc.text(form.recipientZipCity, 20, y);

    y += 20;
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text(form.subject, 20, y);

    y += 12;
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.text(form.anrede, 20, y);
    
    y += 8;
    const splitText = doc.splitTextToSize(form.text, 170);
    renderJustifiedParagraph(doc, form.text, 20, y, 170, 6);
    
    y += (splitText.length * 6) + 12;

    if (form.iban || form.customerNumber || form.contractNumber || form.bankName || form.bic) {
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.text("Zusatzinformationen:", 20, y);
      y += 6;
      doc.setFont("helvetica", "normal");
      if (form.customerNumber) {
        doc.text(`Kundennummer: ${form.customerNumber}`, 20, y);
        y += 5;
      }
      if (form.contractNumber) {
        doc.text(`Vertragsnummer: ${form.contractNumber}`, 20, y);
        y += 5;
      }
      if (form.bankName) {
        doc.text(`Bankname: ${form.bankName}`, 20, y);
        y += 5;
      }
      if (form.bic) {
        doc.text(`BIC: ${form.bic}`, 20, y);
        y += 5;
      }
      if (form.iban) {
        doc.text(`IBAN: ${form.iban}`, 20, y);
        y += 5;
      }
    }

    y += 15;
    doc.text(form.greeting, 20, y);
    
    y += 25;
    doc.line(20, y, 80, y);
    doc.setFontSize(8);
    doc.text("Unterschrift", 20, y + 5);

    addFooter();
    doc.save(`SEPA_Kuendigung_${form.senderName.replace(/\s+/g, '_')}.pdf`);
  };

  const generateSepaErmachtigungPDF = () => {
    const form = sepaErmachtigungForm;
    if (!form.companyName || !form.payerName || !form.payerIban || !form.date) {
      alert("Bitte füllen Sie alle Pflichtfelder aus (Firma, Zahler, IBAN, Datum).");
      return;
    }
    if (form.payerIban && !validateIBAN(form.payerIban)) {
      alert("Bitte geben Sie eine gültige IBAN ein.");
      return;
    }

    const doc = new jsPDF();
    const brandBlue: [number, number, number] = [0, 119, 255];
    const brandDark: [number, number, number] = [15, 23, 42];
    const brandGray: [number, number, number] = [100, 116, 139];
    const borderGray: [number, number, number] = [226, 232, 240];

    const isNicholas = (form.companyName && form.companyName.toLowerCase().includes("nicholas")) || (form.payerName && form.payerName.toLowerCase().includes("nicholas"));
    const addFooter = () => {
      const pageCount = (doc as any).internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(180, 180, 180);
        const footerName = form.noLogo 
          ? (isNicholas ? "Nicholas Vianello" : "Thayara Soares Ferreira") 
          : (settings.company_name || COMPANY_INFO.name);
        const footerEmail = form.noLogo
          ? (isNicholas ? "nicholasvianello@criattussolution.com" : "thayarasoares@criattussolution.com")
          : (settings.company_email || COMPANY_INFO.email);
        doc.text(`${footerName} | ${footerEmail} | Seite ${i} von ${pageCount}`, 105, 292, { align: 'center' });
      }
    };

    // Top Accent Bar
    doc.setFillColor(brandBlue[0], brandBlue[1], brandBlue[2]);
    doc.rect(0, 0, 210, 15, 'F');

    if (!form.noLogo) {
      try {
        doc.addImage(COMPANY_INFO.logo, 'PNG', 20, 25, 30, 15);
      } catch (e) {}
    }

    doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
    doc.line(20, 50, 190, 50);

    doc.setFontSize(18);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.setFont("helvetica", "bold");
    doc.text("SEPA-Lastschriftmandat", 20, 65);

    doc.setFontSize(10);
    doc.text("Gläubiger (Creditor):", 20, 80);
    doc.setFont("helvetica", "normal");
    doc.text(form.companyName, 20, 85);
    doc.text(form.companyStreet, 20, 90);
    doc.text(form.companyZipCity, 20, 95);
    if (form.creditorId) doc.text(`Gläubiger-Identifikationsnummer: ${form.creditorId}`, 20, 100);
    if (form.mandateRef) doc.text(`Mandatsreferenz: ${form.mandateRef}`, 20, 105);

    doc.setFont("helvetica", "bold");
    doc.text("Zahlungspflichtiger (Debtor):", 20, 120);
    doc.setFont("helvetica", "normal");
    doc.text(form.payerName, 20, 125);
    doc.text(form.payerStreet, 20, 130);
    doc.text(form.payerZipCity, 20, 135);

    let yLoc = 150;
    doc.setFont("helvetica", "bold");
    doc.text("Bankverbindung:", 20, yLoc);
    doc.setFont("helvetica", "normal");
    yLoc += 5;
    doc.text(`Kontoinhaber: ${form.payerAccountHolder || form.payerName}`, 20, yLoc);
    yLoc += 5;
    doc.text(`IBAN: ${form.payerIban}`, 20, yLoc);
    if (form.payerBic) {
      yLoc += 5;
      doc.text(`BIC: ${form.payerBic}`, 20, yLoc);
    }
    if (form.payerBank) {
      yLoc += 5;
      doc.text(`Kreditinstitut: ${form.payerBank}`, 20, yLoc);
    }

    yLoc += 20;
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text(form.subject, 20, yLoc);
    yLoc += 10;
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    const splitText = doc.splitTextToSize(form.text, 170);
    renderJustifiedParagraph(doc, form.text, 20, yLoc, 170, 6);
    
    yLoc += (splitText.length * 6) + 10;
    doc.text(`Zahlungsart: ${form.paymentType === 'wiederkehrend' ? 'Wiederkehrende Zahlung' : 'Einmalige Zahlung'}`, 20, yLoc);

    yLoc += 30;
    doc.text(`${form.city}, den ${new Date(form.date).toLocaleDateString('de-DE')}`, 20, yLoc);
    yLoc += 20;
    doc.line(20, yLoc, 100, yLoc);
    doc.setFontSize(8);
    doc.text("Ort, Datum und Unterschrift des Kontoinhabers", 20, yLoc + 5);

    addFooter();
    doc.save(`SEPA_Mandat_${form.payerName.replace(/\s+/g, '_')}.pdf`);
  };

  const handleSelectClientForSepa = (clientId: string) => {
    // Look first in SEPA-specific clients
    const sepaClient = sepaClients.find(c => c.id.toString() === clientId);
    if (sepaClient) {
      if (sepaTab === 'kuendigung') {
        setSepaKuendigungForm(prev => ({
          ...prev,
          recipientName: sepaClient.recipientName || '',
          recipientStreet: sepaClient.recipientStreet || '',
          recipientZipCity: sepaClient.recipientZipCity || '',
          recipientContact: sepaClient.recipientContact || '',
          customerNumber: sepaClient.customerNumber || prev.customerNumber,
          contractNumber: sepaClient.contractNumber || prev.contractNumber,
          iban: sepaClient.iban || prev.iban,
          bic: sepaClient.bic || prev.bic,
          bankName: sepaClient.bankName || prev.bankName
        }));
      } else {
        setSepaErmachtigungForm(prev => ({
          ...prev,
          payerName: sepaClient.recipientName || '',
          payerStreet: sepaClient.recipientStreet || '',
          payerZipCity: sepaClient.recipientZipCity || '',
          payerContact: sepaClient.recipientContact || '',
          payerAccountHolder: sepaClient.recipientName || '',
          payerIban: sepaClient.iban || prev.payerIban,
          payerBic: sepaClient.bic || prev.payerBic,
          payerBankName: sepaClient.bankName || prev.payerBankName
        }));
      }
      return;
    }

    // Fallback to normal clients
    const client = clients.find(c => c.id.toString() === clientId);
    if (!client) return;

    if (sepaTab === 'kuendigung') {
      setSepaKuendigungForm(prev => ({
        ...prev,
        recipientName: client.name || client.name_db || '',
        recipientStreet: client.address || '',
        recipientZipCity: `${client.zip || ''} ${client.city || ''}`.trim(),
        recipientContact: client.contactPerson || ''
      }));
    } else {
      setSepaErmachtigungForm(prev => ({
        ...prev,
        payerName: client.name || client.name_db || '',
        payerStreet: client.address || '',
        payerZipCity: `${client.zip || ''} ${client.city || ''}`.trim(),
        payerContact: client.contactPerson || '',
        payerAccountHolder: client.name || client.name_db || ''
      }));
    }
  };

  const handleSaveSepaClient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingSepaClient) {
        await api.updateSepaClient(editingSepaClient.id, sepaClientForm);
        setSepaClients(prev => prev.map(c => c.id === editingSepaClient.id ? { ...c, ...sepaClientForm } : c));
      } else {
        const res = await api.createSepaClient(sepaClientForm);
        setSepaClients(prev => [res, ...prev]);
      }
      setShowSepaClientModal(false);
      setEditingSepaClient(null);
      setSepaClientForm({
        recipientName: '',
        recipientContact: '',
        recipientStreet: '',
        recipientZipCity: '',
        customerNumber: '',
        contractNumber: '',
        iban: '',
        bic: '',
        bankName: ''
      });
    } catch (err) {
      console.error('Error saving SEPA client:', err);
      alert('Fehler beim Speichern des SEPA-Empfängers.');
    }
  };

  const handleEditSepaClient = (client: any) => {
    setEditingSepaClient(client);
    setSepaClientForm({
      recipientName: client.recipientName || '',
      recipientContact: client.recipientContact || '',
      recipientStreet: client.recipientStreet || '',
      recipientZipCity: client.recipientZipCity || '',
      customerNumber: client.customerNumber || '',
      contractNumber: client.contractNumber || '',
      iban: client.iban || '',
      bic: client.bic || '',
      bankName: client.bankName || ''
    });
    setShowSepaClientModal(true);
  };

  const handleDeleteSepaClient = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Möchten Sie diesen SEPA-Empfänger wirklich löschen?')) return;
    try {
      await api.deleteSepaClient(id);
      setSepaClients(prev => prev.filter(c => c.id !== id));
    } catch (err) {
      console.error('Error deleting SEPA client:', err);
      alert('Fehler beim Löschen des SEPA-Empfängers.');
    }
  };

  const fetchGallery = async () => {
    try {
      const res = await authFetch('/api/gallery');
      setGalleryItems(await res.json());
    } catch (err) {
      console.error(err);
    }
  };

  const fetchServiceAreas = async () => {
    try {
      const res = await authFetch('/api/service-areas');
      setServiceAreas(await res.json());
    } catch (err) {
      console.error(err);
    }
  };

  const handleGalleryUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!beforeImage || !afterImage) {
      alert('Bitte beide Bilder (Vorher & Nachher) auswählen.');
      return;
    }

    const formData = new FormData();
    formData.append('title', galleryForm.title);
    formData.append('description', galleryForm.description);
    formData.append('category', galleryForm.category);
    formData.append('before', beforeImage);
    formData.append('after', afterImage);

    setIsUploading(true);
    try {
      const res = await authFetch('/api/admin/gallery', {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        alert('Galerie-Eintrag erfolgreich erstellt!');
        setGalleryForm({ title: '', description: '', category: 'Treppenhausreinigung' });
        setBeforeImage(null);
        setAfterImage(null);
        fetchGallery();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteGalleryItem = async (id: string) => {
    if (!confirm('Eintrag wirklich löschen?')) return;
    try {
      const res = await authFetch(`/api/admin/gallery/${id}`, { method: 'DELETE' });
      if (res.ok) fetchGallery();
    } catch (err) {
      console.error(err);
    }
  };

  const fetchVideos = async () => {
    try {
      const res = await authFetch('/api/videos');
      setVideoItems(await res.json());
    } catch (err) {
      console.error(err);
    }
  };

  const handleVideoUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoFile && !videoForm.externalUrl) {
      alert('Bitte wählen Sie entweder ein Video zum Hochladen aus oder geben Sie eine externe URL ein.');
      return;
    }

    const formData = new FormData();
    formData.append('title', videoForm.title);
    formData.append('description', videoForm.description);
    formData.append('externalUrl', videoForm.externalUrl);
    if (videoFile) {
      formData.append('video', videoFile);
    }

    setIsVideoUploading(true);
    try {
      const res = await authFetch('/api/admin/videos', {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        alert('Video-Eintrag erfolgreich erstellt!');
        setVideoForm({ title: '', description: '', externalUrl: '' });
        setVideoFile(null);
        fetchVideos();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsVideoUploading(false);
    }
  };

  const handleDeleteVideoItem = async (id: string) => {
    if (!confirm('Video-Eintrag wirklich löschen?')) return;
    try {
      const res = await authFetch(`/api/admin/videos/${id}`, { method: 'DELETE' });
      if (res.ok) fetchVideos();
    } catch (err) {
      console.error(err);
    }
  };

  const fetchFooterGallery = async () => {
    try {
      const res = await authFetch('/api/footer-gallery');
      const data = await res.json();
      setFooterGalleryItems(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleFooterGalleryUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!footerGalleryMedia) {
      alert('Bitte eine Bild- oder Videodatei auswählen.');
      return;
    }

    const formData = new FormData();
    formData.append('title', footerGalleryForm.title);
    formData.append('description', footerGalleryForm.description);
    formData.append('media', footerGalleryMedia);

    setIsFooterGalleryUploading(true);
    try {
      const res = await authFetch('/api/admin/footer-gallery', {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        alert('Eintrag erfolgreich zur Footer-Galerie hinzugefügt!');
        setFooterGalleryForm({ title: '', description: '' });
        setFooterGalleryMedia(null);
        fetchFooterGallery();
      } else {
        alert('Fehler beim Hochladen.');
      }
    } catch (err) {
      console.error(err);
      alert('Fehler beim Hochladen.');
    } finally {
      setIsFooterGalleryUploading(false);
    }
  };

  const handleDeleteFooterGalleryItem = async (id: string) => {
    if (!confirm('Footer-Galerie-Eintrag wirklich löschen?')) return;
    try {
      const res = await authFetch(`/api/admin/footer-gallery/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchFooterGallery();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddServiceArea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceAreaForm.city) return;

    const neighborhoods = serviceAreaForm.neighborhoods
      .split(',')
      .map(n => n.trim())
      .filter(n => n !== '');

    try {
      const res = await authFetch('/api/admin/service-areas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          city: serviceAreaForm.city,
          neighborhoods
        })
      });
      if (res.ok) {
        setServiceAreaForm({ city: '', neighborhoods: '' });
        fetchServiceAreas();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteServiceArea = async (id: string) => {
    if (!confirm('Einsatzgebiet wirklich löschen?')) return;
    try {
      const res = await authFetch(`/api/admin/service-areas/${id}`, { method: 'DELETE' });
      if (res.ok) fetchServiceAreas();
    } catch (err) {
      console.error(err);
    }
  };

  const fetchAppointments = async () => {
    try {
      const res = await authFetch('/api/admin/appointments');
      setAppointments(await res.json());
    } catch (err) {
      console.error(err);
    }
  };

  const handleStatusUpdate = async (id: string, status: string) => {
    try {
      const res = await authFetch(`/api/admin/appointments/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        fetchAppointments();
      } else {
        const data = await res.json();
        alert('Fehler beim Aktualisieren des Status: ' + (data.error || 'Unbekannter Fehler'));
      }
    } catch (err) {
      console.error(err);
      alert('Netzwerkfehler beim Aktualisieren des Status');
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await authFetch('/api/admin/settings');
      setSettings(await res.json());
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSharedFiles = async (clientId: number) => {
    try {
      const res = await authFetch(`/api/shared-files/${clientId}`);
      setSharedFiles(await res.json());
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      if (res.ok) alert('Einstellungen gespeichert!');
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedClient || !e.target.files?.[0]) return;
    
    const file = e.target.files[0];

    // Confirmação de envio solicitada pelo usuário
    if (!confirm(`Deseja confirmar o envio do arquivo "${file.name}" para este cliente?`)) {
      e.target.value = '';
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('clientId', selectedClient.id.toString());
    formData.append('uploadedBy', 'admin');

    setIsUploading(true);
    try {
      const res = await authFetch('/api/shared-files/upload', {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        fetchSharedFiles(selectedClient.id);
        alert('Datei erfolgreich hochgeladen!');
      } else {
        alert('Fehler beim Hochladen der Datei.');
      }
    } catch (err) {
      console.error(err);
      alert('Verbindungsfehler beim Hochladen der Datei.');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleCustomDocumentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!docClientId) {
      alert('Bitte wählen Sie einen Kunden aus.');
      return;
    }
    if (!docFile) {
      alert('Bitte wählen Sie eine Datei aus.');
      return;
    }
    if (!docTitle.trim()) {
      alert('Bitte geben Sie einen Namen/Bezeichnung für das Dokument ein.');
      return;
    }

    const formData = new FormData();
    formData.append('file', docFile);
    formData.append('clientId', docClientId);
    formData.append('uploadedBy', 'admin');
    formData.append('documentTitle', docTitle.trim());
    formData.append('description', docComment.trim());

    setIsUploading(true);
    try {
      const res = await authFetch('/api/shared-files/upload', {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        if (selectedClient && selectedClient.id.toString() === docClientId.toString()) {
          fetchSharedFiles(selectedClient.id);
        }
        alert('Dokument erfolgreich hochgeladen und für den Kunden freigegeben!');
        setDocTitle('');
        setDocComment('');
        setDocFile(null);
        setDocModalOpen(false);
      } else {
        alert('Fehler beim Hochladen.');
      }
    } catch (err) {
      console.error(err);
      alert('Verbindungsfehler beim Senden des Dokuments.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    if (!confirm('Datei wirklich löschen?')) return;
    try {
      const res = await authFetch(`/api/shared-files/${fileId}`, { method: 'DELETE' });
      if (res.ok && selectedClient) fetchSharedFiles(selectedClient.id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.updateAdminClient(editClientForm.id, editClientForm);
      alert('Kunde erfolgreich aktualisiert!');
      setIsEditingClient(false);
      setEditClientForm(null);
      fetchData();
    } catch (err: any) {
      console.error(err);
      alert('Fehler: ' + (err.message || 'Unbekannter Fehler'));
    }
  };

  const handleDeleteClient = async (id: string) => {
    if (!confirm('Möchten Sie diesen Kunden wirklich löschen? Alle zugehörigen Daten gehen verloren.')) return;
    try {
      await api.deleteAdminClient(id);
      fetchData();
      if (selectedClient?.id === id) setSelectedClient(null);
    } catch (err: any) {
      console.error(err);
      alert('Fehler beim Löschen: ' + (err.message || 'Unbekannter Fehler'));
    }
  };

  const handleUpdateSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authFetch(`/api/suppliers/${editSupplierForm.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editSupplierForm)
      });
      if (res.ok) {
        alert('Lieferant erfolgreich aktualisiert!');
        setIsEditingSupplier(false);
        setEditSupplierForm(null);
        fetchData();
      } else {
        const data = await res.json();
        alert('Fehler: ' + (data.error || 'Unbekannter Fehler'));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteSupplier = async (id: string) => {
    if (!confirm('Möchten Sie diesen Lieferanten wirklich löschen?')) return;
    try {
      const res = await authFetch(`/api/suppliers/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveBuilding = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('handleSaveBuilding triggered');
    if (!buildingForm.buildingName || !buildingForm.address || !buildingForm.zip || !buildingForm.city) {
      alert('Bitte füllen Sie alle Pflichtfelder aus (Gebäudebezeichnung, Adresse, PLZ, Stadt).');
      return;
    }

    setIsSavingBuilding(true);
    try {
      const isUpdate = !!(buildingForm as any).id;
      const url = isUpdate ? `/api/admin/ops/buildings/${(buildingForm as any).id}` : '/api/admin/ops/buildings';
      const method = isUpdate ? 'PATCH' : 'POST';
      
      const res = await authFetch(url, {
        method,
        body: JSON.stringify(buildingForm)
      });
      
      if (res.ok) {
        console.log('Building saved successfully');
        alert(isUpdate ? 'Gebäude erfolgreich aktualisiert!' : 'Neues Gebäude erfolgreich registriert!');
        await fetchData();
        setSelectedClient(null);
        setBuildingForm({
          name: '', buildingName: '', clientNumber: '', address: '', city: '', zip: '',
          phone: '', email: '', contactPerson: '', notes: '', status: 'active',
          frequency: '1x pro Woche', preferredDays: [], preferredTime: '',
          estimatedDuration: 60, assignedStaff: [], serviceType: 'Unterhaltsreinigung',
          checklist: [], accessInstructions: '', hasKey: false, priority: 'medium',
          contractStart: new Date().toISOString().split('T')[0], monthlyValue: 0, vat: 19
        });
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(`Fehler beim Speichern des Gebäudes: ${errData.error || 'Serverfehler'}`);
      }
    } catch (err: any) { 
      console.error('Error saving building:', err); 
      alert(`Netzwerkfehler beim Speichern des Gebäudes: ${err.message || 'Unbekannt'}`);
    }
    finally { setIsSavingBuilding(false); }
  };

  const handleEditBuilding = (b: any) => {
    setBuildingForm({ ...b });
    setSelectedClient({ id: 'new_building' }); // Reuse modal
  };

  const handleDeleteBuilding = async (id: string) => {
    if (!confirm('Gebäude wirklich löschen?')) return;
    try {
      const res = await authFetch(`/api/admin/ops/buildings/${id}`, { method: 'DELETE' });
      if (res.ok) fetchData();
    } catch (err) { console.error(err); }
  };

  const handleSaveInventory = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('handleSaveInventory triggered');
    if (!inventoryForm.name || !inventoryForm.category) {
      alert('Bitte geben Sie einen Produktnamen und eine Kategorie an.');
      return;
    }

    setIsSavingInventory(true);
    try {
      const isUpdate = !!(inventoryForm as any).id;
      const url = isUpdate ? `/api/admin/ops/inventory/${(inventoryForm as any).id}` : '/api/admin/ops/inventory';
      const method = isUpdate ? 'PATCH' : 'POST';

      const res = await authFetch(url, {
        method,
        body: JSON.stringify(inventoryForm)
      });

      if (res.ok) {
        console.log('Inventory item saved successfully');
        alert(isUpdate ? 'Produkt erfolgreich aktualisiert!' : 'Produkt erfolgreich hinzugefügt!');
        await fetchData();
        setSelectedClient(null);
        setInventoryForm({
          name: '', category: 'Reinigungsmittel', unit: 'Flasche',
          currentQuantity: 0, minQuantity: 5, idealQuantity: 20,
          supplier: '', price: 0, notes: ''
        });
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(`Fehler beim Speichern des Produkts: ${errData.error || 'Serverfehler'}`);
      }
    } catch (err: any) { 
      console.error('Error saving inventory:', err); 
      alert(`Netzwerkfehler beim Speichern des Produkts: ${err.message || 'Unbekannt'}`);
    }
    finally { setIsSavingInventory(false); }
  };

  const handleEditInventory = (item: any) => {
    setInventoryForm({ ...item });
    setSelectedClient({ id: 'new_inventory' });
  };

  const handleDeleteInventory = async (id: string) => {
    if (!confirm('Produkt wirklich löschen?')) return;
    try {
      const res = await authFetch(`/api/admin/ops/inventory/${id}`, { method: 'DELETE' });
      if (res.ok) fetchData();
    } catch (err) { console.error(err); }
  };

  const handleUpdateInventoryQuantity = async (item: any, delta: number) => {
    const newQty = Math.max(0, (item.currentQuantity || 0) + delta);
    try {
      const res = await authFetch(`/api/admin/ops/inventory/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ currentQuantity: newQty })
      });
      if (res.ok) fetchData();
    } catch (err) { console.error(err); }
  };

  const handleSaveVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingVisit(true);
    try {
      const isUpdate = !!(visitForm as any).id;
      const url = isUpdate ? `/api/admin/ops/visits/${(visitForm as any).id}` : '/api/admin/ops/visits';
      const method = isUpdate ? 'PATCH' : 'POST';

      const res = await authFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(visitForm)
      });
      if (res.ok) {
        fetchData();
        setSelectedClient(null);
        setVisitForm({
          buildingId: '', buildingName: '', date: new Date().toISOString().split('T')[0],
          time: '08:00', status: 'pending', assignedStaff: ['Team A'],
          duration: 60, notes: '', productsUsed: []
        });
      }
    } catch (err) { console.error(err); }
    finally { setIsSavingVisit(false); }
  };

  const handleEditVisit = (v: any) => {
    setVisitForm({ ...v });
    setSelectedClient({ id: 'new_visit' });
  };

  const handleDeleteVisit = async (id: string) => {
    if (!confirm('Besuch wirklich löschen?')) return;
    try {
      const res = await authFetch(`/api/admin/ops/visits/${id}`, { method: 'DELETE' });
      if (res.ok) fetchData();
    } catch (err) { console.error(err); }
  };

  const handleRemoveFromSchedule = async (day: string, taskId: string) => {
    const newSchedule = { ...weeklySchedule };
    newSchedule[day] = newSchedule[day].filter((t: any) => t.id !== taskId);
    setWeeklySchedule(newSchedule);
    try {
      await authFetch('/api/admin/ops/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSchedule)
      });
    } catch (err) { console.error(err); }
  };

  const handleMoveInSchedule = async (fromDay: string, taskId: string, toDay: string) => {
    const newSchedule = { ...weeklySchedule };
    const task = newSchedule[fromDay].find((t: any) => t.id === taskId);
    if (!task) return;
    
    newSchedule[fromDay] = newSchedule[fromDay].filter((t: any) => t.id !== taskId);
    newSchedule[toDay].push(task);
    
    setWeeklySchedule(newSchedule);
    try {
      await authFetch('/api/admin/ops/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSchedule)
      });
    } catch (err) { console.error(err); }
  };

  const handleUpdateVisitStatus = async (id: string, status: string) => {
    try {
      const res = await authFetch(`/api/admin/ops/visits/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) fetchData();
    } catch (err) { console.error(err); }
  };

  const handleMarkAsPurchased = async (item: any) => {
    try {
      const res = await authFetch(`/api/admin/ops/inventory/${item.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ currentQuantity: item.idealQuantity })
      });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error('Error marking as purchased:', err);
    }
  };

  const handleGenerateIdealSchedule = async () => {
    // Basic logic to distribute buildings across 5 days
    const activeBuildings = buildings.filter(b => b.status === 'active');
    const newSchedule: any = { monday: [], tuesday: [], wednesday: [], thursday: [], friday: [] };
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
    
    activeBuildings.forEach((b, idx) => {
      const day = days[idx % 5];
      newSchedule[day].push({
        id: b.id,
        buildingName: b.buildingName || b.name,
        estimatedDuration: b.estimatedDuration || 60,
        assignedStaff: b.assignedStaff || ['Team A']
      });
    });
    
    setWeeklySchedule(newSchedule);
    // Save to server
    try {
      await authFetch('/api/admin/ops/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSchedule)
      });
    } catch (err) { console.error(err); }
  };

  const handleDownloadMusterPDF = (type: 'standard' | 'private' | 'wise' | 'klarna') => {
    const musterData = {
      id: 'MUSTER',
      invoice_number: `MUSTER-${type.toUpperCase()}`,
      client_name: 'Musterkunde GmbH',
      client_address: 'Musterstrasse 123, 10115 Berlin',
      date: new Date().toISOString().split('T')[0],
      due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'pending',
      items: [
        { description: 'Beispiel Leistung 1', quantity: 2, unitPrice: 50, total: 100 },
        { description: 'Anfahrtspauschale', quantity: 1, unitPrice: 25, total: 25 }
      ],
      subtotal: 125,
      net_amount: 125,
      vat_total: 23.75,
      amount: 148.75,
      payment_type: type,
      is_vat_exempt: false,
      taxNote: TAX_NOTES.standard
    };
    handleDownloadInvoicePDF(musterData);
  };

  const handleDownloadInvoicePDF = async (inv: any, upload: boolean = false, isSilent: boolean = false) => {
    try {
      const doc = new jsPDF();
      
      // Styling constants
      const brandBlue: [number, number, number] = [0, 119, 255];
      const brandDark: [number, number, number] = [15, 23, 42];
      const brandGray: [number, number, number] = [100, 116, 139];
      const lightGray: [number, number, number] = [248, 250, 252];
      const borderGray: [number, number, number] = [226, 232, 240];
      const successColor: [number, number, number] = [34, 197, 94];
      const errorColor: [number, number, number] = [239, 68, 68];
      const warningColor: [number, number, number] = [245, 158, 11];

      // Helpers for parsing and formatting
      const parseNum = (v: any) => {
        if (typeof v === 'number') return v;
        if (!v) return 0;
        let s = String(v).replace('€', '').trim();
        s = s.replace(/\./g, '').replace(',', '.');
        const n = parseFloat(s);
        return isNaN(n) ? 0 : n;
      };

      const fmt = (val: number) => val.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";

      const pType = inv.payment_type || inv.paymentType || 'standard';
      const isPrivate = pType === 'private';

      // Payment Type Specific Colors
      let accentColor = brandBlue;
      if (pType === 'private') accentColor = [71, 85, 105];

      // Top Accent Bar
      doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
      doc.rect(0, 0, 210, 15, 'F');

      // Header Brand Logo
      try {
        doc.addImage(COMPANY_INFO.logo, 'PNG', 20, 23, 40, 13);
      } catch (err) {
        console.error("Failed to add logo:", err);
      }

      // Dynamic Company Info on the Right Side
      const companyName = isPrivate ? "Thayara Soares Ferreira" : (settings.company_name || COMPANY_INFO.name);
      const companyAddress = settings.company_address || COMPANY_INFO.address;
      const companyPhone = settings.company_phone || COMPANY_INFO.phone;
      const companyEmail = isPrivate ? "thayarasoares@criattussolution.com" : (settings.company_email || COMPANY_INFO.email);
      const taxId = settings.vat_id || "DE460467960";
      const taxNum = settings.tax_number || "161/220/05562"; // Placeholder default or dynamic

      doc.setFontSize(11);
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.setFont("helvetica", "bold");
      doc.text(companyName, 190, 29, { align: 'right' });
      
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      doc.text(companyAddress, 190, 34, { align: 'right' });
      doc.text(`Tel: ${companyPhone}  |  E-Mail: ${companyEmail}`, 190, 38, { align: 'right' });
      if (!isPrivate) {
        doc.text(`St.-Nr: ${taxNum}  |  USt-IdNr: ${taxId}`, 190, 42, { align: 'right' });
      }

      // Partition Line
      doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
      doc.setLineWidth(0.4);
      doc.line(20, 48, 190, 48);

      // Window Envelope Sender Summary line (DIN 5008 standard)
      doc.setFontSize(6.5);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      const absText = isPrivate 
        ? "Abs.: Thayara Soares Ferreira | Schellingstr. 12 | 07548 Gera"
        : `Abs.: ${settings.company_name || COMPANY_INFO.name} | Schellingstr. 12 | 07548 Gera`;
      doc.text(absText, 20, 53);

      // Client / Recipient Block
      const client = clients.find(c => c.id === (inv.client_id || inv.clientId));
      const clientName = inv.client_name || inv.clientName || client?.name || "Kunde";
      const clientAddr = inv.client_address || inv.clientAddress || client?.address || "";
      const clientNumber = inv.client_number || inv.clientNumber || client?.client_number || "KD-19";

      doc.setFontSize(10);
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.setFont("helvetica", "bold");
      doc.text(clientName, 20, 60);

      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      if (clientAddr) {
        const splitAddr = doc.splitTextToSize(clientAddr, 80);
        doc.text(splitAddr, 20, 65);
      }

      // Rounded Metadata Card (on the right)
      doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
      doc.roundedRect(125, 52, 65, 42, 3, 3, 'F');
      doc.setFontSize(8);
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);

      // Invoice Number
      doc.setFont("helvetica", "bold");
      doc.text("Rechnung Nr:", 129, 60);
      doc.setFont("helvetica", "normal");
      const invNumberText = inv.invoice_number || inv.invoiceNumber || String(inv.id);
      doc.text(invNumberText, 186, 60, { align: 'right' });

      // Created Date
      doc.setFont("helvetica", "bold");
      doc.text("Datum:", 129, 67);
      doc.setFont("helvetica", "normal");
      const invDate = inv.date ? new Date(inv.date) : new Date();
      doc.text(invDate.toLocaleDateString('de-DE'), 186, 67, { align: 'right' });

      // Due Date
      doc.setFont("helvetica", "bold");
      doc.text("Fällig am:", 129, 74);
      doc.setFont("helvetica", "normal");
      const invDueDate = (inv.due_date || inv.dueDate) ? new Date(inv.due_date || inv.dueDate) : new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
      doc.text(invDueDate.toLocaleDateString('de-DE'), 186, 74, { align: 'right' });

      // Kundennummer
      doc.setFont("helvetica", "bold");
      doc.text("Kundennummer:", 129, 81);
      doc.setFont("helvetica", "normal");
      doc.text(clientNumber, 186, 81, { align: 'right' });

      // Status Tag
      const statusMap: any = { 'paid': 'BEZAHLT', 'cancelled': 'STORNIERT', 'pending': 'OFFEN' };
      const statusValue = inv.status || 'pending';
      const statusText = statusMap[statusValue] || statusValue.toUpperCase();
      const statusCol = statusValue === 'paid' ? successColor : (statusValue === 'cancelled' ? errorColor : warningColor);
      
      doc.setFillColor(statusCol[0], statusCol[1], statusCol[2], 0.1);
      doc.roundedRect(129, 85, 20, 5, 1, 1, 'F');
      doc.setFontSize(7);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(statusCol[0], statusCol[1], statusCol[2]);
      doc.text(statusText, 139, 88.5, { align: 'center' });

      // Document Title Section
      doc.setFontSize(22);
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.setFont("helvetica", "bold");
      doc.text("RECHNUNG", 20, 102);
      
      doc.setFontSize(8.5);
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      doc.setFont("helvetica", "italic");
      doc.text("Leistungsdatum entspricht dem Dokumentendatum.", 20, 108);

      // Detailed Items Table
      const items = Array.isArray(inv.items) ? inv.items : (typeof inv.items === 'string' ? JSON.parse(inv.items) : []);
      const tableData = (items && items.length > 0)
        ? items.map((item: any, idx: number) => {
            const itemArtNr = item.art_nr || item.artNr || `A${String(idx + 1).padStart(2, '0')}`;
            const itemDesc = item.description || item.name || "Leistungsbeschreibung";
            const qty = parseNum(item.quantity);
            const unit = item.einheit || item.unit || "Std.";
            const price = parseNum(item.unitPrice || item.unit_price || item.price);
            const itemDiscount = parseNum(item.discount || item.discountPercent);
            const rowTotal = (qty * price) * (1 - (itemDiscount / 100));
            
            return [
              idx + 1,
              itemArtNr,
              itemDesc,
              qty.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 2 }),
              unit,
              fmt(price),
              itemDiscount > 0 ? `${itemDiscount}%` : '0%',
              fmt(rowTotal)
            ];
          })
        : [
            [
              "1",
              "A01",
              "Gebäudenreinigung Service",
              "1,0",
              "Std.",
              fmt(parseNum(inv.amount || inv.netAmount || 0)),
              "0%",
              fmt(parseNum(inv.amount || inv.netAmount || 0))
            ]
          ];

      autoTable(doc, {
        startY: 114,
        head: [['Pos.', 'Art.-Nr.', 'Bezeichnung', 'Menge', 'Einheit', 'Preis', 'Rabatt', 'Gesamt']],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: accentColor, textColor: [255, 255, 255], fontStyle: 'bold', halign: 'center' },
        styles: { fontSize: 8, cellPadding: 2.5, lineColor: [240, 240, 240], font: 'helvetica' },
        columnStyles: {
          0: { halign: 'center', cellWidth: 10 },
          1: { halign: 'center', cellWidth: 18 },
          2: { halign: 'left', cellWidth: 65 },
          3: { halign: 'right', cellWidth: 15 },
          4: { halign: 'center', cellWidth: 15 },
          5: { halign: 'right', cellWidth: 22 },
          6: { halign: 'center', cellWidth: 12 },
          7: { halign: 'right', cellWidth: 23 }
        },
        margin: { left: 20, right: 20 }
      });

      let currentY = (doc as any).lastAutoTable.finalY + 12;

      // Ensure page fits summaries
      if (currentY > 210) { 
        doc.addPage(); 
        currentY = 25; 
      }

      // Calculations
      const subtotal = parseNum(inv.subtotal) || parseNum(inv.amount) || 0;
      const discount = parseNum(inv.discount) || 0;
      const net = parseNum(inv.net_amount || inv.netAmount) || (subtotal - discount);
      const vat = parseNum(inv.vat_total || inv.vatTotal) || 0;
      const amount = parseNum(inv.amount) || (net + vat);

      // Financial Summary Box (Right Coords)
      doc.setFillColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.roundedRect(120, currentY, 70, 48, 4, 4, 'F');
      
      doc.setFontSize(9.5);
      doc.setTextColor(220, 225, 230);
      doc.setFont("helvetica", "normal");
      doc.text("Zusammenfassung", 155, currentY + 9, { align: 'center' });
      
      doc.setDrawColor(50, 60, 75);
      doc.setLineWidth(0.3);
      doc.line(125, currentY + 13, 185, currentY + 13);

      doc.setFontSize(8);
      doc.text("Zwischensumme:", 125, currentY + 19);
      doc.text(fmt(subtotal), 185, currentY + 19, { align: 'right' });
      
      let drawOffset = 0;
      if (discount > 0) {
        doc.text("Rabatt:", 125, currentY + 25);
        doc.text(`- ${fmt(discount)}`, 185, currentY + 25, { align: 'right' });
        drawOffset = 6;
      }
      
      doc.text("Netto:", 125, currentY + 25 + drawOffset);
      doc.text(fmt(net), 185, currentY + 25 + drawOffset, { align: 'right' });
      
      const isVatExempt = inv.is_vat_exempt === true || inv.is_vat_exempt === "true" || inv.isVatExempt === true;
      if (!isVatExempt) {
        doc.text("USt 19%:", 125, currentY + 31 + drawOffset);
        doc.text(fmt(vat), 185, currentY + 31 + drawOffset, { align: 'right' });
      } else {
        doc.setFont("helvetica", "italic");
        doc.setFontSize(7);
        doc.text("Steuerfrei (Reverse Charge)", 125, currentY + 31 + drawOffset);
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
      }

      // Gross Total highlight ribbon
      doc.setFillColor(accentColor[0], accentColor[1], accentColor[2]);
      doc.rect(120, currentY + 40, 70, 8, 'F');
      doc.setFontSize(9.5);
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.text("Gesamtbetrag:", 125, currentY + 45.5);
      doc.text(fmt(amount), 185, currentY + 45.5, { align: 'right' });

      // Banker Info Box (Left Coords)
      doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
      doc.roundedRect(20, currentY, 95, 48, 3, 3, 'F');

      doc.setFontSize(8.5);
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.setFont("helvetica", "bold");
      doc.text("Zahlungsinformationen", 25, currentY + 8);

      let bank = settings.bank_name || COMPANY_INFO.bankName;
      let owner = settings.company_name || COMPANY_INFO.name;
      let iban = settings.iban || COMPANY_INFO.iban;
      let bic = settings.bic || COMPANY_INFO.bic;

      if (pType === 'klarna') { 
        bank = "Klarna Bank"; 
        owner = "Nicholas Vianello"; 
        iban = "DE45 1001 0300 2318 5821 58"; 
        bic = "KLRNDEBE"; 
      }
      else if (pType === 'wise') { 
        bank = "Wise Bank"; 
        owner = "Thayara Soares Ferreira"; 
        iban = "BE47 9674 4135 1780"; 
        bic = "TRWIBEB1XXX"; 
      }
      else if (pType === 'wise_adelma') { 
        bank = "Wise Bank"; 
        owner = "Adelma Soares Teixeira"; 
        iban = "BE26 9051 5305 8529"; 
        bic = "TRWIBEB1XXX"; 
      }
      if (isPrivate) owner = "Thayara Soares Ferreira";

      doc.setFontSize(7.5);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      doc.text("Bitte überweisen Sie den Betrag binnen 14 Tagen:", 25, currentY + 14);

      doc.setFont("helvetica", "bold");
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.text(`Zahlungsempfänger: ${owner}`, 25, currentY + 22);
      doc.text(`Kreditinstitut: ${bank}`, 25, currentY + 28);
      doc.text(`IBAN: ${iban}`, 25, currentY + 34);
      doc.text(`BIC: ${bic}`, 25, currentY + 40);

      // EPC SEPA QR-Code generation and drawing
      const hasQRCode = ['wise', 'wise_adelma', 'klarna', 'standard'].includes(pType);
      if (hasQRCode) {
        try {
          const cleanIban = iban.replace(/\s+/g, "");
          const cleanBic = bic ? bic.replace(/\s+/g, "") : "";
          const cleanAmount = inv.amount ? parseFloat(inv.amount).toFixed(2) : "0.00";
          const invNum = inv.invoice_number || inv.invoiceNumber || String(inv.id);
          const clientName = inv.client_name || inv.clientName || "Kunde";
          const refText = `Rechnung ${invNum} ${clientName}`.substring(0, 140);

          const qrText = [
            "BCD",
            "002",
            "1",
            "SCT",
            cleanBic,
            owner.substring(0, 70),
            cleanIban,
            `EUR${cleanAmount}`,
            "",
            "",
            refText,
            ""
          ].join("\n");

          const qrDataUrl = await QRCode.toDataURL(qrText, { margin: 1, width: 120 });
          doc.addImage(qrDataUrl, 'PNG', 83, currentY + 12, 28, 28);

          doc.setFontSize(6);
          doc.setFont("helvetica", "normal");
          doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
          doc.text("EPC QR-Code", 97, currentY + 43, { align: 'center' });
        } catch (qrErr) {
          console.error("Failed to generate and draw EPC QR-Code:", qrErr);
        }
      }

      currentY += 58;

      // Tax Note / Reverse Charge disclaimer
      const taxNote = inv.tax_note || inv.taxNote || (isVatExempt ? TAX_NOTES.reverse_charge : TAX_NOTES.standard);
      if (currentY > 260) {
        doc.addPage();
        currentY = 25;
      }
      doc.setFontSize(7.5);
      doc.setFont("helvetica", "italic");
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      doc.text(taxNote, 20, currentY, { align: 'left', maxWidth: 170 });

      // Clean footer loop on all pages
      const pages = (doc as any).internal.getNumberOfPages();
      for (let i = 1; i <= pages; i++) {
        doc.setPage(i);
        
        // Bottom divider
        doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
        doc.setLineWidth(0.3);
        doc.line(20, 276, 190, 276);

        doc.setFontSize(7.5);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        
        // Line 1: Basic Company Detail
        const footerLine1 = isPrivate 
          ? `Thayara Soares Ferreira | Schellingstr. 12, 07548 Gera | E-Mail: thayarasoares@criattussolution.com`
          : `${settings.company_name || COMPANY_INFO.name} | Schellingstr. 12, 07548 Gera | Tel: ${COMPANY_INFO.phone}`;
        doc.text(footerLine1, 105, 281, { align: 'center' });

        // Line 2: Bank details + Tax designations
        const bankLine = `Bank: ${bank} | IBAN: ${iban} | BIC: ${bic}`;
        const taxLine = isPrivate ? "" : ` | St.-Nr: ${taxNum} | USt-IdNr: ${taxId}`;
        const footerLine2 = `${bankLine}${taxLine}`;
        doc.text(footerLine2, 105, 285, { align: 'center' });

        // Line 3: Page count
        doc.text(`Seite ${i} von ${pages}`, 105, 289, { align: 'center' });
      }

      doc.save(`Rechnung_${inv.invoice_number || inv.invoiceNumber || inv.id}.pdf`);

      if (upload) {
        const pdfBlob = doc.output('blob');
        const pdfFile = new File([pdfBlob], `Rechnung_${inv.invoice_number || inv.invoiceNumber || inv.id}.pdf`, { type: 'application/pdf' });
        const formData = new FormData();
        formData.append('file', pdfFile);

        try {
          await authFetch(`/api/admin/invoices/${inv.id}/pdf`, {
            method: 'POST',
            body: formData
          });
          if (!isSilent) {
            alert('Rechnungs-E-Mail und PDF erfolgreich an den Kunden gesendet!');
          }
        } catch (err) {
          console.error("Failed to upload invoice PDF/send mail:", err);
          if (!isSilent) {
            alert('Rechnung gespeichert/heruntergeladen, aber E-Mail-Versand ist fehlgeschlagen.');
          }
        }
      }
    } catch (err: any) {
      console.error("PDF Generation Error:", err);
      alert(`Fehler beim Erstellen des PDFs: ${err.message || 'Unbekannter Fehler'}`);
    }
  };

  const handleDownloadHausunterlagenPDF = async () => {
    if (!selectedClient) return;
    const photos = sharedFiles.filter(f => f.file_type?.startsWith('image/'));
    if (photos.length === 0) {
      alert("Es sind keine Fotos in den Hausunterlagen vorhanden.");
      return;
    }

    try {
      const doc = new jsPDF();
      
      const brandBlue: [number, number, number] = [0, 119, 255];
      const brandDark: [number, number, number] = [15, 23, 42];
      const brandGray: [number, number, number] = [100, 116, 139];
      const borderGray: [number, number, number] = [226, 232, 240];
      const lightGray: [number, number, number] = [248, 250, 252];

      const drawPageLayout = (pageNum: number, totalPages: number) => {
        // Top Accent Bar
        doc.setFillColor(brandBlue[0], brandBlue[1], brandBlue[2]);
        doc.rect(0, 0, 210, 15, 'F');

        // Logo
        try {
          doc.addImage(COMPANY_INFO.logo, 'PNG', 20, 23, 30, 15);
        } catch (err) {
          console.error("Failed to add logo:", err);
        }

        // Company Info (Right aligned)
        doc.setFontSize(14);
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.setFont("helvetica", "bold");
        const companyName = settings.company_name || COMPANY_INFO.name;
        doc.text(companyName, 190, 28, { align: 'right' });
        
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        doc.text(settings.company_address || COMPANY_INFO.address, 190, 33, { align: 'right' });
        doc.text(`${settings.company_phone || COMPANY_INFO.phone}  |  ${settings.company_email || COMPANY_INFO.email}`, 190, 37, { align: 'right' });

        // Header divider line
        doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
        doc.line(20, 43, 190, 43);

        // Footer
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        doc.text(`${companyName} | ${settings.company_email || COMPANY_INFO.email} | Seite ${pageNum} von ${totalPages}`, 105, 288, { align: 'center' });
      };

      // We need to preload base64 for all images
      const loadedPhotos: { file: any, base64: string }[] = [];
      for (const p of photos) {
        const base64 = await loadImageBase64(p.file_path);
        // Only add if we succeeded in loading it
        if (base64) {
          loadedPhotos.push({ file: p, base64 });
        }
      }

      if (loadedPhotos.length === 0) {
        alert("Fehler beim Laden der Fotos. Bitte überprüfen Sie die Internetverbindung.");
        return;
      }

      // Calculate number of pages
      // Page 1 can contain up to 4 photos (2 rows)
      // Pages 2+ can contain up to 6 photos (3 rows)
      let totalPages = 1;
      if (loadedPhotos.length > 4) {
        const remaining = loadedPhotos.length - 4;
        totalPages += Math.ceil(remaining / 6);
      }

      let currentPage = 1;
      drawPageLayout(currentPage, totalPages);

      // Title Section (Page 1 only)
      doc.setFontSize(22);
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.setFont("helvetica", "bold");
      doc.text("HAUSUNTERLAGEN", 20, 56);
      
      doc.setFontSize(9);
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      doc.setFont("helvetica", "normal");
      doc.text("FOTODOKUMENTATION DER AUSGEFÜHRTEN REINIGUNGSARBEITEN", 20, 63);

      // Client Info Box
      doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
      doc.roundedRect(20, 68, 170, 28, 4, 4, 'F');

      doc.setFontSize(8);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      doc.text("KUNDE & OBJEKT", 25, 75);

      doc.setFontSize(10);
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.text(`Kunde: ${selectedClient.name}`, 25, 81);
      doc.text(`Adresse: ${selectedClient.address || selectedClient.city || 'Keine Adresse'}`, 25, 87);

      doc.setFontSize(8.5);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      const createdDate = new Date().toLocaleDateString('de-DE');
      doc.text(`Erstellungsdatum: ${createdDate}`, 125, 81);
      doc.text(`Kunden-Nr: ${selectedClient.client_number || 'N/A'}`, 125, 87);

      // Placement loop
      let currentY = 102;
      let col = 0; // 0 = left, 1 = right

      for (let i = 0; i < loadedPhotos.length; i++) {
        const item = loadedPhotos[i];
        
        // Page break logic
        if (currentPage === 1 && currentY + 55 > 270) {
          currentPage++;
          doc.addPage();
          drawPageLayout(currentPage, totalPages);
          currentY = 48;
          col = 0;
        } else if (currentPage > 1 && currentY + 55 > 270) {
          currentPage++;
          doc.addPage();
          drawPageLayout(currentPage, totalPages);
          currentY = 48;
          col = 0;
        }

        const colX = col === 0 ? 20 : 110;

        // Draw image
        try {
          doc.addImage(item.base64, 'JPEG', colX, currentY, 80, 50);
        } catch (imgErr) {
          console.error("Could not write image to PDF:", imgErr);
          // Red fallback box
          doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
          doc.rect(colX, currentY, 80, 50, 'F');
          doc.setFontSize(8);
          doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
          doc.text("[Bild konnte nicht geladen werden]", colX + 4, currentY + 25);
        }

        // Caption (Date)
        doc.setFontSize(8);
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        doc.setFont("helvetica", "bold");
        const uploadDate = new Date(item.file.created_at || Date.now()).toLocaleDateString('de-DE');
        doc.text(`Aufnahme vom ${uploadDate}`, colX, currentY + 54);

        // Update column & row coordinates
        if (col === 0) {
          col = 1;
        } else {
          col = 0;
          currentY += 64; // moves to next row (50 image + 4 margin + 10 padding)
        }
      }

      doc.save(`Hausunterlagen_${selectedClient.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (err: any) {
      console.error("Error creating Hausunterlagen PDF:", err);
      alert("Fehler bei der PDF-Generierung: " + err.message);
    }
  };

  const handleSaveContract = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient && !contractForm.clientName) {
      alert('Bitte wählen Sie zuerst einen Kunden aus oder geben Sie einen Namen ein.');
      return;
    }
    setIsSavingContract(true);
    try {
      const url = contractForm.id ? `/api/admin/contracts/${contractForm.id}` : '/api/admin/contracts';
      const method = contractForm.id ? 'PUT' : 'POST';
      
      const res = await authFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientId: selectedClient?.id,
          clientName: contractForm.clientName,
          clientEmail: contractForm.email,
          clientAddress: contractForm.address,
          clientResponsible: contractForm.responsiblePerson,
          clientPhone: contractForm.phone,
          propertyType: contractForm.propertyType,
          floors: contractForm.floors,
          apartments: contractForm.apartments,
          packageId: contractForm.packageId,
          frequency: contractForm.frequency,
          includedAreas: contractForm.areas,
          checklist: contractForm.checklist,
          customItems: contractForm.customItems,
          monthlyPrice: contractForm.monthlyPrice,
          pricePerCleaning: contractForm.pricePerCleaning,
          hourlyRate: contractForm.hourlyRate,
          discount: contractForm.discount,
          extraFee: contractForm.extraFee,
          hasVAT: contractForm.hasVAT,
          taxNote: contractForm.taxNote,
          paymentDay: contractForm.paymentDate,
          paymentMethod: contractForm.paymentMethod,
          bankName: contractForm.bankName,
          ownerName: contractForm.ownerName,
          iban: contractForm.iban,
          bic: contractForm.bic,
          durationMonths: parseInt(contractForm.duration),
          noticePeriod: contractForm.noticePeriod,
          startDate: contractForm.startDate,
          hasInsurance: contractForm.insurance,
          serviceHours: contractForm.serviceHours,
          notes: contractForm.notes,
          status: 'active',
          paymentType: activeTab === 'contracts_klarna' ? 'klarna' : (activeTab === 'contracts_wise' ? 'wise' : 'standard')
        })
      });
      if (res.ok) {
        let contractId = contractForm.id;
        try {
          const resData = await res.json();
          if (resData && resData.id) {
            contractId = resData.id;
          }
        } catch (e) {
          console.error("Could not parse response JSON on contract save", e);
        }

        const calculatedPaymentType = activeTab === 'contracts_klarna' ? 'klarna' : (activeTab === 'contracts_wise' ? 'wise' : 'standard');

        // Automatically generate PDF (this downloads the PDF in the browser and returns the jsPDF instance)
        const pdfData = {
          ...contractForm,
          id: contractId,
          payment_type: calculatedPaymentType
        };
        const pdfDoc = await handleGenerateContractPDF(pdfData);

        // Upload generated PDF to Cloud Storage and link it to the contract on the backend
        if (pdfDoc && contractId) {
          try {
            const pdfBlob = pdfDoc.output('blob');
            const pdfFile = new File([pdfBlob], `${contractForm.clientName || 'Vertrag'}_Reinigungsvertrag.pdf`, { type: 'application/pdf' });
            
            const formData = new FormData();
            formData.append('file', pdfFile);
            
            // Upload the PDF
            const uploadRes = await fetchAPI('/api/customer-documents/upload', {
              method: 'POST',
              body: formData
            });
            
            if (uploadRes && uploadRes.fileUrl) {
              const fileUrl = uploadRes.fileUrl;
              // Update contract record with pdfUrl
              const updateUrl = `/api/admin/contracts/${contractId}`;
              await authFetch(updateUrl, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  clientId: selectedClient?.id,
                  clientName: contractForm.clientName,
                  clientEmail: contractForm.email,
                  clientAddress: contractForm.address,
                  clientResponsible: contractForm.responsiblePerson,
                  clientPhone: contractForm.phone,
                  propertyType: contractForm.propertyType,
                  floors: contractForm.floors,
                  apartments: contractForm.apartments,
                  packageId: contractForm.packageId,
                  frequency: contractForm.frequency,
                  includedAreas: contractForm.areas,
                  checklist: contractForm.checklist,
                  customItems: contractForm.customItems,
                  monthlyPrice: contractForm.monthlyPrice,
                  pricePerCleaning: contractForm.pricePerCleaning,
                  hourlyRate: contractForm.hourlyRate,
                  discount: contractForm.discount,
                  extraFee: contractForm.extraFee,
                  hasVAT: contractForm.hasVAT,
                  taxNote: contractForm.taxNote,
                  paymentDay: contractForm.paymentDate,
                  paymentMethod: contractForm.paymentMethod,
                  bankName: contractForm.bankName,
                  ownerName: contractForm.ownerName,
                  iban: contractForm.iban,
                  bic: contractForm.bic,
                  durationMonths: parseInt(contractForm.duration),
                  noticePeriod: contractForm.noticePeriod,
                  startDate: contractForm.startDate,
                  hasInsurance: contractForm.insurance,
                  serviceHours: contractForm.serviceHours,
                  notes: contractForm.notes,
                  status: 'active',
                  paymentType: calculatedPaymentType,
                  pdfUrl: fileUrl
                })
              });
            }
          } catch (uploadErr) {
            console.error("Error uploading contract PDF automatically:", uploadErr);
          }
        }

        alert(contractForm.id ? 'Vertrag erfolgreich aktualisiert!' : 'Vertrag erfolgreich gespeichert!');
        
        // Reset form
        setContractForm({
          id: null,
          contractNumber: `VT-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`,
          clientName: '',
          address: '',
          responsiblePerson: '',
          phone: '',
          email: '',
          propertyType: 'Wohnhaus',
          floors: 4,
          apartments: 11,
          packageId: 'A',
          frequency: '1x pro Woche',
          areas: {
            treppenhaus: true,
            keller: false,
            aussenbereich: false,
            muellplatz: false,
            fenster: false,
            eingangsbereich: true,
          },
          checklist: INITIAL_CONTRACT_CHECKLIST,
          customItems: [],
          monthlyPrice: 0,
          pricePerCleaning: 0,
          hourlyRate: 35,
          discount: 0,
          extraFee: 0,
          hasVAT: true,
          taxNote: TAX_NOTES.standard,
          paymentDate: 1,
          paymentMethod: 'Überweisung',
          paymentType: 'standard',
          bankName: '',
          ownerName: '',
          iban: '',
          bic: '',
          duration: '12 Monate',
          noticePeriod: '3 Monate zum Monatsende',
          startDate: new Date().toISOString().split('T')[0],
          insurance: true,
          serviceHours: 'Mo-Fr 08:00 - 12:00 Uhr',
          notes: ''
        });
        
        fetchData();
      }
    } catch (err) {
      console.error(err);
      alert('Fehler beim Speichern do Vertrages');
    } finally {
      setIsSavingContract(false);
    }
  };

  const handleDeleteContract = async (id: string) => {
    if (!confirm('Vertrag wirklich löschen?')) return;
    try {
      const res = await authFetch(`/api/admin/contracts/${id}`, { method: 'DELETE' });
      if (res.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSavePrivateContract = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!privateContractForm.clientName) {
      alert('Bitte geben Sie den Kundennamen ein.');
      return;
    }
    if (!privateContractForm.termsAccepted) {
      alert('Bitte bestätigen Sie, dass Sie die Bedingungen gelesen haben.');
      return;
    }

    setIsSavingPrivateContract(true);
    try {
      const url = privateContractForm.id 
        ? `/api/admin/private-contracts/${privateContractForm.id}` 
        : `/api/admin/private-contracts`;
      const method = privateContractForm.id ? 'PUT' : 'POST';

      const res = await authFetch(url, {
        method,
        body: JSON.stringify(privateContractForm)
      });

      if (res.ok) {
        let contractId = privateContractForm.id;
        try {
          const resData = await res.json();
          if (resData && resData.id) {
            contractId = resData.id;
          }
        } catch (e) {
          console.error("Could not parse response JSON on private contract save", e);
        }

        // Automatically generate PDF
        const pdfData = {
          ...privateContractForm,
          id: contractId
        };
        const pdfDoc = handleGeneratePrivateContractPDF(pdfData, privateContractForm.hasWiderruf);

        // Upload generated PDF to Cloud Storage and link it to the private contract on the backend
        if (pdfDoc && contractId) {
          try {
            const pdfBlob = pdfDoc.output('blob');
            const pdfFile = new File([pdfBlob], `${privateContractForm.clientName || 'Privatvertrag'}_Reinigungsvertrag_Privat.pdf`, { type: 'application/pdf' });
            
            const formData = new FormData();
            formData.append('file', pdfFile);
            
            // Upload the PDF
            const uploadRes = await fetchAPI('/api/customer-documents/upload', {
              method: 'POST',
              body: formData
            });
            
            if (uploadRes && uploadRes.fileUrl) {
              const fileUrl = uploadRes.fileUrl;
              // Update private contract record with pdfUrl
              const updateUrl = `/api/admin/private-contracts/${contractId}`;
              await authFetch(updateUrl, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  ...pdfData,
                  pdfUrl: fileUrl
                })
              });
            }
          } catch (uploadErr) {
            console.error("Error uploading private contract PDF automatically:", uploadErr);
          }
        }

        alert('Vertrag digital gespeichert!');
        setPrivateContractForm({
          id: null,
          contractNumber: `VP-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`,
          clientName: '',
          clientEmail: '',
          clientAddress: '',
          clientPhone: '',
          clientType: 'Privathaushalt',
          serviceAddress: '',
          cleaningType: 'Unterhaltsreinigung',
          frequency: 'Einmalig',
          startDate: new Date().toISOString().split('T')[0],
          serviceHours: '10:00 Uhr',
          hourlyRate: 35,
          hasVAT: true,
          vatRate: '19%',
          monthlyPrice: 0,
          notes: '',
          status: 'active',
          hasWiderruf: true,
          termsAccepted: false,
          selectedBankAccount: 'Klarna',
          showCustomerEmail: true,
          paymentTerm: 'same_day',
          individualPaymentTerm: '',
          cancellationTerm: '48_hours',
          individualCancellationTerm: '',
          billingType: 'monthly_fixed',
          taxTreatment: 'standard',
          customTaxFormulation: '',
          openCollaboration: false,
          includedParagraphs: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19']
        });
        fetchData();
      }
    } catch (err) {
      console.error(err);
      alert('Fehler beim Speichern des privaten Vertrages');
    } finally {
      setIsSavingPrivateContract(false);
    }
  };

  const handleDeletePrivateContract = async (id: string) => {
    if (!confirm('Wollen Sie diesen Vertrag für Privatkunden wirklich löschen?')) return;
    try {
      const res = await authFetch(`/api/admin/private-contracts/${id}`, { method: 'DELETE' });
      if (res.ok) {
        alert('Vertrag gelöscht.');
        fetchData();
      }
    } catch (err) {
      console.error('Failed to delete private contract:', err);
      alert('Fehler beim Löschen des Vertrages.');
    }
  };

  const handleGenerateContractPDF = async (data: any) => {
    try {
      const doc = new jsPDF();
      
      // Styling constants
      const brandBlue: [number, number, number] = [0, 119, 255];
      const brandDark: [number, number, number] = [15, 23, 42];
      const brandGray: [number, number, number] = [100, 116, 139];
      const lightGray: [number, number, number] = [248, 250, 252];
      const borderGray: [number, number, number] = [226, 232, 240];

      const companyEmail = "kontaktcleaner@criattussolution.com";
      
      const addLogo = () => {
        try {
          doc.addImage(COMPANY_INFO.logo, 'PNG', 20, 18, 45, 18);
        } catch (e) {
          console.error("Logo could not be added", e);
        }
      };

      const addHeader = () => {
        // Top Accent Bar
        doc.setFillColor(brandBlue[0], brandBlue[1], brandBlue[2]);
        doc.rect(0, 0, 210, 15, 'F');
        addLogo();
        doc.setFontSize(14);
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.setFont("helvetica", "bold");
        const companyName = settings.company_name || COMPANY_INFO.name;
        doc.text(companyName, 190, 30, { align: 'right' });
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        doc.text(settings.company_address || COMPANY_INFO.address, 190, 35, { align: 'right' });
        doc.text(`${settings.company_phone || COMPANY_INFO.phone} | ${companyEmail}`, 190, 39, { align: 'right' });
        doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
        doc.line(20, 50, 190, 50);
      };

      const addFooter = () => {
        const pageCount = (doc as any).internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
          doc.setPage(i);
          doc.setFontSize(8);
          doc.setTextColor(180, 180, 180);
          doc.text(`${settings.company_name || COMPANY_INFO.name} | ${companyEmail} | Seite ${i} von ${pageCount}`, 105, 292, { align: 'center' });
        }
      };

      let y = 65;
      const checkNewPage = (neededHeight: number) => {
        if (y + neededHeight > 275) {
          doc.addPage();
          addHeader();
          y = 65;
          return true;
        }
        return false;
      };

      addHeader();

      // Main Header
      doc.setFontSize(20);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.text("GEBÄUDEREINIGUNGSVERTRAG", 20, y);
      y += 8;
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      doc.text("Dienstleistungsvertrag über regelmäßige Gebäudereinigungsleistungen", 20, y);
      y += 6;

      if (data.contractNumber || data.contract_number) {
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
        doc.text(`Vertragsnummer: ${data.contractNumber || data.contract_number}`, 20, y);
        y += 6;
      }

      const printArticle = (title: string, content: string) => {
        const splitTitle = doc.splitTextToSize(title, 170);
        const splitContent = doc.splitTextToSize(content, 170);
        const height = (splitTitle.length * 7) + (splitContent.length * 5) + 10;
        checkNewPage(height);
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text(splitTitle, 20, y);
        y += (splitTitle.length * 7);
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        renderJustifiedParagraph(doc, content, 20, y, 170, 5);
        y += (splitContent.length * 5) + 8;
      };

      y = 90;

      printArticle("ARTIKEL 1 – Vertragsparteien (Ergänzung)", "Der Auftragnehmer erbringt die vereinbarten Leistungen als selbständiges Unternehmen. Ein Arbeitsverhältnis zwischen dem Auftraggeber und dem Auftragnehmer oder dem eingesetzten Reinigungspersonal wird durch dieses Vertrag nicht begründet. Der Auftragnehmer ist in der Organisation und Durchführung der vereinbarten Leistungen eigenverantwortlich, soweit keine anderslautenden schriftlichen Vereinbarungen getroffen wurden.");

      printArticle("ARTIKEL 2 – Reinigungsobjekt / Leistungsort", `Die Reinigungsleistungen werden ausschließlich an dem im Vertrag bezeichneten Objekt erbracht. Der Leistungsort umfasst: ${data.propertyType || "Gebäude"} in ${data.address || "[Adresse]"}${data.floors ? `, Etagen: ${data.floors}` : ""}${data.apartments ? `, Einheiten: ${data.apartments}` : ""}. Er umfasst die vereinbarten gemeinschaftlich genutzten Flächen, insbesondere Treppenhaus, Eingangsbereich, Kellerbereiche, Außenbereiche oder sonstige ausdrücklich vereinbarte Bereiche. Nicht ausdrücklich vereinbarte Flächen oder Sonderbereiche sind nicht Bestandteil dieses Vertrages.`);

      printArticle("ARTIKEL 3 – Vertragsgegenstand", "Gegenstand dieses Vertrages ist die regelmäßige Durchführung von Gebäudereinigungsleistungen durch den Auftragnehmer. Art, Umfang und Häufigkeit der Leistungen ergeben sich aus dieses Vertrag sowie aus dem beigefügten Leistungsverzeichnis. Leistungen, die nicht ausdrücklich im Leistungsverzeichnis enthalten sind, gelten als Zusatzleistungen und bedürfen einer gesonderten Vereinbarung.");

      printArticle("ARTIKEL 4 – Leistungsrhythmus", `Die Reinigung erfolgt im vereinbarten Turnus von ${data.frequency || "1x pro Woche"}. Der konkrete Reinigungstag kann nach betrieblicher Planung des Auftragnehmers erfolgen, sofern keine feste Terminvereinbarung getroffen wurde. Gesetzliche Feiertage, außergewöhnliche Witterungsverhältnisse, behördliche Einschränkungen oder sonstige Umstände, die außerhalb des Einflussbereichs des Auftragnehmers liegen, können zu einer angemessenen Verschiebung der Leistung führen.`);

      printArticle("ARTIKEL 5 – Leistungsumfang / Leistungsverzeichnis", "Der genaue Leistungsumfang ergibt sich aus dem als Anlage beigefügten Leistungsverzeichnis. Die Leistungen werden fachgerecht, sorgfältig und unter Verwendung geeigneter Reinigungsmittel und Arbeitsmittel erbracht. Die Reinigung erfolgt nur, soweit die betroffenen Flächen frei zugänglich sind und eine gefahrlose Durchführung möglich ist. Nicht Bestandteil des Vertrages sind: Sonderreinigungen, Bauendreinigungen, Entrümpelungen, Schädlingsbekämpfung, Entfernung von Gefahrstoffen.");
      
      // Logic for ARTIKEL 6 - Vergütung
      const vatRate = (data.hasVAT === false || data.has_vat === false || data.isVatExempt === true || data.is_vat_exempt === true) ? 0 : 19;
      
      // Improved parser for currency strings and numbers
      const parseVal = (v: any) => {
        if (typeof v === 'number') return v;
        if (!v) return 0;
        let s = String(v).replace('€', '').trim();
        // Handle German format: 1.250,00 -> remove thousand dots, replace comma with dot
        s = s.replace(/\./g, '').replace(',', '.');
        const n = parseFloat(s);
        return isNaN(n) ? 0 : n;
      };

      // Primary field mapping for price data
      const netBase = parseVal(
        data.monthlyPriceNet || 
        data.priceNet || 
        data.netAmount || 
        data.basePrice || 
        data.monthlyPrice || 
        data.monthly_price || 
        data.monthly_price_net || 
        data.subtotal || 
        data.price || 0
      );

      const discountVal = parseVal(data.discount || data.rabatt || 0);
      const extraFeeVal = parseVal(data.extraFee || data.extra_fee || 0);
      
      // Calculate final values (Discount and Extra Fees apply to the monthly net base)
      const netAmount = netBase - (netBase * discountVal / 100) + extraFeeVal;
      const vatAmount = (data.vatAmount && !data.discount && !data.extraFee) ? parseVal(data.vatAmount) : (netAmount * vatRate / 100);
      const totalAmount = (data.grossAmount || data.monthlyPriceGross || data.totalAmount) ? 
        parseVal(data.grossAmount || data.monthlyPriceGross || data.totalAmount) : 
        (netAmount + vatAmount);

      // German style formatter
      const fmt = (val: number) => val.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";

      printArticle("ARTIKEL 6 – Vergütung", `Für die vereinbarten Leistungen zahlt der Auftraggeber die vereinbarte monatliche Vergütung:

Monatlicher Grundpreis (Netto): ${fmt(netAmount)}
MwSt (${vatRate}%): ${fmt(vatAmount)}
Gesamtbetrag (Brutto): ${fmt(totalAmount)}

Die Vergütung richtet sich nach dem vereinbarten Leistungsumfang, dem Reinigungsrhythmus und der Objektgröße. Zusatzleistungen werden gesondert berechnet.`);

      const taxNoteText = data.taxNote || data.tax_note || (vatRate === 0 ? TAX_NOTES.reverse_charge : TAX_NOTES.standard);
      printArticle("ARTIKEL 7 – Umsatzsteuer / Steuerhinweis", taxNoteText || TAX_NOTES.standard);

      const paymentTerms = `Die Rechnungsstellung erfolgt monatlich. Der Rechnungsbetrag ist innerhalb von ${data.payment_days || "7"} Tagen ohne Abzug zur Zahlung fällig. Die Zahlung erfolgt per Überweisung auf das im Vertrag oder in der Rechnung angegebene Konto des Auftragnehmers. Bei Zahlungsverzug gelten die gesetzlichen Regelungen.`;
      printArticle("ARTIKEL 8 – Rechnungsstellung und Zahlung", paymentTerms);

      printArticle("ARTIKEL 9 – Vertragslaufzeit und Kündigung", `Vertragsbeginn: ${data.startDate || new Date().toLocaleDateString('de-DE')}
Dauer: ${data.duration || "unbefristet"}
Kündigungsfrist: ${data.noticePeriod || "1 Monat zum Monatsende"}
Der Vertrag kann von beiden Parteien mit der vereinbarten Frist zum Monatsende gekündigt werden. Kündigungen bedürfen mindestens der Textform.`);

      printArticle("ARTIKEL 10 – Pflichten des Auftragnehmers", "Der Auftragnehmer verpflichtet sich, die vereinbarten Reinigungsleistungen fachgerecht, zuverlässig und mit der erforderlichen Sorgfalt auszuführen. Der Auftragnehmer setzt geeignetes Personal ein und verwendet geeignete Reinigungsmittel und Arbeitsgeräte.");

      printArticle("ARTIKEL 11 – Pflichten des Auftraggebers", "Der Auftraggeber stellt sicher, dass die zu reinigenden Flächen zum vereinbarten Leistungszeitpunkt zugänglich sind. Der Auftraggeber informiert den Auftragnehmer rechtzeitig über besondere Gegebenheiten, Sicherheitsvorschriften oder Zugangsbeschränkungen.");

      printArticle("ARTIKEL 12 – Zugang zum Objekt", "Der Auftraggeber stellt dem Auftragnehmer die für die Leistungserbringung erforderlichen Zugänge, Schlüssel oder Codes rechtzeitig zur Verfügung. Überlassene Schlüssel werden sorgfältig behandelt und bei Vertragsende zurückgegeben.");

      printArticle("ARTIKEL 13 – Leistungsänderungen und Zusatzleistungen", "Änderungen des Leistungsumfangs oder Zusatzleistungen können jederzeit vereinbart werden und bedürfen der Textform. Soweit durch Zusatzleistungen ein Mehraufwand entsteht, wird dieser gesondert auf Basis eines Angebots berechnet.");

      printArticle("ARTIKEL 14 – Abnahme, Mängelanzeige und Nachbesserung", "Der Auftraggeber hat erkennbare Mängel zeitnah mitzuteilen. Bei berechtigten Beanstandungen erhält der Auftragnehmer Gelegenheit zur Nachbesserung innerhalb einer angemessenen Frist.");

      printArticle("ARTIKEL 15 – Haftung und Versicherung", "Der Auftragnehmer haftet für Schäden nach den gesetzlichen Bestimmungen. Zur Absicherung unterhält der Auftragnehmer eine Betriebshaftpflichtversicherung. Schäden sind dem Auftragnehmer unverzüglich nach Feststellung mitzuteilen.");

      printArticle("ARTIKEL 16 – Datenschutz", "Die Parteien verpflichten sich, personenbezogene Daten ausschließlich im Rahmen der gesetzlichen Bestimmungen (DSGVO) zu verarbeiten, soweit dies zur Durchführung und Abrechnung dieses Vertrages erforderlich ist.");

      printArticle("ARTIKEL 17 – Schlussbestimmungen", "Änderungen bedürfen der Textform. Sollten Bestimmungen unwirksam sein, bleibt die Wirksamkeit der übrigen unberührt. Es gilt das Recht der Bundesrepublik Deutschland. Gerichtsstand ist der Sitz des Auftragnehmers.");

      // Signatures
      checkNewPage(40);
      const today = new Date().toLocaleDateString('de-DE');
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text(`Ort, Datum: Gera, den ${today}`, 20, y);
      y += 20;
      doc.line(20, y, 90, y);
      doc.line(120, y, 190, y);
      y += 5;
      doc.text("Criattus Solutions Cleaner GbR", 20, y);
      doc.text(data.clientName || "Auftraggeber", 120, y);
      y += 4;
      doc.setFontSize(7);
      doc.text("(Auftragnehmer)", 20, y);
      doc.text("(Auftraggeber)", 120, y);

      addFooter();

      // ANLAGE 1 - Detailed performance directory
      doc.addPage();
      addHeader();
      addFooter();
      y = 65;
      doc.setFontSize(16);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.text("ANLAGE 1 – Detailliertes Leistungsverzeichnis", 20, y);
      y += 10;

      const checklistItems = [
        ...(data.checklist || [])
          .filter((item: any) => item.selected)
          .map((item: any) => [item.category, item.item, item.frequency || '1x wöchentlich']),
        ...(data.customItems || []).map((item: any) => ["Zusatz", item, "Individuell"])
      ];

      if (checklistItems.length > 0) {
        autoTable(doc, {
          startY: y,
          head: [['Kategorie', 'Tätigkeit / Leistung', 'Intervall']],
          body: checklistItems,
          theme: 'grid',
          headStyles: { fillColor: brandDark, textColor: 255, halign: 'center' },
          styles: { fontSize: 8, cellPadding: 2, lineColor: [240, 240, 240] },
          columnStyles: {
            2: { halign: 'center' }
          },
          margin: { bottom: 35, left: 20, right: 20 }
        });
        y = (doc as any).lastAutoTable.finalY + 15;
      }

      if (data.notes) {
        checkNewPage(30);
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text("Zusätzliche Vereinbarungen / Notizen:", 20, y);
        y += 8;
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        const splitNotes = doc.splitTextToSize(data.notes, 170);
        renderJustifiedParagraph(doc, data.notes, 20, y, 170, 4.5);
        y += (splitNotes.length * 4.5) + 10;
      }

      addFooter();
      doc.save(`${data.clientName || 'Vertrag'}_Reinigungsvertrag.pdf`);
      return doc;
    } catch (err: any) {
      console.error("PDF Generation Error (Contract):", err);
      alert(`Fehler beim Erstellen des Vertrags-PDFs: ${err.message || 'Unbekannter Fehler'}`);
      return null;
    }
  };

  const handleGeneratePrivateContractPDF = (data: any, withWiderruf: boolean = true) => {
    try {
      const doc = new jsPDF();
      
      const brandBlue: [number, number, number] = [0, 119, 255];
      const brandDark: [number, number, number] = [15, 23, 42];
      const brandGray: [number, number, number] = [100, 116, 139];
      const borderGray: [number, number, number] = [226, 232, 240];

      const companyEmail = "kontaktcleaner@criattussolution.com";
      
      const addLogo = () => {
        try {
          doc.addImage(COMPANY_INFO.logo, 'PNG', 20, 18, 45, 18);
        } catch (e) {
          console.error("Logo could not be added", e);
        }
      };

      const addHeader = () => {
        doc.setFillColor(brandBlue[0], brandBlue[1], brandBlue[2]);
        doc.rect(0, 0, 210, 15, 'F');
        addLogo();
        doc.setFontSize(14);
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.setFont("helvetica", "bold");
        doc.text("CriattusSolutions Cleaner GbR", 190, 30, { align: 'right' });
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        doc.text("Schellingstraße 12 | 07548 Gera", 190, 35, { align: 'right' });
        doc.text(`Tel: 0176 661366249 | ${companyEmail}`, 190, 39, { align: 'right' });
        doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
        doc.line(20, 50, 190, 50);
      };

      const addFooter = () => {
        const pageCount = (doc as any).internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
          doc.setPage(i);
          doc.setFontSize(8);
          doc.setTextColor(180, 180, 180);
          doc.text(`CriattusSolutions Cleaner GbR | ${companyEmail} | Seite ${i} von ${pageCount}`, 105, 292, { align: 'center' });
        }
      };

      let y = 65;
      const checkNewPage = (neededHeight: number) => {
        if (y + neededHeight > 275) {
          doc.addPage();
          addHeader();
          y = 65;
          return true;
        }
        return false;
      };

      addHeader();

      // Title
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.text("REINIGUNGSVERTRAG FÜR PRIVATKUNDEN", 20, y);
      y += 8;
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      doc.text("Reinigungsvertrag für Privatkunden, Ferienwohnungen und BNB-Objekte", 20, y);
      y += 6;

      if (data.contractNumber || data.contract_number) {
        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
        doc.text(`Vertragsnummer: ${data.contractNumber || data.contract_number}`, 20, y);
        y += 6;
      }

      // Between Box
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.text("zwischen neuen Vertragspartnern:", 20, y);
      y += 7;

      // Auftragnehmer Info Box
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
      doc.rect(20, y, 80, 42, 'DF');
      
      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.text("Auftragnehmer:", 24, y + 5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text([
        "CriattusSolutions Cleaner GbR",
        "Schellingstraße 12",
        "07548 Gera",
        "E-Mail: kontaktcleaner@criattussolution.com",
        "Steuernummer: 161/220/05562",
        "Umsatzsteuer-ID: DE460467960"
      ], 24, y + 10);

      // Auftraggeber Info Box
      doc.setFillColor(248, 250, 252);
      doc.rect(110, y, 80, 42, 'DF');
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.text("Auftraggeber:", 114, y + 5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);

      const clientInfoLines: string[] = [];
      if (data.clientName) {
        clientInfoLines.push(data.clientName);
      }
      if (data.clientAddress) {
        const splitAddress = doc.splitTextToSize(data.clientAddress, 72);
        if (splitAddress && splitAddress.length > 0) {
          clientInfoLines.push(splitAddress[0]);
        }
      }
      if (data.clientPhone && data.clientPhone.trim() !== "" && data.clientPhone !== "N/A") {
        clientInfoLines.push(`Tel: ${data.clientPhone}`);
      }
      if (data.showCustomerEmail !== false && data.clientEmail && data.clientEmail.trim() !== "" && data.clientEmail !== "N/A") {
        clientInfoLines.push(`E-Mail: ${data.clientEmail}`);
      }
      if (clientInfoLines.length === 0) {
        clientInfoLines.push("Keine Angaben");
      }
      doc.text(clientInfoLines, 114, y + 10);

      y += 48;

      // Text section builder helper
      let sectionCounter = 0;
      const addParagraph = (title: string, paragraphs: string[]) => {
        const match = title.match(/§\s*(\d+)/);
        let displayTitle = title;
        if (match) {
          const num = match[1];
          const included = data.includedParagraphs || ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19'];
          if (!included.includes(num)) {
            return;
          }
          sectionCounter++;
          displayTitle = title.replace(/§\s*\d+/, `§ ${sectionCounter}`);
        }

        checkNewPage(25);
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text(displayTitle, 20, y);
        y += 6;

        doc.setFontSize(9.5);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(51, 65, 85);
        
        paragraphs.forEach(text => {
          const lines = doc.splitTextToSize(text, 170);
          checkNewPage(lines.length * 4.5 + 4);
          renderJustifiedParagraph(doc, text, 20, y, 170, 4.5);
          y += (lines.length * 4.5) + 3;
        });
        y += 2;
      };

      addParagraph("§ 1 Vertragsgegenstand", [
        "Der Auftragnehmer übernimmt für den Auftraggeber Reinigungsdienstleistungen im privaten Haushalt, in Wohnungen, Häusern, Ferienwohnungen, Airbnb-/BNB-Objekten oder vergleichbaren privaten bzw. privat genutzten Objekten.",
        `Die konkrete Leistung ergibt sich aus der jeweiligen Vereinbarung. Für das angegebene Objekt an der Serviceadresse "${data.serviceAddress || data.clientAddress}" wird folgendes vereinbart:`,
        `Kundenkategorie: ${data.clientType} | Leistungstyp: ${data.cleaningType} | Frequenz: ${data.frequency}.`,
        "Der Auftragnehmer schuldet eine sorgfältige und wirksame sowie fachgerechte Durchführung der vereinbarten Reinigungsarbeiten."
      ]);

      let cancellationText = "";
      const cancelSel = data.cancellationTerm || "48_hours";
      if (cancelSel === "48_hours") {
        cancellationText = "Bei Privatkunden wird der Vertrag ohne Mindestlaufzeit geschlossen. Der Auftraggeber kann den Vertrag jederzeit für die Zukunft kündigen. Die Kündigung muss spätestens 48 Stunden vor dem nächsten vereinbarten Reinigungstermin beim Auftragnehmer eingehen. Eine Kündigung ist unkompliziert per Textform möglich, zum Beispiel per E-Mail, WhatsApp, SMS oder schriftlich. Bei einmaligen Reinigungsaufträgen endet der Vertrag automatisch mit vollständiger Erbringung der vereinbarten Leistung und Zahlung der Vergütung.";
      } else if (cancelSel === "14_days") {
        cancellationText = "Bei gewerblichen Auftraggebern, monatlichen Verträgen oder größeren Objekten kann eine Kündigungsfrist von 14 Tagen vereinbart werden. Die Kündigung muss in Textform erfolgen. Bei einmaligen Reinigungsaufträgen endet der Vertrag automatisch mit vollständiger Erbringung der vereinbarten Leistung und Zahlung der Vergütung.";
      } else if (cancelSel === "1_week_open") {
        cancellationText = "Die Zusammenarbeit kann jederzeit beendet werden, sofern die Beendigung mindestens eine Woche im Voraus in Textform mitgeteilt wird.";
      } else if (cancelSel === "individual") {
        cancellationText = data.individualCancellationTerm || "Die Kündigungsfrist wird individuell vereinbart.";
      }

      const openCollabText = data.openCollaboration
        ? "Die Reinigungsleistungen erfolgen nach Bedarf und auf Anfrage des Auftraggebers. Der Auftraggeber entscheidet selbst, wann eine Reinigung benötigt wird. Die Zusammenarbeit kann jederzeit beendet werden, sofern die Beendigung mindestens eine Woche im Voraus in Textform mitgeteilt wird."
        : "";

      addParagraph("§ 2 Keine Mindestlaufzeit / nicht langfristig bindender Vertrag", [
        "Dieser Vertrag wird ohne Mindestlaufzeit geschlossen.",
        cancellationText,
        ...(openCollabText ? [openCollabText] : [])
      ]);

      addParagraph("§ 3 Termine und Zugang zum Objekt", [
        `Die Reinigungstermine werden individuell vereinbart. Der geplante Leistungsbeginn ist am ${data.startDate || 'N/A'} um ${data.serviceHours || 'N/A'}.`,
        "Der Auftraggeber verpflichtet sich, dem Auftragnehmer zum vereinbarten Termin Zugang zum Objekt zu ermöglichen. Falls der Auftragnehmer das Objekt wegen fehlendem Zugang, falschem Schlüssel, unangekündigter Abwesenheit des Auftraggebers oder vergleichbaren Gründen nicht betreten kann, kann der Auftragnehmer den entstandenen Aufwand berechnen.",
        "Wird dem Auftragnehmer ein Schlüssel oder Zugangscode übergeben, wird dieser sorgfältig und streng vertraulich behandelt."
      ]);

      addParagraph("§ 4 Leistungsumfang und Mitwirkungspflichten des Auftraggebers", [
        "Der Auftraggeber soll dem Auftragnehmer vor Beginn der Reinigung mitteilen, welche Bereiche gereinigt werden sollen. Der Auftraggeber ist verpflichtet, auf besondere Risiken hinzuweisen wie empfindliche Oberflächen, beschädigte Möbel, Haustiere, Sicherheitsanlagen oder besondere Reinigungsanweisungen.",
        "Wertgegenstände, Bargeld, Schmuck und wichtige Dokumente müssen vor der Reinigung sicher verwahrt werden."
      ]);

      addParagraph("§ 5 Reinigungsmittel und Arbeitsmaterial", [
        "Sofern nichts anderes vereinbart wurde, stellt der Auftragnehmer die üblichen Reinigungsmittel und Arbeitsmaterialien für die vereinbarte Reinigung ohne zusätzliche Kosten zur Verfügung.",
        "Die Bereitstellung normaler Reinigungsmittel durch den Auftragnehmer ist bereits in der vereinbarten Vergütung enthalten und wird dem Auftraggeber nicht gesondert berechnet.",
        "Besondere Reinigungsmittel, Spezialprodukte oder außergewöhnliche Arbeitsmaterialien werden nur dann zusätzlich berechnet, wenn dies vorher ausdrücklich mit dem Auftraggeber vereinbart wurde.",
        "Der Auftraggeber is verpflichtet, vorab mitzuteilen, wenn bestimmte Reinigungsmittel wegen Allergien, empfindlicher Oberflächen, Haustieren oder anderen Gründen nicht verwendet werden dürfen.",
        "Für Schäden, die durch ausdrücklich vom Auftraggeber gewünschte oder vom Auftraggeber bereitgestellte ungeeignete Reinigungsmittel entstehen, haftet der Auftragnehmer nur nach den gesetzlichen Vorschriften."
      ]);

      let taxSuffix = "";
      let taxTreatmentText = "";
      const txTreat = data.taxTreatment || "standard";
      if (txTreat === "reverse_charge") {
        taxSuffix = "ohne Ausweis der Umsatzsteuer (Steuerschuldnerschaft des Leistungsempfängers gemäß § 13b UStG)";
        taxTreatmentText = "Der Rechnungsbetrag wird ohne Ausweis der Umsatzsteuer berechnet. Die Steuerschuldnerschaft geht gemäß § 13b UStG auf den Leistungsempfänger über, soweit die gesetzlichen Voraussetzungen hierfür erfüllt sind.";
      } else if (txTreat === "exempt") {
        taxSuffix = "ohne Ausweis der Umsatzsteuer";
        taxTreatmentText = "Der Rechnungsbetrag wird ohne Ausweis der Umsatzsteuer berechnet.";
      } else if (txTreat === "individual") {
        taxSuffix = "gemäß individueller steuerlicher Vereinbarung";
        taxTreatmentText = data.customTaxFormulation || "";
      } else {
        taxSuffix = data.isVatExempt 
          ? "steuerfreie Leistung (umsatzsteuerbefreit)" 
          : (data.hasVAT ? `zuzüglich gesetzlicher Umsatzsteuer (${data.vatRate || '19%'})` : "inklusive gesetzlicher Umsatzsteuer");
        taxTreatmentText = "Der Rechnungsbetrag versteht sich zuzüglich gesetzlicher Umsatzsteuer, sofern nichts anderes vereinbart wurde.";
      }

      const formatEuro = (val: any) => `${val} EUR`;

      const bankDetails: Record<string, { bank: string; iban: string; bic?: string; owner?: string }> = {
        Klarna: { bank: "Klarna Bank", iban: "DE45 1001 0300 2318 5821 58", bic: "KLRNDEBE", owner: "Nicholas Vianello" },
        Wise: { bank: "Wise Bank", iban: "BE47 9674 4135 1780", bic: "TRWIBEB1XXX", owner: "Nicholas Vianello" },
        DKB: { bank: "DKB BANK", iban: "DE03 1203 0000 1082 6412 32", bic: "BYLADEM1001", owner: "Nicholas Vianello" },
        WiseAdelma: { bank: "Wise Bank", iban: "BE26 9051 5305 8529", bic: "TRWIBEB1XXX", owner: "Adelma Soares Teixeira" }
      };
      
      const selectedBank = data.selectedBankAccount || "Klarna";
      const actualBank = bankDetails[selectedBank] || bankDetails.Klarna;

      let paymentTermText = "";
      const termSel = data.paymentTerm || "same_day";
      if (termSel === "same_day") {
        paymentTermText = "Bei Privatkunden, privaten Haushalten, Ferienwohnungen, Airbnb- oder BNB-Objekten is der Rechnungsbetrag grundsätzlich am Tag der erbrachten Reinigungsleistung zur Zahlung fällig, sofern nichts anderes schriftlich vereinbart wurde.";
      } else if (termSel === "monthly") {
        paymentTermText = "Bei monatlichen Verträgen, gewerblichen Auftraggebern oder größeren Objekten erfolgt die Abrechnung monatlich. Der Rechnungsbetrag ist nach Erhalt der Rechnung innerhalb der vereinbarten Zahlungsfrist zur Zahlung fällig.";
      } else if (termSel === "individual") {
        paymentTermText = data.individualPaymentTerm || "Zahlbar nach Absprache.";
      }

      const billType = data.billingType || "monthly_fixed";
      const s6Lines: string[] = [];

      if (billType === "hourly_demand") {
        s6Lines.push(`Der vereinbarte Stundenverrechnungssatz beträgt: ${formatEuro(data.hourlyRate || 0)} pro Arbeitsstunde.`);
        s6Lines.push("Ein fester Gesamtpreis pro Einsatz/Monat wird nicht vereinbart, da die Abrechnung nach den tatsächlich geleisteten Arbeitsstunden erfolgt.");
        s6Lines.push("Die Abrechnung erfolgt ausschließlich auf Grundlage der tatsächlich geleisteten Arbeitsstunden. Reinigungstermine werden jeweils nach vorheriger Absprache und nach Verfügbarkeit vereinbart.");
      } else if (billType === "cleaning_demand") {
        s6Lines.push(`Der vereinbarte Preis pro Reinigung beträgt: ${formatEuro(data.hourlyRate || data.monthlyPrice || 0)} ${taxSuffix}.`);
        s6Lines.push("Ein fester Gesamtpreis pro Einsatz/Monat wird nicht vereinbart.");
        s6Lines.push("Die Abrechnung erfolgt ausschließlich auf Grundlage der tatsächlich durchgeführten Reinigungen. Reinigungstermine werden jeweils nach vorheriger Absprache und nach Verfügbarkeit vereinbart.");
      } else {
        // Standard fixed monthly
        s6Lines.push(`Der vereinbarte Stundenverrechnungssatz beträgt: ${formatEuro(data.hourlyRate || 0)} ${taxSuffix}.`);
        if (data.monthlyPrice && Number(data.monthlyPrice) > 0) {
          s6Lines.push(`Der geschätzte oder vereinbarte Gesamtpreis pro Einsatz/Monat beläuft sich auf: ${formatEuro(data.monthlyPrice)} ${taxSuffix}.`);
        } else {
          s6Lines.push("Ein fester Gesamtpreis pro Einsatz/Monat wird nicht vereinbart.");
        }
      }

      if (taxTreatmentText) {
        s6Lines.push(taxTreatmentText);
      }

      s6Lines.push(paymentTermText);
      s6Lines.push("");
      s6Lines.push("Bankverbindung:");
      s6Lines.push("Bitte überweisen Sie den Rechnungsbetrag auf folgendes Konto:");
      s6Lines.push(`Kontoinhaber: ${actualBank.owner || "Nicholas Vianello"}`);
      s6Lines.push(`Bank: ${actualBank.bank}`);
      s6Lines.push(`IBAN: ${actualBank.iban}`);
      if (actualBank.bic) {
        s6Lines.push(`BIC: ${actualBank.bic}`);
      }
      s6Lines.push("Verwendungszweck: Reinigung / Vertragsnummer / Name des Kunden");

      addParagraph("§ 6 Vergütung und Zahlungsbedingungen", s6Lines);

      addParagraph("§ 7 Stornierung einzelner Termine", [
        "Ein einzelner Reinigungstermin kann vom Auftraggeber bis spätestens 48 Stunden vor dem vereinbarten Termin kostenlos storniert oder verschoben werden.",
        "Bei kurzfristiger Absage innerhalb von 48 Stunden kann eine angemessene Ausfallpauschale erhoben werden, wenn der Termin nicht anderweitig vergeben werden konnte."
      ]);

      addParagraph("§ 8 Haftung", [
        "Der Auftragnehmer haftet für Schäden, die durch vorsätzliche oder grob fahrlässige Pflichtverletzung verursacht wurden. Bei einfacher Fahrlässigkeit haftet er nur für Schäden aus der Verletzung des Lebens, des Körpers, der Gesundheit oder wesentlicher Vertragspflichten.",
        "Erkennbare Schäden müssen unverzüglich, spätestens innerhalb von 48 Stunden nach dem Reinigungstermin, in Textform gemeldet und dokumentiert werden. Für Verschleißschäden oder Vorschäden wird keine Haftung übernommen."
      ]);

      addParagraph("§ 9 Reklamationen & Nachbesserung", [
        "Sollte die Reinigungsleistung berechtigte Mängel aufweisen, ist der Auftraggeber verpflichtet, diese unverzüglich zu melden. Dem Auftragnehmer steht das gesetzliche Recht zur kostenlosen Nachbesserung innerhalb einer angemessenen Frist zu."
      ]);

      if (withWiderruf) {
        addParagraph("§ 10 Widerrufsrecht für Verbraucher", [
          "Wenn der Auftraggeber Verbraucher im Sinne des BGB ist und der Vertrag per Fernabsatz (Online, E-Mail, Telefon, WhatsApp) geschlossen wird, steht ihm ein gesetzliches Widerrufsrecht von 14 Tagen nach Vertragsschluss zu gemäß §§ 312g und 355 BGB.",
          "Wünscht der Auftraggeber, dass die Dienstleistung bereits vor Ablauf dieser Frist beginnt, muss er dies ausdrücklich beauftragen und erklären."
        ]);

        addParagraph("§ 11 Muster-Widerrufsbelehrung", [
          "Diese Widerrufsbelehrung gilt nur, soweit dem Auftraggeber als Verbraucher ein gesetzliches Widerrufsrecht zusteht, insbesondere bei Vertragsabschluss im Fernabsatz oder außerhalb von Geschäftsräumen.",
          "Das gesetzliche Widerrufsrecht ist vom vertraglichen Kündigungsrecht zu unterscheiden. Das vertragliche Kündigungsrecht nach § 2 bleibt hiervon unberührt."
        ]);

        addParagraph("§ 12 Folgen des Widerrufs", [
          "Wenn der Auftraggeber diesen Vertrag wirksam widerruft, werden bereits empfangene Zahlungen nach den gesetzlichen Vorschriften zurückerstattet.",
          "Hat der Auftraggeber ausdrücklich verlangt, dass die Dienstleistung während der Widerrufsfrist beginnt, kann der Auftragnehmer einen angemessenen Betrag für die bis zum Zeitpunkt des Widerrufs bereits erbrachten Leistungen verlangen.",
          "Das vertragliche Recht zur Kündigung oder Stornierung einzelner Reinigungstermine bleibt davon unberührt."
        ]);

        addParagraph("§ 13 Ausdrücklicher Wunsch nach Sofort-Beginn", [
          "Der Auftraggeber kann ausdrücklich verlangen, dass die Dienstleistung bereits vor Ablauf einer möglichen gesetzlichen Widerrufsfrist beginnt.",
          "Diese Erklärung betrifft ausschließlich das gesetzliche Widerrufsrecht und ändert nichts an der vereinbarten Kündigungsfrist oder Stornierungsregelung.",
          "Für Privatkunden bleibt die Möglichkeit bestehen, zukünftige Reinigungstermine spätestens 48 Stunden vor dem nächsten vereinbarten Reinigungstermin zu kündigen oder zu stornieren.",
          "Bei gewerblichen Auftraggebern, monatlichen Verträgen oder größeren Objekten gilt die jeweils vereinbarte Kündigungsfrist, zum Beispiel 14 Tage."
        ]);
      }

      addParagraph("§ 14 Datenschutz", [
        "Personenbezogene Daten des Auftraggebers werden ausschließlich zwecks Vertragserfüllung, Terminierung und Abrechnung verarbeitet. Es erfolgt keine unbefugte Weitergabe an Dritte."
      ]);

      addParagraph("§ 15 Fotos und Dokumentation", [
        "Fotos zur Schadensdokumentation, Vorher-Nachher-Vergleiche oder zur Dokumentation der Übergabe bei Ferienwohnungen/BNB-Objekten dürfen angefertigt und intern verwendet werden. Eine Werbeveröffentlichung geschieht ausschließlich mit Einwilligung."
      ]);

      addParagraph("§ 16 Haustiere", [
        "Der Auftraggeber informiert vorab über vorhandene Haustiere. Er stellt sicher, dass Haustiere das Personal weder gefährden noch an der Arbeit hindern."
      ]);

      addParagraph("§ 17 Besondere Regelung für Ferienwohnungen & Airbnb", [
        "Bei Ferienwohnungen und BNB-Unterkünften können Sonderaufgaben wie Müllentsorgung, Beziehen von Betten, Fotodokumentation nach Gästewechsel und Überprüfung auf offensichtliche Gäste-Beschädigungen vereinbart werden.",
        "Der Auftragnehmer übernimmt keine rechtliche Gesamtverantwortung oder umfassende Gästeverwaltung."
      ]);

      addParagraph("§ 18 Notfälle und Verhinderung", [
        "Bei Verhinderung durch Krankheit, Stau, Wetterextreme oder Notfälle wird der Auftraggeber umgehend informiert. Schadensansprüche wegen Terminverschiebungen sind ausgeschlossen, sofern keine grobe Fahrlässigkeit vorliegt."
      ]);

      addParagraph("§ 19 Schlussbestimmungen", [
        "Änderungen bedürfen der Textform. Sollte eine Bestimmung unwirksam sein, bleibt der restliche Vertrag in Kraft. Es gilt das Recht der Bundesrepublik Deutschland."
      ]);

      // Besondere Hinweise / Notizen
      const notesContent = data.notes && data.notes.trim() !== "" ? data.notes.trim() : "Keine besonderen Hinweise.";
      addParagraph("Besondere Hinweise / Notizen", [
        notesContent
      ]);

      // Signatures
      checkNewPage(45);
      y += 12;
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.text(`§ ${sectionCounter + 1} Unterschriften & Bestätigung`, 20, y);
      y += 8;

      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(`Ort, Datum: Gera, den ${new Date().toLocaleDateString('de-DE')}`, 20, y);
      y += 12;

      // Draw sign lines
      doc.setDrawColor(200, 200, 200);
      doc.line(20, y, 90, y);
      doc.line(110, y, 180, y);
      y += 4;

      doc.setFont('helvetica', 'bold');
      doc.text("Unterschrift Auftraggeber:", 20, y);
      doc.setFont('helvetica', 'normal');
      if (data.clientName) {
        doc.text(data.clientName, 20, y + 4.5);
      } else {
        doc.text("(Kunde)", 20, y + 4.5);
      }
      
      doc.setFont('helvetica', 'bold');
      doc.text("Unterschrift Auftragnehmer:", 110, y);
      doc.setFont('helvetica', 'normal');
      doc.text([
        "CriattusSolutions Cleaner GbR",
        "Thayara Soares Ferreira / Nicholas Vianello"
      ], 110, y + 4.5);
      
      // Terms checkmarks printed in pdf
      y += 15;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      doc.text("[X] Ich habe die Vertragsbedingungen gelesen und verstanden.", 20, y);
      doc.text("[X] Ich habe die Widerrufsbelehrung zur Kenntnis genommen.", 110, y);

      addFooter();
      doc.save(`${data.clientName || 'Privatvertrag'}_Reinigungsvertrag_Privat.pdf`);
      return doc;
    } catch (err: any) {
      console.error("PDF Generation Error (Private Contract):", err);
      alert(`Fehler beim Erstellen des Privatkunden-Vertrags-PDFs: ${err.message || 'Unbekannter Fehler'}`);
      return null;
    }
  };

  const handleGenerateQuotePDF = async (data: any) => {
    try {
      const doc = new jsPDF();
      
      // Styling constants
      const brandBlue: [number, number, number] = [0, 119, 255];
      const brandDark: [number, number, number] = [15, 23, 42];
      const brandGray: [number, number, number] = [100, 116, 139];
      const lightGray: [number, number, number] = [248, 250, 252];
      const borderGray: [number, number, number] = [226, 232, 240];

      // Helpers for parsing and formatting
      const parseNum = (v: any) => {
        if (typeof v === 'number') return v;
        if (!v) return 0;
        let s = String(v).replace('€', '').trim();
        s = s.replace(/\./g, '').replace(',', '.');
        const n = parseFloat(s);
        return isNaN(n) ? 0 : n;
      };

      const fmt = (val: number) => val.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";

      const addLogo = () => {
        try {
          doc.addImage(COMPANY_INFO.logo, 'PNG', 20, 18, 45, 18);
        } catch (e) {
          console.error("Logo could not be added", e);
        }
      };

      const addFooter = () => {
        const pageCount = (doc as any).internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
          doc.setPage(i);
          doc.setFontSize(8);
          doc.setTextColor(180, 180, 180);
          doc.text(`${COMPANY_INFO.name} | Schellingstr. 12, 07548 Gera | Seite ${i} von ${pageCount}`, 105, 292, { align: 'center' });
        }
      };

      // Top Accent Bar
      doc.setFillColor(brandBlue[0], brandBlue[1], brandBlue[2]);
      doc.rect(0, 0, 210, 15, 'F');

      addLogo();

      doc.setFontSize(14);
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.setFont("helvetica", "bold");
      doc.text(settings.company_name || COMPANY_INFO.name, 190, 30, { align: 'right' });
      
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      doc.text(settings.company_address || COMPANY_INFO.address, 190, 35, { align: 'right' });
      doc.text(`${settings.company_phone || COMPANY_INFO.phone} | ${settings.company_email || COMPANY_INFO.email}`, 190, 39, { align: 'right' });

      doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
      doc.line(20, 50, 190, 50);

      // Recipient & Info Box (Aligned vertically to prevent overlap)
      const headerContentY = 65;

      // Recipient (Left)
      doc.setFontSize(10);
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      doc.setFont("helvetica", "bold");
      doc.text("EMPFÄNGER", 20, headerContentY);
      
      doc.setFontSize(11);
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      
      let addrY = headerContentY + 8;
      if (data.clientCompany) {
        doc.text(data.clientCompany, 20, addrY);
        addrY += 6;
        doc.setFontSize(9);
        doc.setFont("helvetica", "normal");
        doc.text(data.clientName, 20, addrY);
        addrY += 6;
      } else {
        doc.text(data.clientName || "[Kunde]", 20, addrY);
        addrY += 6;
        doc.setFontSize(9);
        doc.setFont("helvetica", "normal");
      }
      
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      const splitAddr = doc.splitTextToSize(data.clientAddress || "[Adresse]", 80);
      doc.text(splitAddr, 20, addrY);
      addrY += (splitAddr.length * 5) + 2;

      if (data.clientEmail || data.clientPhone) {
        doc.setFontSize(8);
        let contactX = 20;
        if (data.clientEmail) {
          doc.text(`Email: ${data.clientEmail}`, contactX, addrY);
          addrY += 4.5;
        }
        if (data.clientPhone) {
          doc.text(`Telefon: ${data.clientPhone}`, contactX, addrY);
          addrY += 4.5;
        }
      }

      // Info Box (Right) - y aligned with Recipient header
      doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
      doc.roundedRect(120, headerContentY - 10, 70, 45, 4, 4, 'F');

      doc.setFontSize(7);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      doc.text("ANGEBOTSNUMMER", 125, headerContentY);
      
      doc.setFontSize(14);
      doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
      doc.text(data.quoteNumber || `ANG-${new Date().getTime()}`, 125, headerContentY + 8);
      
      doc.setFontSize(8.5);
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.setFont("helvetica", "normal");
      const qDate = data.date ? new Date(data.date) : new Date();
      doc.text(`Datum: ${qDate.toLocaleDateString('de-DE')}`, 125, headerContentY + 16);
      doc.text(`Gültig bis: ${new Date(qDate.getTime() + 14 * 24 * 60 * 60 * 1000).toLocaleDateString('de-DE')}`, 125, headerContentY + 22);

      // Title Section (Moved down below address/box to prevent collision)
      const titleY = 118;
      doc.setFontSize(26);
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.setFont("helvetica", "bold");
      doc.text("UNVERBINDLICHES ANGEBOT", 20, titleY);
      
      doc.setFontSize(9);
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      doc.setFont("helvetica", "normal");
      doc.text("Gerne unterbreiten wir Ihnen folgendes unverbindliches Angebot.", 20, titleY + 8);

      let y = titleY + 20;

      // Quote Configuration (Adjusted y based on title)
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.text("Angebotsdetails:", 20, y);
      y += 8;
      doc.setFontSize(9.5);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      doc.text(`Reinigungsart: ${data.cleaningType}`, 20, y);
      doc.text(`Frequenz: ${data.frequency}`, 110, y);
      y += 15;

      // Checklist section
      const selectedChecklist = (data.checklist || [])
        .filter((c: any) => c.selected)
        .map((c: any) => [`• ${c.item}`, c.frequency || '1x wöchentlich']);
        
      const customChecklist = (data.customItems || []).map((item: string) => [`• ${item}`, '-']);
      const fullChecklistTableData = [...selectedChecklist, ...customChecklist];

      if (fullChecklistTableData.length > 0) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text("Leistungsverzeichnis:", 20, y);
        y += 5;
        
        autoTable(doc, {
          startY: y,
          head: [['Leistung', 'Frequenz']],
          body: fullChecklistTableData,
          theme: 'plain',
          headStyles: { fontSize: 9, fontStyle: 'bold', textColor: brandDark },
          styles: { 
            fontSize: 10, 
            cellPadding: 2, 
            textColor: brandGray,
            font: 'helvetica'
          },
          columnStyles: {
            1: { halign: 'right', cellWidth: 40 }
          },
          margin: { left: 22, right: 20 }
        });
        
        y = (doc as any).lastAutoTable.finalY + 12;
      }

      // Costs Table
      if (y > 250) { doc.addPage(); addLogo(); y = 40; }
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.text("Kostenübersicht:", 20, y);
      y += 6;
      const qItems = Array.isArray(data.items) ? data.items : (typeof data.items === 'string' ? JSON.parse(data.items) : []);
      const tableBody = (qItems || []).map((item: any) => {
        const qty = parseNum(item.quantity);
        const price = parseNum(item.unit_price || item.unitPrice);
        return [
          item.description,
          qty,
          fmt(price),
          fmt(qty * price)
        ];
      });

      autoTable(doc, {
        startY: y,
        head: [['Beschreibung', 'Anz.', 'Einzelpreis', 'Gesamt']],
        body: tableBody,
        theme: 'grid',
        headStyles: { fillColor: brandDark, textColor: 255, halign: 'center' },
        styles: { fontSize: 8.5, cellPadding: 2.5, lineColor: [240, 240, 240] },
        columnStyles: { 1: { halign: 'center' }, 2: { halign: 'right' }, 3: { halign: 'right' } },
        margin: { left: 20, right: 20 }
      });

      y = (doc as any).lastAutoTable.finalY + 12;

      // Totals Card
      const totals = calculateInvoiceTotals(data.items || [], data.isVatExempt, data.discount, data.discountType);
      
      // Increased card height for more details
      if (y > 215) { doc.addPage(); addLogo(); y = 40; }
      
      doc.setFillColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.roundedRect(120, y, 70, 65, 5, 5, 'F');
      
      let totalsY = y + 12;
      doc.setFontSize(8);
      doc.setTextColor(200, 200, 200);
      doc.setFont('helvetica', 'normal');
      
      doc.text("Zwischensumme (Netto):", 125, totalsY);
      doc.text(fmt(totals.subtotal), 185, totalsY, { align: 'right' });
      totalsY += 8;

      if (totals.discount > 0) {
        const discountLabel = data.discountType === 'percent' ? `Rabatt (${data.discount}%)` : 'Rabatt (Abzug)';
        doc.text(discountLabel, 125, totalsY);
        doc.text(`- ${fmt(totals.discount)}`, 185, totalsY, { align: 'right' });
        totalsY += 8;
        
        doc.text("Gesamt Netto:", 125, totalsY);
        doc.text(fmt(totals.netAmount), 185, totalsY, { align: 'right' });
        totalsY += 8;
      }

      if (!data.isVatExempt) {
        doc.text("zzgl. 19% MwSt.:", 125, totalsY);
        doc.text(fmt(totals.vatTotal), 185, totalsY, { align: 'right' });
        totalsY += 10;
      } else {
        doc.setFontSize(7);
        doc.text("Reverse Charge (§ 13b UStG)", 125, totalsY);
        totalsY += 10;
      }
      
      doc.setFontSize(14);
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.text("Gesamtbetrag:", 125, totalsY + 4);
      doc.text(fmt(totals.amount), 185, totalsY + 4, { align: 'right' });
      
      y += 80;

      // Legal VAT Note
      const taxNoteText = data.taxNote || data.tax_note || (data.isVatExempt ? TAX_NOTES.reverse_charge : TAX_NOTES.standard);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      doc.text(taxNoteText, 20, y - 8, { align: 'left', maxWidth: 170 });

      // Notes & Legally
      if (data.notes) {
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        
        const splitNotes = doc.splitTextToSize(data.notes, 170);
        
        // Safety height check for the whole notes block
        if (y + 12 + (splitNotes.length * 6) > 275) { 
          doc.addPage(); 
          addLogo(); 
          y = 40; 
        }
        
        doc.text("Zusätzliche Vereinbarungen:", 20, y);
        y += 8;
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        
        // Render as clean justified paragraph
        y = renderJustifiedParagraph(doc, data.notes, 20, y, 170, 6);
        y += 15;
      }

      if (y > 275) { doc.addPage(); addLogo(); y = 40; }
      doc.setFontSize(8);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      y = renderJustifiedParagraph(doc, "Hinweis: Dieses Angebot ist freibleibend. Ein verbindlicher Vertrag kommt erst durch beidseitige Unterzeichnung zustande.", 20, y, 170, 4.5);

      addFooter();
      doc.save(`Angebot_${data.clientName || 'Kunde'}_${data.quoteNumber || 'Draft'}.pdf`);
      return doc;
    } catch (err: any) {
      console.error("PDF Generation Error (Quote):", err);
      alert(`Fehler beim Erstellen des Angebots-PDFs: ${err.message || 'Unbekannter Fehler'}`);
      return null;
    }
  };

  const handleSaveQuote = async () => {
    try {
      const url = quoteForm.id ? `/api/admin/quotes/${quoteForm.id}` : '/api/admin/quotes';
      const method = quoteForm.id ? 'PUT' : 'POST';
      
      const res = await authFetch(url, {
        method,
        body: JSON.stringify(quoteForm)
      });
      if (res.ok) {
        let quoteId = quoteForm.id;
        try {
          const resData = await res.json();
          if (resData && resData.id) {
            quoteId = resData.id;
          }
        } catch (e) {
          console.error("Could not parse response JSON on quote save", e);
        }

        const pdfData = {
          ...quoteForm,
          id: quoteId
        };
        const pdfDoc = await handleGenerateQuotePDF(pdfData);

        // Upload generated PDF to Cloud Storage and link it to the quote on the backend
        if (pdfDoc && quoteId) {
          try {
            const pdfBlob = pdfDoc.output('blob');
            const pdfFile = new File([pdfBlob], `${quoteForm.clientName || 'Kunde'}_Angebot_${quoteForm.quoteNumber || 'Draft'}.pdf`, { type: 'application/pdf' });
            
            const formData = new FormData();
            formData.append('file', pdfFile);
            
            // Upload the PDF
            const uploadRes = await fetchAPI('/api/customer-documents/upload', {
              method: 'POST',
              body: formData
            });
            
            if (uploadRes && uploadRes.fileUrl) {
              const fileUrl = uploadRes.fileUrl;
              // Update quote record with pdfUrl
              const updateUrl = `/api/admin/quotes/${quoteId}`;
              await authFetch(updateUrl, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  ...quoteForm,
                  pdfUrl: fileUrl
                })
              });
            }
          } catch (uploadErr) {
            console.error("Error uploading quote PDF automatically:", uploadErr);
          }
        }

        alert(quoteForm.id ? 'Angebot erfolgreich aktualisiert!' : 'Angebot erfolgreich gespeichert!');
        fetchData();
        // Reset quote form but PERSIST checklist and customItems as requested
        setQuoteForm(prev => ({
          id: null,
          quoteNumber: `AN-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`,
          date: new Date().toISOString().split('T')[0],
          clientName: '',
          clientCompany: '',
          clientAddress: '',
          clientEmail: '',
          clientPhone: '',
          cleaningType: 'Unterhaltsreinigung',
          frequency: '1x pro Woche',
          items: [
            { description: 'Gebäudereinigung Service', quantity: 1, unitPrice: 0, total: 0 }
          ],
          checklist: prev.checklist,
          customItems: prev.customItems,
          taxNote: prev.taxNote,
          notes: '',
          discount: 0,
          discountType: 'fixed',
          isVatExempt: prev.isVatExempt
        }));
      }
    } catch (err) {
      console.error(err);
      alert('Fehler beim Speichern des Angebots');
    }
  };

  const handleDeleteQuote = async (id: string, skipConfirm = false) => {
    if (!id) {
      console.error('Delete Quote Error: No ID provided');
      return;
    }
    if (!skipConfirm && !confirm('Möchten Sie dieses Angebot wirklich dauerhaft löschen?')) return;
    
    try {
      console.log(`Deleting quote with ID: ${id}`);
      const res = await authFetch(`/api/admin/quotes/${id}`, { 
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (res.ok) {
        alert('Angebot erfolgreich gelöscht.');
        await fetchData();
      } else {
        const errorData = await res.json().catch(() => ({}));
        alert(`Fehler beim Löschen des Angebots: ${errorData.error || 'Serverfehler'}`);
      }
    } catch (err: any) {
      console.error('Delete Quote Error:', err);
      alert('Fehler beim Löschen des Angebots: ' + (err.message || 'Netzwerkfehler'));
    }
  };

  const handleQuoteStatusUpdate = async (id: string, status: string, skipConfirm = false) => {
    if (status === 'cancelled' && !skipConfirm && !confirm('Möchten Sie dieses Angebot wirklich stornieren?')) return;
    try {
      const res = await authFetch(`/api/admin/quotes/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        alert(status === 'cancelled' ? 'Angebot erfolgreich storniert.' : 'Status erfolgreich aktualisiert.');
        fetchData();
      }
    } catch (err: any) { 
      console.error(err);
      alert('Fehler beim Aktualisieren des Status: ' + (err.message || 'Unbekannter Fehler'));
    }
  };

  const handleDeleteAppointment = async (id: string) => {
    if (!confirm('Möchten Sie diesen Termin wirklich löschen?')) return;
    try {
      const res = await authFetch(`/api/admin/appointments/${id}`, { method: 'DELETE' });
      if (res.ok) fetchAppointments();
    } catch (err) {
      console.error(err);
    }
  };

  const fetchReports = async () => {
    try {
      const res = await authFetch('/api/admin/reports');
      if (res.ok) setReports(await res.json());
    } catch (err) {
      console.error(err);
    }
  };

  const fetchContactMessages = async () => {
    try {
      const res = await authFetch('/api/admin/contact');
      if (res.ok) setContactMessages(await res.json());
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateMessageStatus = async (id: string, status: string) => {
    try {
      const res = await authFetch(`/api/admin/contact/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) fetchContactMessages();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteMessage = async (id: string) => {
    if (!confirm('Anfrage wirklich löschen?')) return;
    try {
      const res = await authFetch(`/api/admin/contact/${id}`, { method: 'DELETE' });
      if (res.ok) fetchContactMessages();
    } catch (err) {
      console.error(err);
    }
  };

  const handleViewReport = async (report: any) => {
    try {
      const res = await authFetch(`/api/client/reports/${report.client_id}`);
      if (res.ok) {
        const clientReports = await res.json();
        const fullReport = clientReports.find((r: any) => r.id === report.id);
        if (fullReport) {
          setViewingReport(fullReport);
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const calculateOpsStats = () => {
    const activeBuildings = buildings.filter(b => b.status === 'active').length;
    const lowStock = inventory.filter(i => i.currentQuantity <= i.minQuantity).length;
    const outOfStock = inventory.filter(i => i.currentQuantity === 0).length;
    const completedToday = visits.filter(v => v.date === new Date().toISOString().split('T')[0] && v.status === 'completed').length;
    const pendingToday = visits.filter(v => v.date === new Date().toISOString().split('T')[0] && v.status === 'pending').length;
    
    return { activeBuildings, lowStock, outOfStock, completedToday, pendingToday };
  };

  const handleDownloadOpsPDF = (type: string, data?: any) => {
    const doc = new jsPDF();
    
    // Styling constants
    const brandBlue: [number, number, number] = [0, 119, 255];
    const brandDark: [number, number, number] = [15, 23, 42];
    const brandGray: [number, number, number] = [100, 116, 139];
    const lightGray: [number, number, number] = [248, 250, 252];
    const borderGray: [number, number, number] = [226, 232, 240];

    const addLogo = () => {
      try {
        doc.addImage(COMPANY_INFO.logo, 'PNG', 20, 18, 45, 18);
      } catch (e) {
        console.error("Logo could not be added", e);
      }
    };

    const addFooter = () => {
      const pageCount = (doc as any).internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(180, 180, 180);
        doc.text(`${COMPANY_INFO.name} | Schellingstr. 12, 07548 Gera | Seite ${i} von ${pageCount}`, 105, 292, { align: 'center' });
      }
    };

    // Top Accent Bar
    doc.setFillColor(brandBlue[0], brandBlue[1], brandBlue[2]);
    doc.rect(0, 0, 210, 15, 'F');

    addLogo();

    doc.setFontSize(14);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.setFont("helvetica", "bold");
    doc.text(settings.company_name || COMPANY_INFO.name, 190, 30, { align: 'right' });
    
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.text(settings.company_address || COMPANY_INFO.address, 190, 35, { align: 'right' });
    doc.text(`${settings.company_phone || COMPANY_INFO.phone} | ${settings.company_email || COMPANY_INFO.email}`, 190, 39, { align: 'right' });

    doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
    doc.line(20, 50, 190, 50);

    doc.setFontSize(22);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.setFont("helvetica", "bold");
    
    let title = "OPERATIVER BERICHT";
    if (type === 'shopping_list') title = "EINKAUFSLISTE";
    if (type === 'weekly_schedule') title = "WOCHENPLAN";
    
    doc.text(title, 20, 70);
    
    doc.setFontSize(10);
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.setFont("helvetica", "normal");
    doc.text(`Erstellt am: ${new Date().toLocaleDateString('de-DE')}`, 20, 78);

    if (type === 'shopping_list') {
      const shoppingData = inventory
        .filter(i => i.currentQuantity <= i.minQuantity)
        .map(i => [i.name, i.category, `${i.idealQuantity - i.currentQuantity} ${i.unit}`, i.supplier || '-']);
      
      autoTable(doc, {
        startY: 90,
        head: [['Produkt / Artigo', 'Kategorie', 'Bedarf / Quantidade', 'Lieferant']],
        body: shoppingData,
        theme: 'grid',
        headStyles: { fillColor: brandDark, textColor: 255 },
        styles: { fontSize: 8.5, cellPadding: 3, lineColor: [240, 240, 240] },
        margin: { left: 20, right: 20 }
      });
    } else if (type === 'weekly_schedule') {
      const days = [
        { de: 'Montag', en: 'monday' },
        { de: 'Dienstag', en: 'tuesday' },
        { de: 'Mittwoch', en: 'wednesday' },
        { de: 'Donnerstag', en: 'thursday' },
        { de: 'Freitag', en: 'friday' }
      ];
      let y = 95;
      
      days.forEach(day => {
        const dayTasks = weeklySchedule[day.en as keyof typeof weeklySchedule] || [];
        if (dayTasks.length === 0) return;
        
        if (y > 250) { doc.addPage(); addLogo(); y = 40; }
        
        doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
        doc.rect(20, y, 170, 8, 'F');
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text(day.de.toUpperCase(), 25, y + 6);
        y += 12;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        
        dayTasks.forEach((task: any) => {
          if (y > 275) { doc.addPage(); addLogo(); y = 40; }
          doc.text(`• ${task.buildingName}`, 25, y);
          doc.setFontSize(8);
          doc.text(`${task.estimatedDuration} min`, 160, y, { align: 'right' });
          doc.setFontSize(9);
          y += 6;
        });
        y += 4;
      });
    }
    
    addFooter();
    doc.save(`Ops_${type}_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const handleGenerateDeclarationPDF = () => {
    const doc = new jsPDF();
    
    // Styling constants
    const brandBlue: [number, number, number] = [0, 119, 255];
    const brandDark: [number, number, number] = [15, 23, 42];
    const brandGray: [number, number, number] = [100, 116, 139];
    const borderGray: [number, number, number] = [180, 180, 180];

    const addLogo = () => {
      try {
        doc.addImage(COMPANY_INFO.logo, 'PNG', 20, 18, 45, 18);
      } catch (e) {
        console.error("Logo could not be added", e);
      }
    };

    const addFooter = () => {
      doc.setFontSize(8);
      doc.setTextColor(180, 180, 180);
      doc.setFont("helvetica", "normal");
      
      const footerY = 280;
      doc.line(20, footerY - 5, 190, footerY - 5);
      doc.text(COMPANY_INFO.name, 20, footerY);
      doc.text(settings.company_address || COMPANY_INFO.address, 20, footerY + 4);
      doc.text(`Tel: ${settings.company_phone || COMPANY_INFO.phone} | Email: ${settings.company_email || COMPANY_INFO.email}`, 20, footerY + 8);
      doc.text(`Steuernummer: ${declarationForm.steuernummer}`, 20, footerY + 12);
      
      doc.text("Criattus Solutions Cleaner GbR | Internes Dokument", 190, footerY, { align: 'right' });
    };

    // Layout Header
    addLogo();

    doc.setFontSize(14);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.setFont("helvetica", "bold");
    doc.text(settings.company_name || COMPANY_INFO.name, 190, 25, { align: 'right' });

    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.text(settings.company_address || COMPANY_INFO.address, 190, 30, { align: 'right' });
    doc.text(`Tel: ${settings.company_phone || COMPANY_INFO.phone}`, 190, 34, { align: 'right' });
    doc.text(settings.company_email || COMPANY_INFO.email, 190, 38, { align: 'right' });

    // Horizontal Line
    doc.setDrawColor(200, 200, 200);
    doc.line(20, 50, 190, 50);

    // Date, Place and Document Number
    doc.setFontSize(10);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.text(`${declarationForm.city}, den ${new Date(declarationForm.date).toLocaleDateString('de-DE')}`, 190, 65, { align: 'right' });
    if (declarationForm.docNumber) {
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
      doc.text(`Dokumenten-Nr: ${declarationForm.docNumber}`, 20, 65);
      doc.setFont('helvetica', 'normal');
    }

    // Title
    const titleMap: Record<string, string> = {
      employee: 'Arbeitsbescheinigung',
      partnership: 'Bestätigung der Gesellschaftertätigkeit',
      owner: 'Bescheinigung der Inhabertätigkeit'
    };

    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text(titleMap[declarationForm.type] || 'Bescheinigung', 20, 85);

    // Body Text
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(50, 50, 50);

    let bodyText = "";
    if (declarationForm.type === 'employee') {
      bodyText = `Hiermit bestätigen wir, dass Herr/Frau ${declarationForm.name || '[NAME]'}, geboren am ${declarationForm.birthDate || '[GEBURTSDATUM]'}, wohnhaft in ${declarationForm.address || '[ADRESSE]'}, seit dem ${new Date(declarationForm.startDate).toLocaleDateString('de-DE')} in unserem Unternehmen ${settings.company_name || COMPANY_INFO.name} in der Position als ${declarationForm.role || '[POSITION]'} tätig ist.\n\n`;
      
      if (declarationForm.customText) {
        bodyText += declarationForm.customText + "\n\n";
      } else {
        bodyText += `Herr/Frau ${declarationForm.name || '[NAME]'} führt seine/ihre Tätigkeit gewissenhaft und zur vollsten Zufriedenheit des Unternehmens aus. Diese Bescheinigung wird auf ausdrücklichen Wunsch ausgestellt.\n\n`;
      }
    } else if (declarationForm.type === 'partnership') {
      bodyText = `Hiermit wird bestätigt, dass Herr/Frau ${declarationForm.name || '[NAME]'}, geboren am ${declarationForm.birthDate || '[GEBURTSDATUM]'}, wohnhaft in ${declarationForm.address || '[ADRESSE]'}, aktiver Gesellschafter/Partner der Criattus Solutions Cleaner GbR ist.\n\n`;
      bodyText += `Die Tätigkeit umfasst die Geschäftsführung sowie die operative Leitung des Unternehmens seit dem ${new Date(declarationForm.startDate).toLocaleDateString('de-DE')}.\n\n`;
      if (declarationForm.customText) bodyText += declarationForm.customText + "\n\n";
    } else {
      // Owner / Self
      bodyText = `Hiermit bestätige ich, Thayara Soares Ferreira, in meiner Funktion als Geschäftsführung der Criattus Solutions Cleaner GbR, dass ich im Rahmen meiner unternehmerischen Tätigkeit regelmäßig in der Zeit von [UHRZEIT] bis [UHRZEIT] für das Unternehmen tätig bin.\n\n`;
      bodyText += `Diese Bestätigung dient behördlichen Zwecken sowie dem Nachweis der aktiven Geschäftsführungstätigkeit vor Ort.\n\n`;
      if (declarationForm.customText) bodyText += declarationForm.customText + "\n\n";
    }

    // Robust text rendering with page break support and justification
    let currentY = 105;
    const paragraphs = bodyText.split("\n\n");
    paragraphs.forEach((para) => {
      const trimmed = para.trim();
      if (!trimmed) return;
      const lines = doc.splitTextToSize(trimmed, 170);
      if (currentY + (lines.length * 6) > 265) {
        doc.addPage();
        addLogo();
        currentY = 40;
      }
      doc.setFontSize(11);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(50, 50, 50);
      currentY = renderJustifiedParagraph(doc, trimmed, 20, currentY, 170, 6);
      currentY += 4;
    });
    
    // Signature Section starts after the text
    let finalY = currentY + 20; 
    
    // If signature block won't fit above footer (starts at 275)
    if (finalY > 220) {
      doc.addPage();
      addLogo();
      finalY = 40;
    }

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Ort und Datum: ${declarationForm.city}, den ${new Date(declarationForm.date).toLocaleDateString('de-DE')}`, 20, finalY);
    finalY += 15;

    doc.text("Mit freundlichen Grüßen,", 20, finalY);
    finalY += 25; // Space for the actual handwriting signature

    doc.line(20, finalY, 100, finalY); 
    finalY += 8;
    doc.setFont("helvetica", "bold");
    doc.text("Thayara Soares Ferreira", 20, finalY);
    finalY += 6;
    doc.setFont("helvetica", "normal");
    doc.text("Geschäftsführung", 20, finalY);
    finalY += 6;
    doc.text(settings.company_name || COMPANY_INFO.name, 20, finalY);

    addFooter();

    doc.save(`Bescheinigung_${declarationForm.name.replace(/\s+/g, '_') || 'Intern'}.pdf`);
  };

  const handleGenerateLetterPDF = (letterData?: any) => {
    const data = letterData || customerLetterForm;
    const doc = new jsPDF();
    
    // Styling constants
    const brandBlue: [number, number, number] = [0, 119, 255];
    const brandDark: [number, number, number] = [15, 23, 42];
    const brandGray: [number, number, number] = [100, 116, 139];
    const borderGray: [number, number, number] = [180, 180, 180];

    const addLogo = () => {
      try {
        doc.addImage(COMPANY_INFO.logo, 'PNG', 20, 18, 45, 18);
      } catch (e) {
        console.error("Logo could not be added", e);
      }
    };

    const addFooter = () => {
      if (!data.showCompanyDetails) return;
      doc.setFontSize(8);
      doc.setTextColor(180, 180, 180);
      doc.setFont("helvetica", "normal");
      
      const footerY = 280;
      doc.line(20, footerY - 5, 190, footerY - 5);
      doc.text(COMPANY_INFO.name, 20, footerY);
      doc.text(settings.company_address || COMPANY_INFO.address, 20, footerY + 4);
      doc.text(`Tel: ${settings.company_phone || COMPANY_INFO.phone} | Email: ${settings.company_email || COMPANY_INFO.email}`, 20, footerY + 8);
      doc.text(`Steuernummer: 161/221/05432`, 20, footerY + 12);
      
      doc.text("Criattus Solutions Cleaner GbR | Kundenanschreiben", 190, footerY, { align: 'right' });
    };

    // Layout Header
    if (data.showCompanyDetails) {
      addLogo();

      doc.setFontSize(14);
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.setFont("helvetica", "bold");
      doc.text(settings.company_name || COMPANY_INFO.name, 190, 25, { align: 'right' });

      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      doc.text(settings.company_address || COMPANY_INFO.address, 190, 30, { align: 'right' });
      doc.text(`Tel: ${settings.company_phone || COMPANY_INFO.phone}`, 190, 34, { align: 'right' });
      doc.text(settings.company_email || COMPANY_INFO.email, 190, 38, { align: 'right' });

      doc.setDrawColor(200, 200, 200);
      doc.line(20, 50, 190, 50);
    }

    // Recipient Box (DIN 5008 Address Field Position: Left, around Y=55 to Y=85)
    doc.setFontSize(8);
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.setFont("helvetica", "light");
    doc.text(`${settings.company_name || COMPANY_INFO.name} • ${settings.company_address || COMPANY_INFO.address}`, 20, 58);
    doc.line(20, 59, 100, 59);

    doc.setFontSize(10);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.setFont("helvetica", "bold");
    const fullName = `${data.firstName || ''} ${data.lastName || ''}`.trim() || '[Kundenname]';
    doc.text(fullName, 20, 65);
    
    doc.setFont("helvetica", "normal");
    if (data.address) {
      doc.text(data.address, 20, 70);
    }
    if (data.zipCity) {
      doc.text(data.zipCity, 20, 75);
    }
    if (data.email || data.phone) {
      const contactInfo = [data.email, data.phone].filter(Boolean).join(" | ");
      doc.setFontSize(9);
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      doc.text(contactInfo, 20, 81);
    }

    // Date and Document number on the right
    doc.setFontSize(10);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.setFont("helvetica", "normal");
    const letterDate = data.date ? new Date(data.date).toLocaleDateString('de-DE') : new Date().toLocaleDateString('de-DE');
    doc.text(`Gera, den ${letterDate}`, 190, 65, { align: 'right' });
    
    if (data.docNumber) {
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
      doc.text(`Dokumenten-Nr: ${data.docNumber}`, 190, 71, { align: 'right' });
      doc.setFont('helvetica', 'normal');
    }

    // Subject Line
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.text(data.subject || 'Mitteilung', 20, 100);

    // Message Body
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(50, 50, 50);

    const bodyText = data.message || 'Sehr geehrte Damen und Herren,\n\n[Schreiben Sie hier Ihre Nachricht...]';
    
    let currentY = 112;
    const paragraphs = bodyText.split("\n\n");
    paragraphs.forEach((para) => {
      const trimmed = para.trim();
      if (!trimmed) return;
      const lines = doc.splitTextToSize(trimmed, 170);
      if (currentY + (lines.length * 6) > 265) {
        doc.addPage();
        if (data.showCompanyDetails) {
          addLogo();
        }
        currentY = 40;
      }
      doc.setFontSize(11);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(50, 50, 50);
      currentY = renderJustifiedParagraph(doc, trimmed, 20, currentY, 170, 6);
      currentY += 4;
    });

    // Signature Area
    let finalY = currentY + 15;
    if (finalY > 220) {
      doc.addPage();
      if (data.showCompanyDetails) {
        addLogo();
      }
      finalY = 40;
    }

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("Mit freundlichen Grüßen,", 20, finalY);
    
    finalY += 25; // Space for the actual signature
    doc.line(20, finalY, 100, finalY);
    finalY += 8;
    
    doc.setFont("helvetica", "bold");
    doc.text(data.signatureName || 'Thayara Soares Ferreira', 20, finalY);
    finalY += 6;
    doc.setFont("helvetica", "normal");
    doc.text(data.signatureTitle || 'Geschäftsführung', 20, finalY);
    finalY += 6;
    doc.text(settings.company_name || COMPANY_INFO.name, 20, finalY);

    if (data.showCompanyDetails) {
      addFooter();
    }

    doc.save(`Kundenanschreiben_${fullName.replace(/\s+/g, '_')}_${letterDate}.pdf`);
  };

  const handleSaveCustomerLetter = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const method = customerLetterForm.id ? 'PUT' : 'POST';
      const url = customerLetterForm.id 
        ? `/api/admin/customer-letters/${customerLetterForm.id}` 
        : '/api/admin/customer-letters';
      
      const res = await authFetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(customerLetterForm)
      });

      if (res.ok) {
        // Automatically download the PDF to match "gerado um pdf"
        handleGenerateLetterPDF();
        
        // Reset form to default (generate a new docNumber)
        setCustomerLetterForm({
          id: '',
          firstName: '',
          lastName: '',
          phone: '',
          email: '',
          address: '',
          zipCity: '',
          docNumber: `KS-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`,
          date: new Date().toISOString().split('T')[0],
          subject: '',
          message: '',
          showCompanyDetails: true,
          signatureName: 'Thayara Soares Ferreira',
          signatureTitle: 'Geschäftsführung'
        });

        // Re-fetch letters
        const listRes = await authFetch('/api/admin/customer-letters');
        if (listRes.ok) setCustomerLetters(await listRes.json());
      } else {
        alert('Fehler beim Speichern des Briefes.');
      }
    } catch (err) {
      console.error('Error saving letter:', err);
    }
  };

  const handleDeleteCustomerLetter = async (id: string) => {
    try {
      const res = await authFetch(`/api/admin/customer-letters/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setCustomerLetters(prev => prev.filter(l => l.id !== id));
      } else {
        alert('Fehler beim Löschen des Briefes.');
      }
    } catch (err) {
      console.error('Error deleting letter:', err);
    }
  };

  useEffect(() => {
    localStorage.setItem('quote_checklist', JSON.stringify(quoteForm.checklist));
    localStorage.setItem('quote_custom_items', JSON.stringify(quoteForm.customItems));
  }, [quoteForm.checklist, quoteForm.customItems]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      // Use individual try-catches to ensure one failure doesn't block everything
      const fetchClients = async () => {
        try {
          const data = await api.getAdminClients();
          setClients(data);
        } catch (err) { console.error('Error fetching clients:', err); }
      };

      const fetchAppointmentsData = async () => {
        try {
          const res = await authFetch('/api/admin/appointments');
          if (res.ok) setAppointments(await res.json());
        } catch (err) { console.error('Error fetching appointments:', err); }
      };

      const fetchInvoicesData = async () => {
        try {
          const res = await authFetch('/api/admin/invoices');
          if (res.ok) setInvoices(await res.json());
        } catch (err) { console.error('Error fetching invoices:', err); }
      };

      const fetchSuppliersData = async () => {
        try {
          const res = await authFetch('/api/suppliers');
          if (res.ok) setSuppliers(await res.json());
        } catch (err) { console.error('Error fetching suppliers:', err); }
      };

      const fetchContractsData = async () => {
        try {
          const res = await authFetch('/api/admin/contracts');
          if (res.ok) setContracts(await res.json());
        } catch (err) { console.error('Error fetching contracts:', err); }
      };

      const fetchPrivateContractsData = async () => {
        try {
          const res = await authFetch('/api/admin/private-contracts');
          if (res.ok) setPrivateContracts(await res.json());
        } catch (err) { console.error('Error fetching private contracts:', err); }
      };

      const fetchQuotesData = async () => {
        try {
          const res = await authFetch('/api/admin/quotes');
          if (res.ok) setQuotes(await res.json());
        } catch (err) { console.error('Error fetching quotes:', err); }
      };

      const fetchCustomerLettersData = async () => {
        try {
          const res = await authFetch('/api/admin/customer-letters');
          if (res.ok) setCustomerLetters(await res.json());
        } catch (err) { console.error('Error fetching customer letters:', err); }
      };

      const fetchCustomerAppointmentsData = async () => {
        try {
          const res = await authFetch('/api/customer-appointments');
          if (res.ok) {
            setCustomerAppointments(await res.json());
          }
        } catch (err) {
          console.error('Error fetching customer appointments:', err);
        }
      };

      const fetchOpsData = async () => {
        try {
          const [bRes, iRes, sRes, vRes] = await Promise.all([
            authFetch('/api/admin/ops/buildings'),
            authFetch('/api/admin/ops/inventory'),
            authFetch('/api/admin/ops/schedule'),
            authFetch('/api/admin/ops/visits')
          ]);
          if (bRes.ok) setBuildings(await bRes.json());
          if (iRes.ok) setInventory(await iRes.json());
          if (sRes.ok) setWeeklySchedule(await sRes.json());
          if (vRes.ok) setVisits(await vRes.json());
        } catch (err) { console.error('Error fetching ops data:', err); }
      };

      const fetchSepaClientsData = async () => {
        try {
          setSepaClientsLoading(true);
          const data = await api.getSepaClients();
          setSepaClients(data || []);
        } catch (err) {
          console.error('Error fetching SEPA clients:', err);
        } finally {
          setSepaClientsLoading(false);
        }
      };

      await Promise.all([
        fetchClients(),
        fetchAppointmentsData(),
        fetchInvoicesData(),
        fetchSuppliersData(),
        fetchContractsData(),
        fetchPrivateContractsData(),
        fetchQuotesData(),
        fetchCustomerLettersData(),
        fetchCustomerAppointmentsData(),
        fetchSepaClientsData()
      ]);
      
      fetchReports();
      fetchContactMessages();
      fetchGallery();
      fetchVideos();
      fetchServiceAreas();
      fetchSettings();
      fetchOpsData();
    } catch (err) {
      console.error('General fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Admin Customer Appointments logic handlers
  const handleCustAppStatusChange = async (appId: string, newStatus: string) => {
    try {
      const res = await authFetch(`/api/customer-appointments/${appId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        setCustomerAppointments(customerAppointments.map(app => 
          app.id === appId ? { ...app, status: newStatus } : app
        ));
      } else {
        const errData = await res.json();
        alert(`Fehler beim Aktualisieren: ${errData.message || 'Serverfehler'}`);
      }
    } catch (err) {
      console.error('Error changing status:', err);
      alert('Fehler beim Aktualisieren des Terminstatuts.');
    }
  };

  const handleCustAppDelete = async (appId: string) => {
    if (!confirm('Möchten Sie diesen Termin wirklich unwiderruflich löschen?')) return;
    try {
      const res = await authFetch(`/api/customer-appointments/${appId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setCustomerAppointments(customerAppointments.filter(app => app.id !== appId));
      } else {
        alert('Fehler beim Löschen des Termins.');
      }
    } catch (err) {
      console.error('Error deleting customer appointment:', err);
      alert('Fehler beim Löschen des Termins.');
    }
  };

  const handleCustAppSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!custAppFormClientId || !custAppFormDate || !custAppFormStartTime) {
      alert('Bitte füllen Sie alle Pflichtfelder aus.');
      return;
    }

    const matchedClient = clients.find(c => c.id === custAppFormClientId);
    if (!matchedClient) {
      alert('Ungültiger Kunde ausgewählt.');
      return;
    }

    try {
      const payload = {
        customerId: custAppFormClientId,
        customerName: matchedClient.name || 'Kunde',
        customerEmail: matchedClient.email || '',
        serviceType: custAppFormServiceType,
        objectAddress: matchedClient.address || '',
        date: custAppFormDate,
        startTime: custAppFormStartTime,
        durationHours: Number(custAppFormDuration),
        durationInWords: custAppFormDurationText,
        notes: custAppFormNotes,
        status: custAppFormStatus,
        source: 'admin'
      };

      if (custAppModalAction === 'create') {
        const res = await authFetch('/api/customer-appointments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const newApp = await res.json();
          setCustomerAppointments([newApp, ...customerAppointments]);
          setIsCustAppModalOpen(false);
        } else {
          const errData = await res.json();
          alert(`Fehler beim Erstellen: ${errData.error || errData.message || 'Serverfehler'}`);
        }
      } else if (custAppModalAction === 'edit' && custAppSelectedApp) {
        const res = await authFetch(`/api/customer-appointments/${custAppSelectedApp.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (res.ok) {
          const updatedApp = await res.json();
          setCustomerAppointments(customerAppointments.map(app => 
            app.id === custAppSelectedApp.id ? updatedApp : app
          ));
          setIsCustAppModalOpen(false);
        } else {
          const errData = await res.json();
          alert(`Fehler beim Speichern: ${errData.error || errData.message || 'Serverfehler'}`);
        }
      }
    } catch (err) {
      console.error('Error saving customer appointment:', err);
      alert('Fehler beim Speichern des Termins.');
    }
  };

  const handleCustAppOpenEdit = (app: any) => {
    setCustAppSelectedApp(app);
    setCustAppModalAction('edit');
    setCustAppFormClientId(app.customerId);
    setCustAppFormServiceType(app.serviceType);
    setCustAppFormDate(app.date);
    setCustAppFormStartTime(app.startTime);
    setCustAppFormDuration(app.durationHours || 3);
    setCustAppFormDurationText(app.durationInWords || '');
    setCustAppFormNotes(app.notes || '');
    setCustAppFormStatus(app.status || 'Bestätigt');
    setIsCustAppModalOpen(true);
  };

  const handleCustAppOpenCreate = () => {
    setCustAppSelectedApp(null);
    setCustAppModalAction('create');
    setCustAppFormClientId('');
    setCustAppFormServiceType('Unterhaltsreinigung');
    setCustAppFormDate(new Date().toISOString().split('T')[0]);
    setCustAppFormStartTime('08:00');
    setCustAppFormDuration(3);
    setCustAppFormDurationText('');
    setCustAppFormNotes('');
    setCustAppFormStatus('Bestätigt');
    setIsCustAppModalOpen(true);
  };

  const handleAddInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoiceForm.customClientMode && !selectedClient) {
      alert('Bitte wählen Sie zuerst einen Kunden aus.');
      return;
    }
    if (invoiceForm.customClientMode && !invoiceForm.clientName.trim()) {
      alert('Bitte geben Sie den Kundennamen ein.');
      return;
    }

    const { subtotal, discount, netAmount, vatTotal, amount } = calculateInvoiceTotals(invoiceForm.items, invoiceForm.isVatExempt, invoiceForm.discount, invoiceForm.discountType);

    try {
      const url = invoiceForm.id ? `/api/admin/invoices/${invoiceForm.id}` : '/api/admin/invoices';
      const method = invoiceForm.id ? 'PUT' : 'POST';
      
      const payload = {
        ...invoiceForm, 
        clientId: invoiceForm.customClientMode ? null : (selectedClient?.id || null),
        clientName: invoiceForm.customClientMode ? invoiceForm.clientName : (selectedClient?.name || ''),
        clientAddress: invoiceForm.customClientMode ? invoiceForm.clientAddress : (selectedClient?.address || ''),
        clientNumber: invoiceForm.customClientMode ? invoiceForm.clientNumber : (selectedClient?.client_number || ''),
        clientEmail: invoiceForm.customClientMode ? invoiceForm.clientEmail : (selectedClient?.email || ''),
        subtotal,
        discount, // Calculated amount
        raw_discount: invoiceForm.discount,
        discount_type: invoiceForm.discountType,
        netAmount,
        vatTotal,
        amount,
        paymentType: activeTab === 'invoices_klarna' ? 'klarna' : (activeTab === 'invoices_wise' ? 'wise' : (activeTab === 'invoices_wise_adelma' ? 'wise_adelma' : (activeTab === 'invoices_private' ? 'private' : 'standard')))
      };

      const res = await authFetch(url, {
        method,
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const result = await res.json();
        alert(invoiceForm.id ? 'Rechnung erfolgreich aktualisiert!' : 'Rechnung erfolgreich erstellt!');
        
        // Automatically generate PDF & upload (to trigger email)
        await handleDownloadInvoicePDF({
          ...invoiceForm,
          id: result.id || invoiceForm.id,
          client_id: invoiceForm.customClientMode ? null : (selectedClient?.id || null),
          client_name: invoiceForm.customClientMode ? invoiceForm.clientName : (selectedClient?.name || ''),
          client_address: invoiceForm.customClientMode ? invoiceForm.clientAddress : (selectedClient?.address || ''),
          client_number: invoiceForm.customClientMode ? invoiceForm.clientNumber : (selectedClient?.client_number || 'KD-19'),
          subtotal,
          discount,
          net_amount: netAmount,
          vat_total: vatTotal,
          amount,
          payment_type: activeTab === 'invoices_klarna' ? 'klarna' : (activeTab === 'invoices_wise' ? 'wise' : (activeTab === 'invoices_wise_adelma' ? 'wise_adelma' : (activeTab === 'invoices_private' ? 'private' : 'standard')))
        }, true);

        setInvoiceForm({ 
          id: null,
          invoiceNumber: `RE-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`,
          date: new Date().toISOString().split('T')[0],
          dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          status: 'pending',
          notes: '',
          taxNote: TAX_NOTES.standard,
          isVatExempt: false,
          discount: 0,
          discountType: 'fixed',
          items: [
            { art_nr: 'A01', description: 'Gebäudereinigung Service', quantity: 1, einheit: 'Std.', unitPrice: 0, discount: 0, total: 0 }
          ],
          customClientMode: false,
          clientName: '',
          clientAddress: '',
          clientNumber: '',
          clientEmail: ''
        });
        setSelectedClient(null);
        fetchData();
      }
    } catch (err: any) {
      console.error("Error creating/updating invoice:", err);
      alert("Fehler beim Erstellen/Aktualisieren der Rechnung oder Generieren des PDFs: " + (err?.message || "Unbekannter Fehler"));
    }
  };

  const handleDeleteInvoice = async (id: string) => {
    if (!confirm('Rechnung wirklich löschen?')) return;
    try {
      const res = await authFetch(`/api/admin/invoices/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchData();
      } else {
        const data = await res.json();
        alert('Fehler beim Löschen: ' + (data.error || 'Unbekannter Fehler'));
      }
    } catch (err) {
      console.error(err);
      alert('Netzwerkfehler beim Löschen der Rechnung');
    }
  };

  const handleCreateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient) {
      alert('Bitte wählen Sie einen Kunden aus.');
      return;
    }
    
    const formData = new FormData();
    if (reportForm.appointmentId) {
      formData.append('appointmentId', reportForm.appointmentId);
    } else {
      // Send empty string or null handled by server
      formData.append('appointmentId', '');
    }
    formData.append('clientId', selectedClient.id.toString());
    formData.append('notes', reportForm.notes);
    formData.append('checklist', JSON.stringify(reportForm.checklist));
    
    const mediaInfo = reportForm.media.map(m => ({
      description: m.description,
      comparison_type: m.comparison_type
    }));
    formData.append('mediaInfo', JSON.stringify(mediaInfo));
    
    reportForm.media.forEach(m => {
      if (m.file) {
        formData.append('media', m.file);
      }
    });

    setIsUploading(true);
    try {
      const res = await authFetch('/api/admin/reports', {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        alert('Reinigungsbericht erfolgreich erstellt!');
        setReportForm({
          appointmentId: '',
          notes: '',
          checklist: reportForm.checklist.map(c => ({ ...c, completed: false })),
          media: []
        });
        fetchReports();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminEmail.trim() || !adminPassword.trim()) {
      setLoginError('Bitte E-Mail und Passwort eingeben.');
      return;
    }
    setIsLoggingIn(true);
    console.log('Login attempt started...', { email: adminEmail });
    try {
      const data = await fetchAPI('/api/auth/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: adminEmail.trim(), 
          password: adminPassword.trim() 
        })
      });
      
      console.log('Login successful');
      setIsLoggedIn(true);
      localStorage.setItem('admin_auth', 'true');
      if (data.token) {
        localStorage.setItem('admin_token', data.token);
      }
      if (data.admin && data.admin.id) {
        localStorage.setItem('admin_id', data.admin.id.toString());
      }
      setLoginError('');
    } catch (err: any) {
      console.error('Login error:', err);
      setLoginError(err.message || 'Serverfehler beim Login.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleForgotAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = await fetchAPI('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail, type: 'admin' })
      });
      if (data.success) {
        setForgotSent(true);
      }
    } catch (err: any) {
      console.error(err);
      setLoginError(err.message || 'Error processing request');
    }
  };

  const handleRegisterClient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = await api.createAdminClient({
        name: clientRegForm.name,
        email: clientRegForm.email,
        phone: clientRegForm.phone,
        address: clientRegForm.address,
        client_type: clientRegForm.clientType
      });
      
      let emailMessage = "";
      if (data.emailStatus === "sent") {
        emailMessage = "\n\nDie Zugangsdaten wurden erfolgreich per E-Mail an den Kunden gesendet.";
      } else if (data.emailStatus === "not_configured") {
        emailMessage = "\n\n⚠️ Die E-Mail konnte nicht gesendet werden, da Resend im System nicht konfiguriert ist. Bitte prüfen Sie die Umgebungsvariablen RESEND_API_KEY und RESEND_FROM.";
      } else if (data.emailStatus === "error") {
        emailMessage = `\n\n❌ Fehler beim E-Mail-Versand: ${data.emailError || 'Unbekannter Fehler'}. Der Vorfall wurde im Backend protokolliert.`;
      }

      alert(`Kunde erfolgreich registriert!\nKundennummer: ${data.clientNumber}${emailMessage}\n\nEin Begrüßungsschreiben wird nun generiert.`);
      
      // Generate PDF for Admin and Client
      const doc = new jsPDF();
        
        // Styling constants
        const brandBlue: [number, number, number] = [0, 119, 255];
        const brandDark: [number, number, number] = [15, 23, 42];
        const brandGray: [number, number, number] = [100, 116, 139];
        const lightGray: [number, number, number] = [248, 250, 252];
        const borderGray: [number, number, number] = [226, 232, 240];

        const addLogo = () => {
          try {
            doc.addImage(COMPANY_INFO.logo, 'PNG', 20, 18, 45, 18);
          } catch (e) {
            console.error("Logo could not be added", e);
          }
        };

        const addFooter = () => {
          const pageCount = (doc as any).internal.getNumberOfPages();
          for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(8);
            doc.setTextColor(180, 180, 180);
            doc.text(`${settings.company_name || COMPANY_INFO.name} | ${settings.company_email || COMPANY_INFO.email} | Seite ${i} von ${pageCount}`, 105, 292, { align: 'center' });
          }
        };

        // Top Accent Bar
        doc.setFillColor(brandBlue[0], brandBlue[1], brandBlue[2]);
        doc.rect(0, 0, 210, 15, 'F');

        addLogo();

        doc.setFontSize(14);
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.setFont("helvetica", "bold");
        doc.text(settings.company_name || COMPANY_INFO.name, 190, 30, { align: 'right' });
        
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        doc.text(settings.company_address || COMPANY_INFO.address, 190, 35, { align: 'right' });
        doc.text(`${settings.company_phone || COMPANY_INFO.phone} | ${settings.company_email || COMPANY_INFO.email}`, 190, 39, { align: 'right' });

        doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
        doc.line(20, 50, 190, 50);

        // Header Title
        doc.setFontSize(22);
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.setFont("helvetica", "bold");
        doc.text("WILLKOMMEN IM KUNDENPORTAL", 20, 70);
        
        doc.setFontSize(10);
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        doc.setFont("helvetica", "normal");
        doc.text("Hier finden Sie Ihre persönlichen Zugangsdaten.", 20, 78);

        // Content
        doc.setFontSize(11);
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.setFont("helvetica", "normal");
        let y = 95;
        doc.text(`Sehr geehrte(r) ${clientRegForm.name},`, 20, y);
        y += 10;
        doc.text("vielen Dank für Ihr Vertrauen. Ab sofort haben Sie Zugriff auf unser Kundenportal.", 20, y, { align: 'left', maxWidth: 170 });
        y += 15;
        
        // Credentials Box
        doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
        doc.roundedRect(20, y, 170, 50, 4, 4, 'F');
        y += 12;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text("LOGIN-INFORMATIONEN:", 30, y);
        y += 10;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9.5);
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        doc.text(`Kundennummer:`, 30, y);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
        doc.text(data.clientNumber.toString(), 70, y);
        
        y += 8;
        doc.setFont("helvetica", "normal");
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        doc.text(`E-Mail:`, 30, y);
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text(clientRegForm.email || 'Nicht angegeben', 70, y);
        
        y += 8;
        doc.setFont("helvetica", "normal");
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        doc.text(`Passwort:`, 30, y);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text(data.generatedPassword || '—', 70, y);
        
        y += 17;
        
        // Instructions
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text("ZUGANGSDATEN:", 20, y);
        y += 8;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
        doc.text("Bitte verwenden Sie Ihre registrierte E-Mail-Adresse und das oben angegebene Passwort, um sich anzumelden.", 20, y, { align: 'left', maxWidth: 170 });
        
        y += 12;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(10);
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.text("LOGIN-URL:", 20, y);
        y += 8;
        doc.setFont("helvetica", "normal");
        doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
        doc.text(`${window.location.origin}/kundenbereich`, 20, y);
        y += 15;
        
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        doc.setFont("helvetica", "italic");
        doc.setFontSize(8.5);
        doc.text("Hinweis: Aus Sicherheitsgründen sollten Sie das Passwort nach dem ersten Login im Profil ändern.", 20, y, { align: 'left', maxWidth: 170 });
        y += 20;
        
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.text("Mit freundlichen Grüßen,", 20, y);
        y += 8;
        doc.setFont("helvetica", "bold");
        doc.text(`Ihr ${settings.company_name || COMPANY_INFO.name} Team`, 20, y);
        
        doc.save(`Zugangsdaten_${clientRegForm.name.replace(/\s+/g, '_')}.pdf`);

        setClientRegForm({ 
          name: '', 
          email: '', 
          phone: '', 
          address: '', 
          clientType: 'private'
        });
        fetchData();
    } catch (err: any) {
      console.error(err);
      alert('Fehler bei der Registrierung: ' + (err.message || 'Unbekannter Fehler'));
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="pt-20 pb-24 bg-slate-50 min-h-screen flex items-center justify-center px-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white rounded-[2.5rem] border border-slate-100 shadow-2xl p-10 relative"
        >
          <div className="absolute top-6 left-6">
            <button 
              onClick={() => navigate('/')}
              className="w-10 h-10 bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-brand-blue rounded-xl flex items-center justify-center transition-all border border-slate-100 group"
              title="Zurück zur Website"
            >
              <Home size={18} className="group-hover:scale-110 transition-transform" />
            </button>
          </div>

          {showForgot ? (
            <>
              <div className="text-center mb-10">
                <div className="w-20 h-20 bg-white border border-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-md overflow-hidden p-2">
                  <img src={COMPANY_INFO.logo} alt="Criattus Logo" className="w-full h-full object-contain" />
                </div>
                <h1 className="font-display text-3xl font-bold text-slate-900 mb-2">Passwort vergessen</h1>
                <p className="text-slate-500 text-sm">Geben Sie Ihre E-Mail ein, um einen Link zum Zurücksetzen zu erhalten.</p>
              </div>

              {forgotSent ? (
                <div className="text-center space-y-6">
                  <div className="flex justify-center">
                    <CheckCircle2 className="text-green-500" size={48} />
                  </div>
                  <p className="font-bold text-green-600">E-Mail gesendet!</p>
                  <p className="text-sm text-slate-500">Falls ein Konto mit dieser E-Mail existiert, haben wir Ihnen Anweisungen gesendet.</p>
                  <button onClick={() => setShowForgot(false)} className="text-brand-blue font-bold hover:underline">Zurück zum Login</button>
                </div>
              ) : (
                <form onSubmit={handleForgotAdmin} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Admin E-Mail</label>
                    <input 
                      type="email" 
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className="w-full bg-slate-50 border-none rounded-xl px-4 py-4 focus:ring-2 focus:ring-brand-blue transition-all"
                      placeholder="admin@example.com"
                    />
                  </div>
                  <button type="submit" className="w-full bg-brand-blue text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg">Link anfordern</button>
                  <button type="button" onClick={() => setShowForgot(false)} className="w-full text-slate-400 text-sm font-bold hover:text-brand-blue transition-colors">Abbrechen</button>
                </form>
              )}
            </>
          ) : (
            <>
              <div className="text-center mb-10">
                <div className="w-20 h-20 bg-white border border-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-md overflow-hidden p-2">
                  <img src={COMPANY_INFO.logo} alt="Criattus Logo" className="w-full h-full object-contain" />
                </div>
                <h1 className="font-display text-3xl font-bold text-slate-900 mb-2">Admin Login</h1>
                <p className="text-slate-500 text-sm">Bitte melden Sie sich an, um fortzufahren.</p>
              </div>

              <form onSubmit={handleAdminLogin} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Admin E-Mail</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      type="email" 
                      required
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      className="w-full bg-slate-50 border-none rounded-xl pl-12 pr-4 py-4 focus:ring-2 focus:ring-brand-blue transition-all"
                      placeholder="admin@example.com"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center ml-1">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Passwort</label>
                    <button type="button" onClick={() => setShowForgot(true)} className="text-[10px] font-bold text-brand-blue hover:underline uppercase tracking-widest">Vergessen?</button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      type="password" 
                      required
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      className="w-full bg-slate-50 border-none rounded-xl pl-12 pr-4 py-4 focus:ring-2 focus:ring-brand-blue transition-all"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                {loginError && (
                  <div className="flex items-center gap-2 text-red-500 text-xs font-bold bg-red-50 p-4 rounded-xl border border-red-100">
                    <AlertCircle size={16} />
                    {loginError}
                  </div>
                )}

                <div className="flex flex-col gap-3">
                  <button 
                    type="submit"
                    disabled={isLoggingIn}
                    className="w-full bg-brand-blue text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isLoggingIn ? (
                      <>
                        <Clock className="animate-spin" size={18} />
                        Wird angemeldet...
                      </>
                    ) : 'Anmelden'}
                  </button>
                  
                  <button 
                    type="button"
                    onClick={async () => {
                      try {
                        const res = await authFetch('/api/debug/db-status');
                        const data = await res.json();
                        alert(`Verbindung: ${data.status === 'ok' ? 'OK ✅' : 'Fehler ❌'}\nTyp: ${data.type}\nStatus: ${data.status}`);
                      } catch (err) {
                        alert('Verbindung zum Server fehlgeschlagen ❌');
                      }
                    }}
                    className="w-full text-slate-400 text-[10px] font-bold uppercase tracking-widest hover:text-brand-blue transition-colors"
                  >
                    Verbindung testen
                  </button>
                </div>
              </form>
            </>
          )}

          <button 
            onClick={() => navigate('/')}
            className="w-full mt-6 text-slate-400 text-sm font-bold hover:text-brand-blue transition-colors"
          >
            Zurück zur Startseite
          </button>
        </motion.div>
      </div>
    );
  }

  const ADMIN_MENU_CATEGORIES = [
    {
      id: 'overview',
      label: 'Übersicht & Plan',
      items: [
        { id: 'dashboard', label: 'Dashboard Übersicht', icon: <LayoutDashboard size={14} /> },
        { id: 'appointments', label: 'Termine', icon: <Calendar size={14} /> },
        { id: 'customer_appointments', label: 'Interner Kundenkalender', icon: <Calendar size={14} /> },
      ]
    },
    {
      id: 'contracts',
      label: 'Kunden & Verträge',
      items: [
        { id: 'clients', label: 'Kundenverwaltung', icon: <Users size={14} /> },
        { id: 'document_management', label: 'Kundendokumente', icon: <FolderOpen size={14} /> },
        { id: 'client_folders', label: 'Kundenordner / Pastas de Clientes', icon: <FolderOpen size={14} /> },
        { id: 'contracts', label: 'Principal Management', icon: <FileCheck size={14} /> },
        { id: 'private_contracts', label: 'Vertrag Privatkunden', icon: <FileText size={14} /> },
        { id: 'private_offers_bnb', label: 'Angebote Privat & BnB', icon: <Sparkles size={14} /> },
        { id: 'quotes', label: 'Angebotserstellung', icon: <Sparkles size={14} /> },
        { id: 'declarations', label: 'Bescheinigungen', icon: <FilePlus size={14} /> },
        { id: 'customer_letters', label: 'Schriftverkehr', icon: <Mail size={14} /> },
        { id: 'post_envelopes', label: 'Briefumschlag & Post', icon: <Mail size={14} /> },
        { id: 'sepa', label: 'SEPA Dokumente', icon: <Receipt size={14} /> },
        { id: 'vouchers', label: 'Gutscheine', icon: <Gift size={14} /> },
      ]
    },
    {
      id: 'finances',
      label: 'Finanzen & Rechnungen',
      items: [
        { id: 'invoices', label: 'Rechnung DKB Bank', icon: <Building size={14} /> },
        { id: 'invoices_private', label: 'Rechnung Pessoal', icon: <User size={14} /> },
        { id: 'invoices_wise', label: 'Rechnung Wise', icon: <Wallet size={14} /> },
        { id: 'invoices_wise_adelma', label: 'Rechnung Wise Adelma', icon: <Wallet size={14} /> },
        { id: 'invoices_klarna', label: 'Rechnung Klarna', icon: <CreditCard size={14} /> },
        { id: 'fiscal_control', label: 'Finanzamt / Elster / Controle', icon: <Receipt size={14} /> },
        { id: 'income_control', label: 'Controle de Entradas', icon: <Wallet size={14} /> },
        { id: 'family_budget', label: 'Orçamento Familiar / Familienbudget', icon: <Heart size={14} /> },
        { id: 'income_tax', label: 'Declaração de Renda / Steuererklärung', icon: <Landmark size={14} /> },
      ]
    },
    {
      id: 'operations',
      label: 'Operatives & Lager',
      items: [
        { id: 'ops_dashboard', label: 'Operations Board', icon: <BarChart3 size={14} /> },
        { id: 'worked_hours', label: 'Geleistete Stunden', icon: <Clock size={14} /> },
        { id: 'ops_buildings', label: 'Gebäudemanagement', icon: <Building2 size={14} /> },
        { id: 'ops_schedule', label: 'Wochenplanung', icon: <CalendarRange size={14} /> },
        { id: 'ops_execution', label: 'Service-Historie', icon: <ClipboardCheck size={14} /> },
        { id: 'ops_inventory', label: 'Lager & Bestände', icon: <Package size={14} /> },
        { id: 'ops_shopping', label: 'Einkaufsliste', icon: <ShoppingCart size={14} /> },
      ]
    },
    {
      id: 'personal_agenda',
      label: 'Agenda Pessoal / Personale',
      items: [
        { id: 'personal_calendar', label: 'Calendário & Anotações', icon: <ClipboardList size={14} /> },
      ]
    },
    {
      id: 'system',
      label: 'System & Admin',
      items: [
        { id: 'suppliers', label: 'Lieferanten', icon: <Truck size={14} /> },
        { id: 'reports', label: 'BI & Berichte', icon: <PieChart size={14} /> },
        { id: 'contact', label: 'Support Tickets', icon: <MessageSquare size={14} /> },
        { id: 'areas', label: 'Einsatzgebiete', icon: <MapPin size={14} /> },
        { id: 'gallery', label: 'Vorher/Nachher Galerie', icon: <ImageIcon size={14} /> },
        { id: 'settings', label: 'Systemeinstellungen', icon: <Settings size={14} /> },
      ]
    }
  ];

  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans">
      {/* Backdrop overlay to close any active dropdown on click elsewhere */}
      {(activeDropdown || showProfileDropdown) && (
        <div 
          className="fixed inset-0 z-40 bg-transparent" 
          onClick={() => {
            setActiveDropdown(null);
            setShowProfileDropdown(false);
          }}
        />
      )}

      {/* Unified Admin Header */}
      <header className="bg-[#0F172A] text-white border-b border-slate-800 sticky top-0 z-50 shrink-0 w-full select-none">
        {/* Row 1: Brand Logo, Global Search & Right Actions (Notifications, Settings, User Info) */}
        <div className="h-16 px-4 md:px-8 flex items-center justify-between gap-4 w-full">
          <div className="flex items-center gap-4">
            {/* Mobile Hamburger Trigger */}
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-all"
            >
              <Menu size={22} />
            </button>

            {/* Brand Logo & Meta */}
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
              <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-md shrink-0 overflow-hidden p-1">
                <img src={COMPANY_INFO.logo} alt="Criattus Logo" className="w-full h-full object-contain" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-display font-bold text-white text-sm md:text-base leading-none truncate">Criattus Cleaner</span>
                <span className="text-[9px] text-slate-400 uppercase tracking-widest mt-0.5 font-semibold truncate hidden sm:block">Gestão Interna</span>
              </div>
            </div>
          </div>

          {/* Search Box */}
          <div className="hidden md:flex items-center bg-slate-800/80 px-4 py-1.5 rounded-xl border border-slate-700/50 w-64 lg:w-80 focus-within:bg-slate-900 focus-within:border-slate-500 transition-all">
            <Search size={16} className="text-slate-400" />
            <input 
              type="text" 
              placeholder="Global search..." 
              className="bg-transparent border-none focus:ring-0 text-xs w-full text-white placeholder:text-slate-400 py-1"
            />
          </div>

          {/* Right Activities Group */}
          <div className="flex items-center gap-2 md:gap-4">
            {/* Live website link */}
            <button 
              onClick={() => navigate('/')}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all flex items-center gap-1.5"
              title="Zurück zur Website"
            >
              <Home size={18} />
              <span className="text-xs hidden md:inline font-bold">Site</span>
            </button>

            {/* Notifications panel with active dropdown items */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all relative"
              >
                <Bell size={18} />
                {notifications.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-[#0F172A]"></span>
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute top-full right-0 mt-4 w-80 bg-white rounded-3xl shadow-2xl border border-slate-100 z-50 overflow-hidden text-slate-800"
                  >
                    <div className="p-4 border-b border-slate-50 flex justify-between items-center bg-slate-50">
                      <h3 className="font-bold text-slate-900 text-xs text-slate-900">Benachrichtigungen</h3>
                      <button 
                        onClick={() => setShowNotifications(false)}
                        className="text-slate-400 hover:text-slate-600 text-[10px] font-bold uppercase tracking-wider"
                      >
                        Schließen
                      </button>
                    </div>
                    <div className="max-h-[300px] overflow-y-auto">
                      {notifications.length > 0 ? (
                        <div className="divide-y divide-slate-50">
                          {notifications.map((notif, idx) => (
                            <div key={idx} className="p-4 hover:bg-slate-50 transition-colors cursor-pointer group">
                              <p className="text-xs font-bold text-slate-900 leading-tight">{notif.title}</p>
                              <p className="text-[11px] text-slate-500 mt-1">{notif.message}</p>
                              <p className="text-[9px] text-slate-400 font-bold mt-1 text-right">{notif.time}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="p-8 text-center text-slate-400">
                          <p className="text-xs font-medium">Keine neuen Benachrichtigungen.</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Quick settings gear */}
            <button 
              onClick={() => setActiveTab('settings')}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
              title="Systemeinstellungen"
            >
              <Settings size={18} />
            </button>

            {/* Profile trigger */}
            <div className="relative ml-2">
              <button 
                onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                className="flex items-center gap-2 p-1.5 rounded-full hover:bg-slate-800 transition-all text-left focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <div className="w-8 h-8 bg-blue-600 rounded-full border border-slate-700 flex items-center justify-center text-white text-xs font-bold shrink-0">
                  AU
                </div>
                <div className="hidden lg:flex flex-col min-w-0 pr-1">
                  <span className="text-xs font-bold text-white truncate max-w-[80px]">Admin</span>
                  <span className="text-[9px] text-slate-400 truncate max-w-[80px]">Online</span>
                </div>
                <ChevronDown size={12} className="text-slate-400 hidden lg:block" />
              </button>

              <AnimatePresence>
                {showProfileDropdown && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute top-full right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 overflow-hidden text-slate-700"
                  >
                    <div className="p-4 bg-slate-50 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-900">Admin User</p>
                      <p className="text-[10px] text-slate-500 truncate mt-0.5">{adminEmail || 'admin@azureethos.com'}</p>
                    </div>
                    <div className="p-2 space-y-1">
                      <button 
                        onClick={() => {
                          setActiveTab('settings');
                          setShowProfileDropdown(false);
                        }}
                        className="w-full text-left pl-3 py-2 text-xs font-bold hover:bg-slate-50 rounded-xl transition-all flex items-center gap-2"
                      >
                        <Settings size={14} /> Profile & Settings
                      </button>
                      <button 
                        onClick={() => {
                          setActiveTab('contact');
                          setShowProfileDropdown(false);
                        }}
                        className="w-full text-left pl-3 py-2 text-xs font-bold hover:bg-slate-50 rounded-xl transition-all flex items-center gap-2"
                      >
                        <HelpCircle size={14} /> Support Ticket Box
                      </button>
                    </div>
                    <div className="p-2 border-t border-slate-100 bg-slate-50">
                      <button 
                        onClick={() => {
                          setIsLoggedIn(false);
                          localStorage.removeItem('admin_auth');
                        }}
                        className="w-full text-left pl-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl transition-all flex items-center gap-2"
                      >
                        <LogOut size={14} /> Abmelden / Logout
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Row 2: Desktop horizontal items & category selections (hidden on mobile) */}
        <div className="hidden lg:flex h-12 bg-[#0a1020] px-8 items-center justify-between border-t border-slate-800 w-full overflow-visible">
          <nav className="flex items-center gap-2 h-full z-50">
            {ADMIN_MENU_CATEGORIES.map((cat) => {
              const hasActiveTab = cat.items.some(item => item.id === activeTab);
              const isOpen = activeDropdown === cat.id;

              return (
                <div key={cat.id} className="relative h-full flex items-center">
                  <button 
                    onClick={() => {
                      setActiveDropdown(isOpen ? null : cat.id);
                    }}
                    onMouseEnter={() => {
                      setActiveDropdown(cat.id);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-extrabold rounded-lg transition-all h-8 cursor-pointer ${
                      isOpen || hasActiveTab
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800'
                    }`}
                  >
                    <span>{cat.label}</span>
                    <ChevronDown size={12} className={`stroke-[2.5] transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        onMouseLeave={() => setActiveDropdown(null)}
                        className="absolute top-full left-0 mt-1 w-64 bg-white rounded-2xl shadow-2xl border border-slate-150 py-2.5 z-50 text-slate-800"
                        style={{ marginTop: '4px' }}
                      >
                        <div className="px-3 pb-1 border-b border-slate-50 mb-1 text-[9px] font-extrabold text-slate-400 uppercase tracking-widest">
                          {cat.label}
                        </div>
                        <div className="max-h-[380px] overflow-y-auto px-1 space-y-0.5 custom-scrollbar">
                          {cat.items.map((item) => (
                            <button
                              key={item.id}
                              onClick={() => {
                                setActiveTab(item.id as any);
                                setActiveDropdown(null);
                              }}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2.5 ${
                                activeTab === item.id 
                                  ? 'bg-blue-50 text-brand-blue' 
                                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                              }`}
                            >
                              <span className={activeTab === item.id ? 'text-brand-blue' : 'text-slate-400'}>
                                {item.icon}
                              </span>
                              <span className="truncate">{item.label}</span>
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </nav>

          {/* Quick Dossier button */}
          <button 
            onClick={() => setActiveTab('register')}
            className={`bg-brand-blue hover:bg-blue-600 text-white px-3.5 py-1.5 rounded-xl font-bold text-xs shadow-md shadow-blue-500/10 transition-all flex items-center gap-1.5 ${
              activeTab === 'register' ? 'ring-2 ring-white bg-blue-600' : ''
            }`}
          >
            <Plus size={14} strokeWidth={2.5} /> Neues Dossier
          </button>
        </div>
      </header>

      {/* Floating sliding drawer - Mobile ONLY */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            {/* Draw overlay background */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black z-[100] lg:hidden"
              onClick={() => setIsSidebarOpen(false)}
            />
            {/* Drawer container */}
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-80 max-w-[90vw] bg-[#0E1726] text-white z-[120] flex flex-col shadow-2xl lg:hidden"
            >
              {/* Header inside phone drawer */}
              <div className="p-4 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-md shrink-0 overflow-hidden p-1">
                    <img src={COMPANY_INFO.logo} alt="Criattus Logo" className="w-full h-full object-contain" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-display font-bold text-white text-sm">Criattus Cleaner</span>
                    <span className="text-[9px] text-slate-400 uppercase tracking-widest font-semibold">Gestão Interna</span>
                  </div>
                </div>
                <button 
                  onClick={() => setIsSidebarOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Central scrolling navigation menu */}
              <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
                {/* Dossier mobile trigger */}
                <button 
                  onClick={() => {
                    setActiveTab('register');
                    setIsSidebarOpen(false);
                  }}
                  className="w-full bg-brand-blue hover:bg-blue-600 text-white py-3 rounded-2xl font-bold text-xs shadow-md flex items-center justify-center gap-1.5"
                >
                  <Plus size={16} strokeWidth={2.5} /> Neues Dossier
                </button>

                {/* Categorized options in mobile menu */}
                {ADMIN_MENU_CATEGORIES.map((cat) => (
                  <div key={cat.id} className="space-y-2">
                    <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-2 pt-2">
                      {cat.label}
                    </h4>
                    <div className="grid grid-cols-1 gap-1">
                      {cat.items.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => {
                            setActiveTab(item.id as any);
                            setIsSidebarOpen(false);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2.5 ${
                            activeTab === item.id 
                              ? 'bg-blue-600 text-white' 
                              : 'text-slate-300 hover:bg-white/5'
                          }`}
                        >
                          <span className={activeTab === item.id ? 'text-white' : 'text-slate-500'}>
                            {item.icon}
                          </span>
                          <span className="truncate">{item.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {/* Bottom section of Mobile Drawer with sign-out */}
              <div className="p-4 border-t border-slate-800 bg-[#0c1421] gap-2 flex flex-col">
                <button 
                  onClick={() => {
                    setIsLoggedIn(false);
                    localStorage.removeItem('admin_auth');
                    setIsSidebarOpen(false);
                  }}
                  className="w-full py-2.5 rounded-xl text-xs font-bold text-red-400 hover:bg-red-400/10 transition-all flex items-center justify-center gap-2"
                >
                  <LogOut size={14} /> Abmelden / Logout
                </button>
                <div className="text-center text-[10px] text-slate-500 font-medium">
                  {adminEmail || 'admin@azureethos.com'}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Navigation Breadcrumb bar at top of scrolling section instead of sticky header */}
        <div className="bg-slate-150/50 flex items-center justify-between px-6 py-3 border-b border-slate-200 shrink-0">
          <div className="flex items-center gap-2 text-slate-400 text-xs">
            <button 
              onClick={() => navigate('/')}
              className="hover:text-brand-blue transition-colors cursor-pointer flex items-center"
              title="Zurück zur Website"
            >
              <Home size={14} />
            </button>
            <span>/</span>
            <span className="text-slate-600 font-bold capitalize">
              {activeTab.toString().replace('_', ' ')}
            </span>
          </div>
          <div className="text-[10px] font-mono text-slate-500 select-none">
            Admin Portal Intern
          </div>
        </div>

        {/* Content Scrolling Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
          <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center h-96 gap-4">
                <div className="relative w-16 h-16">
                  <div className="absolute inset-0 border-4 border-blue-100 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-brand-blue border-t-transparent rounded-full animate-spin"></div>
                </div>
                <p className="text-sm font-bold text-slate-400 animate-pulse">Synchronizing Data...</p>
              </div>
            ) : (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Section Title & Header Actions */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                  <div>
                    <h1 className="font-display text-4xl font-extrabold text-[#0F172A] tracking-tight">
                      {activeTab === 'dashboard' && 'Dashboard Overview'}
                      {activeTab === 'appointments' && 'Terminplanung'}
                      {activeTab === 'customer_appointments' && 'Kalender Kundenbereich'}
                      {activeTab === 'clients' && 'Kundenverwaltung'}
                      {activeTab === 'document_management' && 'Kundendokumente'}
                      {activeTab === 'client_folders' && 'Kundenordner / Pastas de Clientes'}
                      {activeTab === 'register' && 'Neuen Kunden erfassen'}
                      {activeTab === 'contracts' && 'Principal Management'}
                      {activeTab === 'private_contracts' && 'Verträge für Privatkunden'}
                      {activeTab === 'private_offers_bnb' && 'Angebote Privat & BnB'}
                      {activeTab === 'contracts_wise' && 'Wise Contract Management'}
                      {activeTab === 'contracts_klarna' && 'Klarna Contract Management'}
                      {activeTab === 'quotes' && 'Angebotserstellung'}
                      {activeTab === 'invoices' && 'DKB Bank Management'}
                      {activeTab === 'invoices_private' && 'Pessoal Management'}
                      {activeTab === 'invoices_wise' && 'Wise Accounting'}
                      {activeTab === 'invoices_wise_adelma' && 'Wise Accounting (Adelma)'}
                      {activeTab === 'invoices_klarna' && 'Klarna Accounting'}
                      {activeTab === 'ops_dashboard' && 'Operations Dashboard'}
                      {activeTab === 'worked_hours' && 'Controle de Horas / Geleistete Stunden'}
                      {activeTab === 'ops_buildings' && 'Gebäudemanagement'}
                      {activeTab === 'ops_schedule' && 'Wochenplanung'}
                      {activeTab === 'ops_execution' && 'Service Ausführung'}
                      {activeTab === 'ops_inventory' && 'Lager & Bestände'}
                      {activeTab === 'ops_shopping' && 'Einkaufsliste'}
                      {activeTab === 'suppliers' && 'Lieferanten'}
                      {activeTab === 'reports' && 'Business Intelligence'}
                      {activeTab === 'contact' && 'Support Tickets'}
                      {activeTab === 'areas' && 'Logistics Zones'}
                      {activeTab === 'sepa' && 'SEPA Dokumente'}
                      {activeTab === 'vouchers' && 'Gutscheine / Werbematerial'}
                      {activeTab === 'declarations' && 'Amtliche Bescheinigungen'}
                      {activeTab === 'customer_letters' && 'Schriftverkehr / Anschreiben'}
                      {activeTab === 'post_envelopes' && 'Briefumschlag & Postversand'}
                      {activeTab === 'settings' && 'System Configuration'}
                      {activeTab === 'fiscal_control' && 'Finanzamt / Elster / Controle'}
                      {activeTab === 'income_control' && 'Controle de Entradas / Einnahmenkontrolle / Controllo Entrate'}
                      {activeTab === 'family_budget' && 'Orçamento Familiar / Familienbudget / Budget Familiare'}
                      {activeTab === 'income_tax' && 'Declaração de Renda Finanzamt / Steuererklärung'}
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium max-w-2xl text-lg">
                      {activeTab === 'dashboard' && 'Manage your entire business workflow from a central hub.'}
                      {activeTab === 'customer_appointments' && 'Verwalten und planen Sie hausinterne Reinigungstermine der registrierten Premium-Kunden.'}
                      {activeTab === 'document_management' && 'Teilen Sie wichtige Verträge, Rechnungen, Reinigungspläne und Einsatzberichte direkt mit Ihren Kunden.'}
                      {activeTab === 'client_folders' && 'Visualisieren und organisieren Sie alle erstellten Dokumente und Dateianhänge strukturiert nach Kunde.'}
                      {activeTab === 'private_contracts' && 'Erstellen Sie rechtssichere Reinigungsverträge für private Kunden, Ferienwohnungen und BNB-Objekte ohne langfristige Bindung.'}
                      {activeTab === 'private_offers_bnb' && 'Erstellen und verwalten Sie unverbindliche Angebote für private Kunden, Ferienwohnungen und BNB-Objekte.'}
                      {activeTab === 'ops_dashboard' && 'Monitor field operations, building status, and inventory alerts in real-time.'}
                      {activeTab === 'worked_hours' && 'Registrieren und kontrollieren Sie geleistete Arbeitsstunden, Fotos und Berichte.'}
                      {activeTab === 'ops_buildings' && 'Complete record of managed infrastructures and specific service requirements.'}
                      {(activeTab === 'invoices' || activeTab === 'invoices_wise_adelma') && 'Track revenue, manage VAT, and generate professional documents for your clients.'}
                      {activeTab === 'ops_inventory' && 'Maintain optimal stock levels for cleaning supplies and equipment.'}
                      {activeTab === 'sepa' && 'Erstellen e professionelle SEPA-Kündigungen und Lastschriftmandate für Ihre Kunden.'}
                      {activeTab === 'vouchers' && 'Erstellen, verwalten und drucken Sie Gutscheincodes und Werbe-Flyer für Ihre Kunden.'}
                      {activeTab === 'declarations' && 'Gerir profissionalmente declarações de vínculo, sócios e atividades administrativas.'}
                      {activeTab === 'customer_letters' && 'Erstellung, Verwaltung und PDF-Druck von offiziellen Mitteilungen und Briefen an Ihre Kunden.'}
                      {activeTab === 'post_envelopes' && 'Druckfertige Briefumschläge (DIN A4 oder DL / 10x5) erstellen und mit Firmenlogo, Absender- und Kundenadresse versehen.'}
                      {activeTab === 'settings' && 'Central management of your company, tax, and system preferences.'}
                      {activeTab === 'fiscal_control' && 'Gestão de faturamento mensal, cálculos de IVA e preparação de dados para declaração direta ao Finanzamt / Elster.'}
                      {activeTab === 'income_control' && 'Controle pessoal e administrativo detalhado para controle de orçamento e apuração de lucros corporativos.'}
                      {activeTab === 'family_budget' && 'Controle pessoal e familiar de despesas fixas e variáveis, abonos e planejamento financeiro da família.'}
                      {activeTab === 'income_tax' && 'Organize, revise, valide e gere prévias do imposto anual com as 12 etapas oficiais de declaração no estilo ELSTER.'}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={fetchData}
                      className="p-3 bg-white border border-slate-200 text-slate-500 rounded-2xl hover:bg-slate-50 transition-all shadow-sm"
                      title="Refresh Data"
                    >
                      <RotateCw size={20} className={isLoading ? 'animate-spin' : ''} />
                    </button>
                    <button 
                      onClick={handleExportData}
                      className="bg-white border border-slate-200 text-slate-700 px-6 py-3 rounded-2xl font-bold text-sm hover:bg-slate-50 shadow-sm flex items-center gap-2"
                    >
                      <Download size={18} /> Export Data
                    </button>
                  </div>
                </div>
            {activeTab === 'dashboard' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  { label: 'Gesamtkunden', value: clients.length, icon: <Users size={24} />, color: 'text-blue-600', bg: 'bg-blue-50' },
                  { label: 'Anstehende Termine', value: getCombinedAppointments().filter(a => a.date && new Date(a.date + 'T00:00:00') >= new Date(new Date().setHours(0,0,0,0))).length, icon: <Calendar size={24} />, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                  { label: 'Offene Rechnungen', value: '---', icon: <Wallet size={24} />, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                ].map((stat, idx) => (
                  <div key={idx} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all group">
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-14 h-14 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110`}>
                        {stat.icon}
                      </div>
                      <div className="h-2 w-12 bg-slate-50 rounded-full overflow-hidden">
                        <div className={`h-full ${stat.bg.replace('50', '500')} w-1/2`} />
                      </div>
                    </div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                    <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
                  </div>
                ))}

                <div className="sm:col-span-2 lg:col-span-3 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                  <div className="p-8 border-b border-slate-100 flex items-center justify-between">
                    <div>
                      <h2 className="font-display text-xl font-bold text-slate-900">Letzte Termine</h2>
                      <p className="text-xs text-slate-500 mt-1">Übersicht der aktuellsten Service-Einsätze</p>
                    </div>
                    <button onClick={() => setActiveTab('appointments')} className="text-xs font-bold text-brand-blue hover:underline">Alle Termine</button>
                  </div>
                  <div className="p-8 space-y-4">
                    {getCombinedAppointments().slice(0, 5).map(app => (
                      <div key={app.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 bg-slate-50/50 rounded-[2rem] border border-slate-100 hover:border-brand-blue/20 transition-all group gap-4">
                        <div className="flex items-center gap-5">
                          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100 shrink-0 group-hover:rotate-3 transition-transform">
                            <Calendar size={20} className="text-brand-blue" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 text-base">{app.clientName}</p>
                            <div className="flex items-center gap-3 mt-1">
                              <span className="text-[10px] bg-white px-2 py-0.5 rounded-full border border-slate-100 text-slate-500 font-bold">
                                {new Date(app.date).toLocaleDateString('de-DE')}
                              </span>
                              <span className="text-[10px] bg-white px-2 py-0.5 rounded-full border border-slate-100 text-slate-500 font-bold">
                                {app.time} Uhr
                              </span>
                              {app.serviceType && (
                                <span className="text-[10px] bg-brand-blue/10 px-2 py-0.5 rounded-full text-brand-blue font-bold">
                                  {app.serviceType}
                                </span>
                              )}
                              {app.type === 'customer' && (
                                <span className="text-[10px] bg-amber-100/50 text-amber-700 px-2 py-0.5 rounded-full font-bold">
                                  Kundenkalender
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <button 
                          onClick={() => {
                            setReportForm({...reportForm, appointmentId: app.id.toString()});
                            const clientLookupId = app.type === 'customer' ? app.raw?.customerId : app.raw?.client_id;
                            setSelectedClient(clients.find(c => c.id === clientLookupId));
                            setActiveTab('reports');
                          }}
                          className="px-6 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl text-xs font-bold hover:bg-brand-blue hover:text-white hover:border-brand-blue transition-all"
                        >
                          Bericht erstellen
                        </button>
                      </div>
                    ))}
                    {getCombinedAppointments().length === 0 && (
                      <div className="text-center py-12">
                        <p className="text-slate-400 italic">Keine anstehenden Termine gefunden.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'worked_hours' && (
              <AdminWorkedHours />
            )}

            {activeTab === 'personal_calendar' && (
              <AdminPersonalCalendar />
            )}

            {activeTab === 'ops_dashboard' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[
                    { label: 'Aktive Gebäude', value: calculateOpsStats().activeBuildings, icon: <Building2 size={22} />, color: 'text-blue-600', bg: 'bg-blue-50' },
                    { label: 'Erledigt Heute', value: calculateOpsStats().completedToday, icon: <CheckCircle2 size={22} />, color: 'text-green-600', bg: 'bg-green-50' },
                    { label: 'Ausstehend Heute', value: calculateOpsStats().pendingToday, icon: <Clock size={22} />, color: 'text-amber-600', bg: 'bg-amber-50' },
                    { label: 'Bestand Niedrig', value: calculateOpsStats().lowStock, icon: <AlertTriangle size={22} />, color: 'text-red-600', bg: 'bg-red-50' },
                  ].map((stat, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all group flex items-center gap-4">
                      <div className={`w-14 h-14 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center transition-transform group-hover:rotate-6`}>
                        {stat.icon}
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-tight mb-1">{stat.label}</p>
                        <p className="text-2xl font-bold text-slate-900 leading-none">{stat.value}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                    <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/30">
                      <div>
                        <h2 className="font-display text-xl font-bold text-slate-900">Heutige Route</h2>
                        <p className="text-xs text-slate-500 mt-1">Einsatzplan für den aktuellen Tag</p>
                      </div>
                      <button onClick={() => setActiveTab('ops_execution')} className="px-4 py-2 bg-white border border-slate-200 text-brand-blue rounded-xl text-xs font-bold hover:bg-blue-50 transition-all">Alle ansehen</button>
                    </div>
                    <div className="p-8 space-y-4">
                      {visits.filter(v => v.date === new Date().toISOString().split('T')[0]).slice(0, 5).map((v, idx) => (
                        <div key={idx} className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl border border-slate-100 hover:border-brand-blue/10 transition-all group">
                          <div className="flex items-center gap-4 text-left">
                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">
                              <MapPin size={18} className="text-brand-blue" />
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 text-sm truncate max-w-[150px]">{v.buildingName}</p>
                              <p className="text-[10px] text-slate-500 font-medium">{v.time} Uhr • {v.assignedStaff?.join(', ')}</p>
                            </div>
                          </div>
                          <span className={`px-3 py-1.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                            v.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                          }`}>
                            {v.status === 'completed' ? 'Beendet' : 'In Planung'}
                          </span>
                        </div>
                      ))}
                      {visits.filter(v => v.date === new Date().toISOString().split('T')[0]).length === 0 && (
                        <div className="text-center py-12 flex flex-col items-center gap-3">
                          <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-slate-300">
                            <Calendar size={24} />
                          </div>
                          <p className="text-slate-400 italic text-sm">Keine geplanten Besuche für heute.</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden text-left">
                    <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/30">
                      <div>
                        <h2 className="font-display text-xl font-bold text-slate-900">Einkaufsliste Vorschau</h2>
                        <p className="text-xs text-slate-500 mt-1">Artikel mit kritischem Bestandslevel</p>
                      </div>
                      <button onClick={() => setActiveTab('ops_shopping')} className="px-4 py-2 bg-white border border-slate-200 text-brand-blue rounded-xl text-xs font-bold hover:bg-blue-50 transition-all">Vollständige Liste</button>
                    </div>
                    <div className="p-8 space-y-4">
                      {inventory.filter(i => i.currentQuantity <= i.minQuantity).slice(0, 5).map((i, idx) => (
                        <div key={idx} className="flex items-center justify-between p-4 bg-red-50/30 rounded-2xl border border-red-100 hover:bg-red-50 transition-all group">
                          <div className="flex items-center gap-4 text-left">
                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100 group-hover:rotate-12 transition-transform">
                              <Package size={18} className="text-red-500" />
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 text-sm">{i.name}</p>
                              <p className="text-[10px] text-slate-500">Bestand: {i.currentQuantity} {i.unit} • Minimum: {i.minQuantity}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-extrabold text-red-600">Bedarf: {i.idealQuantity - i.currentQuantity}</p>
                          </div>
                        </div>
                      ))}
                      {inventory.filter(i => i.currentQuantity <= i.minQuantity).length === 0 && (
                        <div className="text-center py-12 flex flex-col items-center gap-3">
                          <div className="w-12 h-12 bg-green-50 rounded-full flex items-center justify-center text-green-300">
                            <CheckCircle2 size={24} />
                          </div>
                          <p className="text-green-600 py-4 italic text-sm font-medium">Alle Bestände sind ausreichend.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'ops_buildings' && (
              <div className="space-y-8">
                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                  <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                    <h2 className="font-display text-xl font-bold">Gebäude / Edifícios verwalten</h2>
                    <button 
                      onClick={() => setSelectedClient({ id: 'new_building' })} 
                      className="bg-brand-blue text-white px-6 py-3 rounded-2xl font-bold text-sm hover:bg-blue-700 transition-all flex items-center gap-2"
                    >
                      <Plus size={18} /> Neues Gebäude
                    </button>
                  </div>
                  
                  <div className="p-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {buildings.map((b, idx) => (
                        <div key={idx} className="bg-slate-50 rounded-3xl p-6 border border-slate-100 hover:border-brand-blue/30 transition-all group">
                          <div className="flex justify-between items-start mb-4">
                            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-slate-100">
                              <Building2 size={24} className="text-brand-blue" />
                            </div>
                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              b.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-slate-200 text-slate-600'
                            }`}>
                              {b.status}
                            </span>
                          </div>
                          <h3 className="font-bold text-slate-900 mb-1">{b.buildingName || b.name}</h3>
                          <p className="text-xs text-slate-500 mb-4 flex items-center gap-1">
                            <MapPin size={12} /> {b.address}, {b.city}
                          </p>
                          <div className="grid grid-cols-2 gap-4 mb-6">
                            <div className="bg-white p-3 rounded-xl border border-slate-100">
                              <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">Frequenz</p>
                              <p className="text-xs font-bold text-slate-700">{b.frequency}</p>
                            </div>
                            <div className="bg-white p-3 rounded-xl border border-slate-100">
                              <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">Dauer</p>
                              <p className="text-xs font-bold text-slate-700">{b.estimatedDuration} Min</p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button className="flex-1 bg-white border border-slate-200 text-slate-700 py-2 rounded-xl text-xs font-bold hover:bg-slate-100 transition-all">Details</button>
                            <button 
                              onClick={() => handleEditBuilding(b)}
                              className="flex-1 bg-brand-blue/10 text-brand-blue py-2 rounded-xl text-xs font-bold hover:bg-brand-blue/20 transition-all"
                            >
                              Bearbeiten
                            </button>
                            <button 
                              onClick={() => handleDeleteBuilding(b.id)}
                              className="p-2 bg-red-50 text-red-500 rounded-xl hover:bg-red-100 transition-all"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {selectedClient?.id === 'new_building' && (
                  <div className="fixed inset-0 bg-brand-dark/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-white rounded-[2.5rem] w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl"
                    >
                      <div className="p-8 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white z-10">
                        <h2 className="font-display text-2xl font-bold text-brand-dark">
                          {(buildingForm as any).id ? 'Gebäude bearbeiten' : 'Neues Gebäude registrieren'}
                        </h2>
                        <button onClick={() => setSelectedClient(null)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                          <X size={24} className="text-slate-400" />
                        </button>
                      </div>
                      
                      <form onSubmit={handleSaveBuilding} className="p-8 space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Kundenname</label>
                            <input 
                              type="text" required
                              value={buildingForm.name}
                              onChange={e => setBuildingForm({...buildingForm, name: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                              placeholder="z.B. Hausverwaltung Müller"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Gebäudebezeichnung</label>
                            <input 
                              type="text" required
                              value={buildingForm.buildingName}
                              onChange={e => setBuildingForm({...buildingForm, buildingName: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                              placeholder="z.B. Wohnanlage Sonnenpark"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Adresse</label>
                            <input 
                              type="text" required
                              value={buildingForm.address}
                              onChange={e => setBuildingForm({...buildingForm, address: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                              placeholder="Straße und Hausnummer"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">PLZ</label>
                              <input 
                                type="text" required
                                value={buildingForm.zip}
                                onChange={e => setBuildingForm({...buildingForm, zip: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Stadt</label>
                              <input 
                                type="text" required
                                value={buildingForm.city}
                                onChange={e => setBuildingForm({...buildingForm, city: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="pt-6 border-t border-slate-100">
                          <h3 className="text-sm font-bold text-brand-blue uppercase tracking-widest mb-6">Operative Details</h3>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Frequenz</label>
                              <select 
                                value={buildingForm.frequency}
                                onChange={e => setBuildingForm({...buildingForm, frequency: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                              >
                                <option>1x pro Woche</option>
                                <option>2x pro Woche</option>
                                <option>Alle 2 Wochen</option>
                                <option>Monatlich</option>
                              </select>
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Dauer (Minuten)</label>
                              <input 
                                type="number" required
                                value={buildingForm.estimatedDuration}
                                onChange={e => setBuildingForm({...buildingForm, estimatedDuration: parseInt(e.target.value)})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Priorität</label>
                              <select 
                                value={buildingForm.priority}
                                onChange={e => setBuildingForm({...buildingForm, priority: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                              >
                                <option value="low">Niedrig</option>
                                <option value="medium">Mittel</option>
                                <option value="high">Hoch</option>
                              </select>
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-end gap-4 pt-8">
                          <button 
                            type="button"
                            onClick={() => setSelectedClient(null)}
                            className="px-8 py-4 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-all"
                          >
                            Abbrechen
                          </button>
                          <button 
                            type="submit"
                            disabled={isSavingBuilding}
                            className="bg-brand-blue text-white px-12 py-4 rounded-2xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all flex items-center gap-2"
                          >
                            {isSavingBuilding ? <Clock className="animate-spin" /> : <Save size={20} />}
                            Gebäude speichern
                          </button>
                        </div>
                      </form>
                    </motion.div>
                  </div>
                )}
              </div>
            )}
            {activeTab === 'ops_schedule' && (
              <div className="space-y-8">
                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                  <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                    <div>
                      <h2 className="font-display text-xl font-bold">Wochenplanung / Agenda Semanal</h2>
                      <p className="text-xs text-slate-500 mt-1">Planung für 2 Personen, 5 Tage die Woche</p>
                    </div>
                    <div className="flex gap-3">
                      <button 
                        onClick={handleGenerateIdealSchedule}
                        className="bg-brand-blue/10 text-brand-blue px-6 py-3 rounded-2xl font-bold text-sm hover:bg-brand-blue/20 transition-all flex items-center gap-2"
                      >
                        <Repeat size={18} /> Idealplan generieren
                      </button>
                      <button 
                        onClick={() => handleDownloadOpsPDF('weekly_schedule')}
                        className="bg-slate-100 text-slate-700 px-6 py-3 rounded-2xl font-bold text-sm hover:bg-slate-200 transition-all flex items-center gap-2"
                      >
                        <Download size={18} /> PDF Export
                      </button>
                    </div>
                  </div>
                  
                  <div className="p-8 overflow-x-auto">
                    <div className="flex gap-6 min-w-[1200px]">
                      {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map((day) => {
                        const dayKey = day.toLowerCase() as keyof typeof weeklySchedule;
                        const dayTasks = weeklySchedule[dayKey] || [];
                        const totalMinutes = dayTasks.reduce((acc: number, t: any) => acc + (t.estimatedDuration || 60), 0);
                        
                        return (
                          <div key={day} className="flex-1 min-w-[220px] bg-slate-50 rounded-[2rem] p-4 border border-slate-100 flex flex-col h-[600px]">
                            <div className="mb-4 px-2 flex justify-between items-center">
                              <h3 className="font-bold text-slate-900">{day === 'Monday' ? 'Montag' : day === 'Tuesday' ? 'Dienstag' : day === 'Wednesday' ? 'Mittwoch' : day === 'Thursday' ? 'Donnerstag' : 'Freitag'}</h3>
                              <span className={`text-[10px] font-bold px-2 py-1 rounded-lg ${totalMinutes > 480 ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-brand-blue'}`}>
                                {Math.round(totalMinutes / 60)}h {totalMinutes % 60}m
                              </span>
                            </div>
                            
                            <div className="flex-1 space-y-3 overflow-y-auto pr-1 custom-scrollbar">
                              {dayTasks.map((task: any, idx: number) => (
                                <div key={idx} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group relative">
                                  <p className="text-xs font-bold text-slate-900 mb-1">{task.buildingName}</p>
                                  <div className="flex items-center justify-between">
                                    <span className="text-[10px] text-slate-500 flex items-center gap-1">
                                      <Clock size={10} /> {task.estimatedDuration}m
                                    </span>
                                    <span className="text-[10px] font-bold text-brand-blue">{task.assignedStaff?.[0] || 'Team'}</span>
                                  </div>
                                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                                    <button 
                                      onClick={() => {
                                        const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
                                        const currentIdx = days.indexOf(dayKey as string);
                                        const nextDay = days[(currentIdx + 1) % 5];
                                        handleMoveInSchedule(dayKey as string, task.id, nextDay);
                                      }}
                                      className="p-1 hover:bg-slate-100 rounded text-slate-400"
                                      title="Tag wechseln"
                                    >
                                      <ArrowRightLeft size={12} />
                                    </button>
                                    <button 
                                      onClick={() => handleRemoveFromSchedule(dayKey as string, task.id)}
                                      className="p-1 hover:bg-red-50 rounded text-red-400"
                                      title="Entfernen"
                                    >
                                      <X size={12} />
                                    </button>
                                  </div>
                                </div>
                              ))}
                              <button 
                                onClick={() => setAddingTaskToDay(dayKey)}
                                className="w-full py-3 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 hover:border-brand-blue hover:text-brand-blue transition-all flex items-center justify-center gap-2"
                              >
                                <Plus size={16} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {addingTaskToDay && (
                  <div className="fixed inset-0 bg-brand-dark/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-white rounded-[2.5rem] w-full max-w-md shadow-2xl"
                    >
                      <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                        <h2 className="font-display text-xl font-bold text-brand-dark">Gebäude hinzufügen</h2>
                        <button onClick={() => setAddingTaskToDay(null)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                          <X size={24} className="text-slate-400" />
                        </button>
                      </div>
                      <div className="p-8 space-y-4">
                        <p className="text-sm text-slate-500">Wählen Sie um Gebäude para {addingTaskToDay === 'monday' ? 'Montag' : addingTaskToDay === 'tuesday' ? 'Dienstag' : addingTaskToDay === 'wednesday' ? 'Mittwoch' : addingTaskToDay === 'thursday' ? 'Donnerstag' : 'Freitag'} hinzuzufügen.</p>
                        <div className="max-h-64 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                          {buildings.filter(b => b.status === 'active').map(b => (
                            <button 
                              key={b.id}
                              onClick={async () => {
                                const newSchedule = { ...weeklySchedule };
                                if (addingTaskToDay) {
                                  (newSchedule as any)[addingTaskToDay].push({
                                    id: b.id,
                                    buildingName: b.buildingName || b.name,
                                    estimatedDuration: b.estimatedDuration || 60,
                                    assignedStaff: b.assignedStaff || ['Team A']
                                  });
                                  setWeeklySchedule(newSchedule);
                                  setAddingTaskToDay(null);
                                  try {
                                    await authFetch('/api/admin/ops/schedule', {
                                      method: 'POST',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify(newSchedule)
                                    });
                                  } catch (err) { console.error(err); }
                                }
                              }}
                              className="w-full text-left p-4 rounded-xl border border-slate-100 hover:border-brand-blue hover:bg-blue-50 transition-all font-medium text-sm"
                            >
                              {b.buildingName || b.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'ops_execution' && (
              <div className="space-y-8">
                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                  <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                    <h2 className="font-display text-xl font-bold">Ausführung & Visitas</h2>
                    <div className="flex gap-4">
                      <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                          type="text" 
                          placeholder="Nach Gebäude suchen..."
                          className="pl-12 pr-6 py-3 bg-slate-50 border-slate-100 rounded-2xl text-sm focus:ring-2 focus:ring-brand-blue transition-all w-64"
                        />
                      </div>
                      <button 
                        onClick={() => {
                          setVisitForm({
                            buildingId: '', buildingName: '', date: new Date().toISOString().split('T')[0],
                            time: '08:00', status: 'pending', assignedStaff: ['Team A'],
                            duration: 60, notes: '', productsUsed: []
                          });
                          setSelectedClient({ id: 'new_visit' });
                        }}
                        className="bg-brand-blue text-white px-6 py-3 rounded-2xl font-bold text-sm hover:bg-blue-700 transition-all flex items-center gap-2"
                      >
                        <Plus size={18} /> Besuch erfassen
                      </button>
                    </div>
                  </div>
                  
                  <div className="p-8">
                    <div className="space-y-4">
                      {visits.map((v, idx) => (
                        <div key={idx} className="bg-slate-50 rounded-3xl p-6 border border-slate-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                          <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-slate-100">
                              <UserCheck size={28} className="text-brand-blue" />
                            </div>
                            <div>
                              <h3 className="font-bold text-slate-900">{v.buildingName}</h3>
                              <p className="text-xs text-slate-500 flex items-center gap-1">
                                <Calendar size={12} /> {new Date(v.date).toLocaleDateString('de-DE')} • <Clock size={12} /> {v.time} Uhr
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex flex-wrap gap-4 items-center">
                            <div className="text-center px-4 border-r border-slate-200 hidden md:block">
                              <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">Personal</p>
                              <p className="text-xs font-bold text-slate-700">{v.assignedStaff?.join(', ')}</p>
                            </div>
                            <div className="text-center px-4 border-r border-slate-200 hidden md:block">
                              <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">Dauer</p>
                              <p className="text-xs font-bold text-slate-700">{v.duration || v.estimatedDuration} Min</p>
                            </div>
                            <select 
                              value={v.status}
                              onChange={(e) => handleUpdateVisitStatus(v.id, e.target.value)}
                              className={`px-4 py-2 rounded-xl text-xs font-bold border-none focus:ring-2 focus:ring-brand-blue ${
                                v.status === 'completed' ? 'bg-green-100 text-green-700' : 
                                v.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                              }`}
                            >
                              <option value="pending">Ausstehend</option>
                              <option value="completed">Abgeschlossen</option>
                              <option value="rescheduled">Reagendado</option>
                              <option value="cancelled">Storniert</option>
                            </select>
                            <button className="p-3 hover:bg-white rounded-xl text-slate-400 transition-all border border-transparent hover:border-slate-100">
                              <History size={20} />
                            </button>
                            <button 
                              onClick={() => handleEditVisit(v)}
                              className="p-3 hover:bg-white rounded-xl text-slate-400 transition-all border border-transparent hover:border-slate-100"
                            >
                              <Edit size={20} />
                            </button>
                            <button 
                              onClick={() => handleDeleteVisit(v.id)}
                              className="p-3 hover:bg-white rounded-xl text-red-400 transition-all border border-transparent hover:border-red-50"
                            >
                              <Trash2 size={20} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {selectedClient?.id === 'new_visit' && (
                  <div className="fixed inset-0 bg-brand-dark/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="bg-white rounded-[2.5rem] w-full max-w-2xl shadow-2xl"
                    >
                      <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                        <h2 className="font-display text-2xl font-bold text-brand-dark">
                          {(visitForm as any).id ? 'Besuch bearbeiten' : 'Besuch erfassen'}
                        </h2>
                        <button onClick={() => setSelectedClient(null)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                          <X size={24} className="text-slate-400" />
                        </button>
                      </div>
                      
                      <form onSubmit={handleSaveVisit} className="p-8 space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Gebäude</label>
                            <select 
                              required
                              value={visitForm.buildingId}
                              onChange={e => {
                                const b = buildings.find(b => b.id === e.target.value);
                                setVisitForm({...visitForm, buildingId: e.target.value, buildingName: b?.buildingName || b?.name || ''});
                              }}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                            >
                              <option value="">Gebäude wählen...</option>
                              {buildings.map(b => (
                                <option key={b.id} value={b.id}>{b.buildingName || b.name}</option>
                              ))}
                            </select>
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Datum</label>
                            <input 
                              type="date" required
                              value={visitForm.date}
                              onChange={e => setVisitForm({...visitForm, date: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Uhrzeit</label>
                            <input 
                              type="time" required
                              value={visitForm.time}
                              onChange={e => setVisitForm({...visitForm, time: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Dauer (Min)</label>
                            <input 
                              type="number" required
                              value={visitForm.duration}
                              onChange={e => setVisitForm({...visitForm, duration: parseInt(e.target.value)})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Personal</label>
                          <input 
                            type="text"
                            placeholder="z.B. Team A, João"
                            value={visitForm.assignedStaff.join(', ')}
                            onChange={e => setVisitForm({...visitForm, assignedStaff: e.target.value.split(',').map(s => s.trim())})}
                            className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Notizen</label>
                          <textarea 
                            value={visitForm.notes}
                            onChange={e => setVisitForm({...visitForm, notes: e.target.value})}
                            className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all h-24"
                            placeholder="Besonderheiten..."
                          />
                        </div>

                        <div className="flex justify-end gap-4 pt-6">
                          <button 
                            type="button"
                            onClick={() => setSelectedClient(null)}
                            className="px-8 py-4 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-all"
                          >
                            Abbrechen
                          </button>
                          <button 
                            type="submit"
                            disabled={isSavingVisit}
                            className="bg-brand-blue text-white px-12 py-4 rounded-2xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all flex items-center gap-2"
                          >
                            {isSavingVisit ? <Clock className="animate-spin" /> : <Save size={20} />}
                            Speichern
                          </button>
                        </div>
                      </form>
                    </motion.div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'ops_inventory' && (
              <div className="space-y-8">
                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                  <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                    <h2 className="font-display text-xl font-bold">Lager & Bestand</h2>
                    <button 
                      onClick={() => setSelectedClient({ id: 'new_inventory' })} 
                      className="bg-brand-blue text-white px-6 py-3 rounded-2xl font-bold text-sm hover:bg-blue-700 transition-all flex items-center gap-2"
                    >
                      <Plus size={18} /> Produkt hinzufügen
                    </button>
                  </div>
                  
                  <div className="p-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                      {inventory.map((item, idx) => (
                        <div key={idx} className="bg-slate-50 rounded-3xl p-6 border border-slate-100 flex flex-col">
                          <div className="flex justify-between items-start mb-4">
                            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-slate-100">
                              <Package size={24} className={item.currentQuantity <= item.minQuantity ? "text-red-500" : "text-brand-blue"} />
                            </div>
                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              item.currentQuantity === 0 ? 'bg-red-100 text-red-700' : 
                              item.currentQuantity <= item.minQuantity ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'
                            }`}>
                              {item.currentQuantity === 0 ? 'Leer' : item.currentQuantity <= item.minQuantity ? 'Niedrig' : 'OK'}
                            </span>
                          </div>
                          <h3 className="font-bold text-slate-900 mb-1">{item.name}</h3>
                          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-4">{item.category}</p>
                          
                          <div className="mt-auto space-y-4">
                            <div className="bg-white p-4 rounded-2xl border border-slate-100">
                              <div className="flex justify-between items-center mb-2">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Bestand</span>
                                <span className="text-sm font-bold text-slate-900">{item.currentQuantity} / {item.idealQuantity} {item.unit}</span>
                              </div>
                              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                <div 
                                  className={`h-full transition-all ${item.currentQuantity <= item.minQuantity ? 'bg-red-500' : 'bg-brand-blue'}`}
                                  style={{ width: `${Math.min(100, (item.currentQuantity / item.idealQuantity) * 100)}%` }}
                                ></div>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <button 
                                onClick={() => handleUpdateInventoryQuantity(item, -1)}
                                className="flex-1 bg-white border border-slate-200 text-slate-700 py-2 rounded-xl text-xs font-bold hover:bg-slate-100 transition-all"
                              >
                                -
                              </button>
                              <button 
                                onClick={() => handleUpdateInventoryQuantity(item, 1)}
                                className="flex-1 bg-white border border-slate-200 text-slate-700 py-2 rounded-xl text-xs font-bold hover:bg-slate-100 transition-all"
                              >
                                +
                              </button>
                              <button 
                                onClick={() => handleEditInventory(item)}
                                className="p-2 bg-slate-100 text-slate-500 rounded-xl hover:bg-slate-200 transition-all"
                              >
                                <Edit size={14} />
                              </button>
                              <button 
                                onClick={() => handleDeleteInventory(item.id)}
                                className="p-2 bg-red-50 text-red-500 rounded-xl hover:bg-red-100 transition-all"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'ops_shopping' && (
              <div className="space-y-8">
                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                  <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                    <div>
                      <h2 className="font-display text-xl font-bold">Einkaufsliste / Lista de Compras</h2>
                      <p className="text-xs text-slate-500 mt-1">Automatisch generiert basierend auf Mindestbeständen</p>
                    </div>
                    <div className="flex gap-4">
                      <button 
                        onClick={() => setSelectedClient({ id: 'new_inventory' })} 
                        className="bg-white border border-slate-200 text-slate-700 px-6 py-3 rounded-2xl font-bold text-sm hover:bg-slate-50 transition-all flex items-center gap-2"
                      >
                        <Plus size={18} /> Produkt hinzufügen
                      </button>
                      <button 
                        onClick={() => handleDownloadOpsPDF('shopping_list')}
                        className="bg-brand-blue text-white px-6 py-3 rounded-2xl font-bold text-sm hover:bg-blue-700 transition-all flex items-center gap-2"
                      >
                        <Download size={18} /> Als PDF exportieren
                      </button>
                    </div>
                  </div>
                  
                  <div className="p-8">
                    <div className="table-responsive">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-slate-50 text-[10px] font-bold text-brand-gray uppercase tracking-widest">
                            <th className="px-8 py-4">Produkt</th>
                            <th className="px-8 py-4">Kategorie</th>
                            <th className="px-8 py-4">Aktuell</th>
                            <th className="px-8 py-4">Bedarf</th>
                            <th className="px-8 py-4">Priorität</th>
                            <th className="px-8 py-4 text-right">Aktion</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                          {inventory.filter(i => i.currentQuantity <= i.minQuantity).map((item, idx) => (
                            <tr key={idx} className="text-sm hover:bg-slate-50/50 transition-colors">
                              <td className="px-8 py-4 font-bold text-slate-900">{item.name}</td>
                              <td className="px-8 py-4 text-slate-500">{item.category}</td>
                              <td className="px-8 py-4 text-slate-500">{item.currentQuantity} {item.unit}</td>
                              <td className="px-8 py-4 font-bold text-red-600">{item.idealQuantity - item.currentQuantity} {item.unit}</td>
                              <td className="px-8 py-4">
                                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                  item.currentQuantity === 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
                                }`}>
                                  {item.currentQuantity === 0 ? 'Urgente' : 'Pendente'}
                                </span>
                              </td>
                             <td className="px-8 py-4 text-right">
                                <div className="flex justify-end gap-2 text-right">
                                  <button 
                                    onClick={() => handleMarkAsPurchased(item)}
                                    className="p-2 text-brand-blue hover:bg-blue-50 rounded-lg transition-all"
                                    title="Als gekauft markieren"
                                  >
                                    <Check size={18} />
                                  </button>
                                  <button 
                                    onClick={() => handleEditInventory(item)}
                                    className="p-2 text-slate-400 hover:text-brand-blue rounded-lg transition-all"
                                    title="Bearbeiten"
                                  >
                                    <Edit size={16} />
                                  </button>
                                  <button 
                                    onClick={() => handleDeleteInventory(item.id)}
                                    className="p-2 text-red-300 hover:text-red-500 rounded-lg transition-all"
                                    title="Löschen"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                          {inventory.filter(i => i.currentQuantity <= i.minQuantity).length === 0 && (
                            <tr>
                              <td colSpan={6} className="px-8 py-12 text-center text-slate-400 italic">
                                Keine Produkte auf der Einkaufsliste. Alles im grünen Bereich!
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {activeTab === 'customer_appointments' && (
              <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/35">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-slate-800">Interner Kundenkalender</h2>
                    <p className="text-slate-500 text-xs font-medium mt-1">Hier verwalten Sie Termine, die von registrierten Kunden hausintern gebucht wurden.</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      onClick={handleExportAppointmentsPDF}
                      className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all"
                      title="Als PDF herunterladen"
                    >
                      <Download size={16} />
                      <span>Exportar PDF</span>
                    </button>
                    <button
                      onClick={handlePrintAppointments}
                      className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all"
                      title="Liste drucken"
                    >
                      <Printer size={16} />
                      <span>Drucken</span>
                    </button>
                    <button
                      onClick={handleCustAppOpenCreate}
                      className="flex items-center gap-2 bg-brand-blue hover:bg-blue-600 text-white px-5 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider shadow-lg shadow-blue-500/15"
                    >
                      <Plus size={16} />
                      <span>Neuen Termin manuell buchen</span>
                    </button>
                  </div>
                </div>

                {/* Filters and Views Bar */}
                <div className="p-6 border-b border-slate-100 bg-white grid grid-cols-1 md:grid-cols-4 gap-4">
                  {/* Status filter */}
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">Status</label>
                    <select
                      value={custAppFilterStatus}
                      onChange={(e) => setCustAppFilterStatus(e.target.value)}
                      className="w-full bg-slate-50 border-none rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand-blue"
                    >
                      <option value="all">Alle Statusse</option>
                      <option value="Angefragt">Angefragt</option>
                      <option value="Bestätigt">Bestätigt</option>
                      <option value="Abgelehnt">Abgelehnt</option>
                      <option value="Erledigt">Erledigt</option>
                    </select>
                  </div>

                  {/* Client filter */}
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">Kunde</label>
                    <select
                      value={custAppFilterClient}
                      onChange={(e) => setCustAppFilterClient(e.target.value)}
                      className="w-full bg-slate-50 border-none rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand-blue"
                    >
                      <option value="all">Alle Kunden</option>
                      {clients.map(c => (
                        <option key={c.id} value={c.id}>{c.name || c.email}</option>
                      ))}
                    </select>
                  </div>

                  {/* View mode toggle */}
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">Ansichtstyp</label>
                    <div className="grid grid-cols-4 bg-slate-100 p-1 rounded-xl">
                      {(['list', 'month', 'week', 'day'] as const).map(vt => (
                        <button
                          key={vt}
                          onClick={() => setCustAppFilterViewType(vt)}
                          className={`py-1.5 text-xs font-bold rounded-lg transition-all capitalize ${
                            custAppFilterViewType === vt 
                              ? 'bg-white text-brand-blue shadow-sm' 
                              : 'text-slate-500 hover:text-slate-800'
                          }`}
                        >
                          {vt === 'list' ? 'Liste' : (vt === 'month' ? 'Monat' : (vt === 'week' ? 'Woche' : 'Tag'))}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Ref Date picker (only if not List view) */}
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold text-slate-400">
                      {custAppFilterViewType === 'list' ? 'Referenzdatum (Inaktiv)' : 'Fokusdatum'}
                    </label>
                    <input
                      type="date"
                      value={custAppSelectedDate}
                      onChange={(e) => setCustAppSelectedDate(e.target.value)}
                      disabled={custAppFilterViewType === 'list'}
                      className="w-full bg-slate-50 disabled:opacity-50 border-none rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand-blue"
                    />
                  </div>
                </div>

                {/* Main Content Area */}
                <div className="p-8">
                  {/* Monthly grid calendar view */}
                  {custAppFilterViewType === 'month' && (() => {
                    const baseDate = new Date(custAppSelectedDate);
                    const year = baseDate.getFullYear();
                    const month = baseDate.getMonth();
                    
                    const firstDayOfMonth = new Date(year, month, 1).getDay();
                    const daysInMonth = new Date(year, month + 1, 0).getDate();
                    
                    // Adjust day offset to start with Monday (0=Sunday, 1=Monday ... 6=Saturday)
                    const adjustedOffset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;
                    
                    const listDays = [];
                    for (let i = 0; i < adjustedOffset; i++) {
                      listDays.push(null);
                    }
                    for (let d = 1; d <= daysInMonth; d++) {
                      listDays.push(new Date(year, month, d));
                    }
                    
                    const weekDays = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
                    
                    return (
                      <div className="space-y-6">
                        <div className="text-center font-display text-lg font-extrabold text-slate-800">
                          {baseDate.toLocaleString('de-DE', { month: 'long', year: 'numeric' })}
                        </div>
                        <div className="grid grid-cols-7 gap-2">
                          {weekDays.map(wd => (
                            <div key={wd} className="text-center text-xs font-bold text-slate-400 py-2">
                              {wd}
                            </div>
                          ))}
                          {listDays.map((day, idx) => {
                            if (!day) return <div key={`empty-${idx}`} className="bg-slate-50/20 rounded-xl h-24 border border-transparent" />;
                            
                            const dateStr = formatLocalDate(day);
                            const dayApps = customerAppointments.filter(app => {
                              const matchesStatus = custAppFilterStatus === 'all' || app.status === custAppFilterStatus;
                              const matchesClient = custAppFilterClient === 'all' || app.customerId === custAppFilterClient;
                              const matchesService = custAppFilterService === 'all' || app.serviceType === custAppFilterService;
                              return matchesStatus && matchesClient && matchesService && app.date === dateStr;
                            }).sort((a, b) => {
                              const timeA = a.startTime || '00:00';
                              const timeB = b.startTime || '00:00';
                              return timeA.localeCompare(timeB);
                            });
                            
                            return (
                              <div key={dateStr} className="bg-slate-50/50 hover:bg-slate-50 border border-slate-100 rounded-xl p-2 min-h-[96px] transition-colors flex flex-col justify-between">
                                <div className="text-xs font-bold text-slate-400">{day.getDate()}</div>
                                <div className="space-y-1 mt-1 overflow-y-auto max-h-16 custom-scrollbar text-left">
                                  {dayApps.map(app => (
                                    <div
                                      key={app.id}
                                      onClick={() => handleCustAppOpenEdit(app)}
                                      title={`${app.customerName} - ${app.startTime}`}
                                      className={`text-[9px] font-bold p-1 rounded-md border cursor-pointer truncate ${
                                        app.status === 'Bestätigt' 
                                          ? 'bg-blue-50 text-blue-700 border-blue-100 hover:bg-blue-100' 
                                          : app.status === 'Erledigt'
                                          ? 'bg-slate-100 text-slate-400 border-slate-200 line-through hover:bg-slate-200'
                                          : app.status === 'Angefragt'
                                          ? 'bg-amber-50 text-amber-700 border-amber-100 hover:bg-amber-150'
                                          : app.status === 'Abgelehnt'
                                          ? 'bg-rose-50 text-rose-700 border-rose-100 hover:bg-rose-100'
                                          : 'bg-slate-50 text-slate-600 border-slate-100 hover:bg-slate-100'
                                      }`}
                                    >
                                      {app.startTime} {app.customerName.split(' ')[0]}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Standard Table or list layout */}
                  {(custAppFilterViewType === 'list' || custAppFilterViewType === 'week' || custAppFilterViewType === 'day') && (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-100">
                            <th className="px-6 py-4">Termindatum</th>
                            <th className="px-6 py-4">Premium-Kunde</th>
                            <th className="px-6 py-4">Service & Adresse</th>
                            <th className="px-6 py-4">Zusatzinfos</th>
                            <th className="px-6 py-4">Status</th>
                            <th className="px-6 py-4 text-right">Aktion</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                          {(() => {
                            const filteredList = getFilteredCustApps();

                            if (filteredList.length === 0) {
                              return (
                                <tr>
                                  <td colSpan={6} className="text-center py-12 text-slate-400">
                                    Keine Termine für diese Filterkombination gefunden.
                                  </td>
                                </tr>
                              );
                            }

                            let lastWeekRangeStr = '';

                            return filteredList.flatMap((app) => {
                              const rows = [];
                              const currentWeekRangeStr = getWeekRangeString(app.date);
                              
                              if (currentWeekRangeStr !== lastWeekRangeStr) {
                                lastWeekRangeStr = currentWeekRangeStr;
                                rows.push(
                                  <tr key={`week-header-${currentWeekRangeStr}`} className="bg-slate-50/80 border-b border-slate-100/80">
                                    <td colSpan={6} className="px-6 py-3 bg-slate-100/50 text-blue-900 font-extrabold text-[11px] tracking-wider uppercase font-display">
                                      📅 {currentWeekRangeStr}
                                    </td>
                                  </tr>
                                );
                              }

                              rows.push(
                                <tr key={app.id} className="text-sm border-b border-slate-50/50 hover:bg-slate-50/30 transition-colors">
                                  <td className="px-6 py-4">
                                    <div className="font-bold text-slate-800">
                                      {parseLocalDate(app.date).toLocaleDateString('de-DE', { weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit' })}
                                    </div>
                                    <div className="text-xs text-brand-blue font-bold font-mono mt-0.5">
                                      {app.startTime} Uhr
                                    </div>
                                  </td>
                                  <td className="px-6 py-4">
                                    <div className="font-semibold text-slate-800">{app.customerName}</div>
                                    <div className="text-xs text-slate-400 truncate max-w-[160px]">{app.customerEmail}</div>
                                  </td>
                                  <td className="px-6 py-4">
                                    <div className="font-semibold text-slate-700">{app.serviceType}</div>
                                    <div className="text-xs text-slate-500 font-bold font-mono my-0.5">
                                      ⏱️ {app.durationHours || 3} Std. {app.durationInWords ? `(${app.durationInWords})` : ''}
                                    </div>
                                    <div className="text-xs text-slate-400 break-words max-w-[200px]">{app.objectAddress || 'Keine Adresse'}</div>
                                  </td>
                                  <td className="px-6 py-4">
                                    {app.notes ? (
                                      <div className="text-xs text-slate-500 bg-slate-50 p-2 rounded-lg border border-slate-100 max-w-[200px] break-words italic">
                                        "{app.notes}"
                                      </div>
                                    ) : (
                                      <span className="text-xs text-slate-400">-</span>
                                    )}
                                  </td>
                                  <td className="px-6 py-4">
                                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                                      app.status === 'Bestätigt'
                                        ? 'bg-blue-50 text-blue-700 border border-blue-100'
                                        : app.status === 'Angefragt'
                                        ? 'bg-amber-50 text-amber-700 border border-amber-100 animate-pulse'
                                        : app.status === 'Abgelehnt'
                                        ? 'bg-rose-50 text-rose-700 border-rose-100'
                                        : 'bg-slate-50 text-slate-600 border border-slate-200'
                                    }`}>
                                      {app.status}
                                    </span>
                                  </td>
                                  <td className="px-6 py-4 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                      {app.status === 'Angefragt' && (
                                        <>
                                          <button
                                            onClick={() => handleCustAppStatusChange(app.id, 'Bestätigt')}
                                            className="text-white bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded-lg text-xs font-bold transition-all"
                                          >
                                            Bestätigen
                                          </button>
                                          <button
                                            onClick={() => handleCustAppStatusChange(app.id, 'Abgelehnt')}
                                            className="text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-1 rounded-lg text-xs font-bold transition-all"
                                          >
                                            Ablehnen
                                          </button>
                                        </>
                                      )}
                                      {app.status === 'Bestätigt' && (
                                        <button
                                          onClick={() => handleCustAppStatusChange(app.id, 'Erledigt')}
                                          className="text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1 rounded-lg text-xs font-bold transition-all"
                                        >
                                          Als erledigt markieren
                                        </button>
                                      )}
                                      <button
                                        onClick={() => handleCustAppOpenEdit(app)}
                                        className="text-slate-500 hover:text-slate-800 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                                        title="Bearbeiten"
                                      >
                                        Edit
                                      </button>
                                      <button
                                        onClick={() => handleCustAppDelete(app.id)}
                                        className="text-rose-500 hover:text-rose-700 p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                                        title="Löschen"
                                      >
                                        Delete
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );

                              return rows;
                            });
                          })()}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
            {activeTab === 'appointments' && (
              <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                  <h2 className="font-display text-xl font-bold">Alle Termine</h2>
                </div>
                <div className="table-responsive">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-50 text-[10px] font-bold text-brand-gray uppercase tracking-widest">
                        <th className="px-8 py-4">Datum / Uhrzeit</th>
                        <th className="px-8 py-4">Kunde</th>
                        <th className="px-8 py-4">Service / Paket</th>
                        <th className="px-8 py-4">Status</th>
                        <th className="px-8 py-4 text-right">Aktion</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {getCombinedAppointments().map(app => (
                        <tr key={`${app.type}-${app.id}`} className="text-sm">
                          <td className="px-8 py-4">
                            <div className="font-bold">{new Date(app.date).toLocaleDateString('de-DE')}</div>
                            <div className="text-xs text-slate-400">{app.time} Uhr</div>
                          </td>
                          <td className="px-8 py-4">
                            <div className="font-medium">{app.clientName}</div>
                            <div className="text-xs text-slate-400">{app.clientEmail}</div>
                          </td>
                          <td className="px-8 py-4">
                            <span className="px-2 py-1 bg-blue-50 text-brand-blue rounded text-[10px] font-bold uppercase">
                              {app.serviceType}
                            </span>
                            {app.type === 'customer' && (
                              <span className="ml-2 text-[10px] bg-amber-100/50 text-amber-700 px-2 py-0.5 rounded-full font-bold">
                                Kundenkalender
                              </span>
                            )}
                          </td>
                          <td className="px-8 py-4">
                            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                              app.status === 'confirmed' ? 'bg-green-50 text-green-600' : 
                              app.status === 'completed' ? 'bg-slate-100 text-slate-500' : 
                              app.status === 'cancelled' ? 'bg-red-50 text-red-600' : 
                              'bg-orange-50 text-orange-600'
                            }`}>
                              {app.status === 'confirmed' ? 'Bestätigt' : 
                               app.status === 'completed' ? 'Erledigt' : 
                               app.status === 'cancelled' ? 'Storniert' : 
                               'Ausstehend'}
                            </span>
                          </td>
                          <td className="px-8 py-4 text-right">
                            <div className="flex justify-end gap-2">
                              {(app.status === 'pending' || app.rawStatus === 'Angefragt') && (
                                <button 
                                  onClick={() => {
                                    if (app.type === 'customer') {
                                      handleCustAppStatusChange(app.id, 'Bestätigt');
                                    } else {
                                      handleStatusUpdate(app.id, 'confirmed');
                                    }
                                  }}
                                  className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                  title="Bestätigen"
                                >
                                  <CheckCircle2 size={18} />
                                </button>
                              )}
                              {app.status !== 'cancelled' && app.status !== 'completed' && app.rawStatus !== 'Abgelehnt' && app.rawStatus !== 'Erledigt' && (
                                <button 
                                  onClick={() => {
                                    if (confirm('Termin wirklich stornieren?')) {
                                      if (app.type === 'customer') {
                                        handleCustAppStatusChange(app.id, 'Abgelehnt');
                                      } else {
                                        handleStatusUpdate(app.id, 'cancelled');
                                      }
                                    }
                                  }}
                                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                  title="Stornieren"
                                >
                                  <X size={18} />
                                </button>
                              )}
                              <button 
                                onClick={() => {
                                  if (app.type === 'customer') {
                                    handleCustAppDelete(app.id);
                                  } else {
                                    handleDeleteAppointment(app.id);
                                  }
                                }}
                                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Löschen"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            {activeTab === 'register' && (
              <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-slate-100 bg-slate-50/30">
                  <h2 className="font-display text-2xl font-bold text-slate-900 leading-tight">Cliente de Registro Único</h2>
                  <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-bold">Schnellregistrierung für Neukunden</p>
                </div>
                  <form onSubmit={handleRegisterClient} className="p-4 sm:p-8 space-y-8 text-left">
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 sm:gap-8">
                    <div className="space-y-3">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Name / Firma</label>
                      <input 
                        required
                        type="text" 
                        value={clientRegForm.name}
                        onChange={e => setClientRegForm({...clientRegForm, name: e.target.value})}
                        className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                        placeholder="Vollständiger Name"
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">E-Mail Adresse</label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                          type="email" 
                          value={clientRegForm.email}
                          onChange={e => setClientRegForm({...clientRegForm, email: e.target.value})}
                          className="w-full bg-slate-50 border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                          placeholder="kunde@beispiel.de"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Telefonnummer</label>
                      <input 
                        type="tel" 
                        value={clientRegForm.phone}
                        onChange={e => setClientRegForm({...clientRegForm, phone: e.target.value})}
                        className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                        placeholder="+49 (0) 123 456789"
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Standort / Adresse</label>
                      <div className="relative">
                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                          type="text" 
                          value={clientRegForm.address}
                          onChange={e => setClientRegForm({...clientRegForm, address: e.target.value})}
                          className="w-full bg-slate-50 border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                          placeholder="Straße, Hausnr., PLZ Ort"
                        />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Einstufung des Kunden</label>
                      <select 
                        value={clientRegForm.clientType}
                        onChange={e => setClientRegForm({...clientRegForm, clientType: e.target.value})}
                        className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                      >
                        <option value="private">Privatperson</option>
                        <option value="company">Unternehmen / Gewerbe</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end pt-8 border-t border-slate-100">
                    <button 
                      type="submit"
                      className="bg-brand-blue text-white px-12 py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-500/10 flex items-center gap-2 group"
                    >
                      <span>Kunde registrieren & PDF generieren</span>
                      <ArrowRightLeft size={18} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </form>
              </div>
            )}

            {activeTab === 'contracts' && (
              <div className="space-y-8">
                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden text-left">
                  <div className="p-8 border-b border-slate-100 bg-slate-50/30">
                    <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-6">
                      <div className="flex items-center gap-4">
                        <div>
                          <h2 className="font-display text-2xl font-bold text-brand-dark">
                            Principal Servicevertrag
                          </h2>
                          <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-bold">Definieren Sie Konditionen und Leistungen</p>
                        </div>
                        {contractForm.id && (
                          <button 
                            onClick={() => {
                              setContractForm({
                                id: null,
                                contractNumber: `VT-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`,
                                clientName: '',
                                address: '',
                                responsiblePerson: '',
                                phone: '',
                                email: '',
                                propertyType: 'Wohnhaus',
                                floors: 4,
                                apartments: 11,
                                packageId: 'A',
                                frequency: '1x pro Woche',
                                areas: {
                                  treppenhaus: true,
                                  keller: false,
                                  aussenbereich: false,
                                  muellplatz: false,
                                  fenster: false,
                                  eingangsbereich: true,
                                },
                                checklist: INITIAL_CONTRACT_CHECKLIST,
                                customItems: [],
                                monthlyPrice: 0,
                                pricePerCleaning: 0,
                                hourlyRate: 35,
                                discount: 0,
                                extraFee: 0,
                                hasVAT: true,
                                taxNote: TAX_NOTES.standard,
                                paymentDate: 1,
                                paymentMethod: 'Überweisung',
                                paymentType: 'standard',
                                bankName: '',
                                ownerName: '',
                                iban: '',
                                bic: '',
                                duration: '12 Monate',
                                noticePeriod: '3 Monate zum Monatsende',
                                startDate: new Date().toISOString().split('T')[0],
                                insurance: true,
                                serviceHours: 'Mo-Fr 08:00 - 12:00 Uhr',
                                notes: ''
                              });
                              setSelectedClient(null);
                            }}
                            className="bg-slate-100 text-slate-500 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all border border-slate-200"
                          >
                            Neu erstellen
                          </button>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {[
                          { id: 'A', label: 'Basic', price: 110 },
                          { id: 'B', label: 'Standard', price: 180 },
                          { id: 'C', label: 'Premium', price: 250 },
                          { id: 'D', label: 'Individual', price: 400 },
                        ].map(pkg => (
                          <button
                            key={pkg.id}
                            type="button"
                            onClick={() => {
                              setContractForm({
                                ...contractForm,
                                packageId: pkg.id,
                                monthlyPrice: pkg.price
                              });
                            }}
                            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                              contractForm.packageId === pkg.id 
                                ? 'bg-brand-blue text-white shadow-lg shadow-blue-500/20' 
                                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            Paket {pkg.id}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <form onSubmit={handleSaveContract} className="p-8 space-y-12">
                    {/* Client Data */}
                    <div className="space-y-6">
                      <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-brand-blue">
                            <Users size={16} strokeWidth={2.5} />
                          </div>
                          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest">1. Identificação do Cliente</h3>
                        </div>
                        {clients.length > 0 && (
                          <select 
                            className="text-xs font-bold text-brand-blue bg-blue-50/50 border border-blue-100 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-brand-blue outline-none transition-all cursor-pointer"
                            onChange={(e) => {
                              const clientId = e.target.value;
                              if (clientId) {
                                const client = clients.find(c => c.id === clientId);
                                if (client) {
                                  setSelectedClient(client);
                                  setContractForm({
                                    ...contractForm,
                                    clientName: client.company_name || client.name || '',
                                    address: client.address || '',
                                    responsiblePerson: client.name || '',
                                    phone: client.phone || '',
                                    email: client.email || ''
                                  });
                                }
                              } else {
                                setSelectedClient(null);
                              }
                            }}
                          >
                            <option value="">Aus Profil laden...</option>
                            {clients.map(c => (
                              <option key={c.id} value={c.id}>{c.company_name || c.name}</option>
                            ))}
                          </select>
                        )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div className="space-y-2 md:col-span-3">
                          <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Vertragsnummer (Automatisch generiert)</label>
                          <input 
                            type="text" 
                            value={contractForm.contractNumber || ''}
                            onChange={e => setContractForm({...contractForm, contractNumber: e.target.value})}
                            className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm font-semibold font-mono tracking-wider focus:ring-2 focus:ring-brand-blue transition-all outline-none"
                            placeholder="z.B. VT-2026-06-1234"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Name / Firma *</label>
                          <input 
                            type="text" 
                            required
                            value={contractForm.clientName}
                            onChange={e => setContractForm({...contractForm, clientName: e.target.value})}
                            className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                            placeholder="Kundenname"
                          />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Vollständige Adresse *</label>
                          <input 
                            type="text" 
                            required
                            value={contractForm.address}
                            onChange={e => setContractForm({...contractForm, address: e.target.value})}
                            className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                            placeholder="Straße, Hausnr., PLZ Ort"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Ansprechpartner</label>
                          <input 
                            type="text" 
                            value={contractForm.responsiblePerson}
                            onChange={e => setContractForm({...contractForm, responsiblePerson: e.target.value})}
                            className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                            placeholder="Name des Verantwortlichen"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Telefon *</label>
                          <input 
                            type="text" 
                            required
                            value={contractForm.phone}
                            onChange={e => setContractForm({...contractForm, phone: e.target.value})}
                            className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">E-Mail</label>
                          <input 
                            type="email" 
                            value={contractForm.email}
                            onChange={e => setContractForm({...contractForm, email: e.target.value})}
                            className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Immobilientyp</label>
                          <select 
                            value={contractForm.propertyType}
                            onChange={e => setContractForm({...contractForm, propertyType: e.target.value})}
                            className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                          >
                            <option value="Wohnhaus">Wohnhaus</option>
                            <option value="Gewerbe">Gewerbe</option>
                            <option value="Mischobjekt">Mischobjekt</option>
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Etagen</label>
                          <input 
                            type="number" 
                            value={contractForm.floors}
                            onChange={e => setContractForm({...contractForm, floors: parseInt(e.target.value)})}
                            className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Wohneinheiten</label>
                          <input 
                            type="number" 
                            value={contractForm.apartments}
                            onChange={e => setContractForm({...contractForm, apartments: parseInt(e.target.value)})}
                            className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Service Details */}
                    <div className="space-y-6">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-brand-blue">
                          <Calendar size={16} strokeWidth={2.5} />
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest">2. Leistungsdetails</h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        <div className="space-y-4">
                          <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Reinigungsfrequenz</label>
                          <div className="grid grid-cols-2 gap-3">
                            {['1x pro Woche', '2x pro Woche', '3x pro Woche', 'Monatlich', 'Individuell'].map(freq => (
                              <button
                                key={freq}
                                type="button"
                                onClick={() => setContractForm({...contractForm, frequency: freq})}
                                className={`px-4 py-4 rounded-xl text-xs font-bold transition-all border ${
                                  contractForm.frequency === freq 
                                    ? 'bg-brand-blue text-white border-brand-blue shadow-lg shadow-blue-500/10' 
                                    : 'bg-white text-slate-600 border-slate-100 hover:border-brand-blue/20'
                                }`}
                              >
                                {freq}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="space-y-4">
                          <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Inbegriffene Bereiche</label>
                          <div className="grid grid-cols-2 gap-3">
                            {Object.entries(contractForm.areas).map(([key, val]) => (
                              <label key={key} className={`flex items-center gap-3 p-4 rounded-xl cursor-pointer border transition-all ${
                                val ? 'bg-blue-50/50 border-brand-blue/30 text-brand-blue' : 'bg-slate-50 border-slate-50 hover:bg-slate-100'
                              }`}>
                                <div className={`w-5 h-5 rounded flex items-center justify-center border transition-colors ${
                                  val ? 'bg-brand-blue border-brand-blue' : 'bg-white border-slate-200'
                                }`}>
                                  {val && <Plus size={12} className="text-white" />}
                                  <input 
                                    type="checkbox" 
                                    className="hidden"
                                    checked={val}
                                    onChange={e => setContractForm({
                                      ...contractForm, 
                                      areas: { ...contractForm.areas, [key]: e.target.checked }
                                    })}
                                  />
                                </div>
                                <span className="text-xs font-bold capitalize">{key}</span>
                              </label>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Checklist */}
                    <div className="space-y-6">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-brand-blue">
                          <ListChecks size={16} strokeWidth={2.5} />
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest">3. Leistungsverzeichnis (Checklist)</h3>
                      </div>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {['Treppenhaus', 'Kellerräume', 'Glasreinigung', 'Zusatzleistungen Innen', 'Außenbereich'].map(category => (
                          <div key={category} className="space-y-4">
                            <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest bg-slate-50 p-3 rounded-xl border border-slate-100">{category}</h4>
                            <div className="space-y-2">
                              {contractForm.checklist.filter(c => c.category === category).map((item, idx) => (
                                <div key={idx} className={`flex flex-col gap-3 p-4 border rounded-2xl transition-all ${
                                  item.selected ? 'bg-brand-blue/5 border-brand-blue/20' : 'bg-white border-slate-100 hover:border-brand-blue/20'
                                }`}>
                                  <div className="flex items-start gap-3">
                                    <input 
                                      type="checkbox" 
                                      checked={item.selected}
                                      onChange={e => {
                                        const newChecklist = [...contractForm.checklist];
                                        const itemIdx = newChecklist.findIndex(c => c.item === item.item);
                                        newChecklist[itemIdx].selected = e.target.checked;
                                        setContractForm({...contractForm, checklist: newChecklist});
                                      }}
                                      className="mt-0.5 w-5 h-5 rounded border-slate-300 text-brand-blue focus:ring-brand-blue cursor-pointer"
                                    />
                                    <span className={`text-[11px] font-bold leading-tight flex-1 ${item.selected ? 'text-brand-blue' : 'text-slate-600'}`}>{item.item}</span>
                                  </div>
                                  
                                  {item.selected && (
                                    <div className="flex items-center gap-4 pl-8 animate-in slide-in-from-top-2 duration-300">
                                      <div className="flex-1 flex items-center gap-2">
                                        <Clock size={12} className="text-slate-400" />
                                        <select 
                                          value={item.frequency || '1x wöchentlich'}
                                          onChange={e => {
                                            const newChecklist = [...contractForm.checklist];
                                            const itemIdx = newChecklist.findIndex(c => c.item === item.item);
                                            newChecklist[itemIdx].frequency = e.target.value;
                                            setContractForm({...contractForm, checklist: newChecklist});
                                          }}
                                          className="bg-white border-slate-100 rounded-lg px-2 py-1 text-[10px] font-bold text-slate-500 focus:ring-1 focus:ring-brand-blue outline-none flex-1"
                                        >
                                          <option value="1x wöchentlich">1x wöchentlich</option>
                                          <option value="2x wöchentlich">2x wöchentlich</option>
                                          <option value="3x wöchentlich">3x wöchentlich</option>
                                          <option value="5x wöchentlich">5x wöchentlich</option>
                                          <option value="1x monatlich">1x monatlich</option>
                                          <option value="2x monatlich">2x monatlich</option>
                                          <option value="4x jährlich">4x jährlich</option>
                                          <option value="2x jährlich">2x jährlich</option>
                                          <option value="1x jährlich">1x jährlich</option>
                                          <option value="Nach Bedarf">Nach Bedarf</option>
                                        </select>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Custom Items */}
                      <div className="mt-8 p-8 bg-brand-dark rounded-[2.5rem] border border-slate-800 text-left">
                        <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mb-6 block ml-1 text-center lg:text-left">Serviços Adicionais Personalizados</label>
                        <div className="flex flex-col lg:flex-row gap-4 mb-6">
                          <input 
                            type="text" 
                            value={customItemInput}
                            onChange={e => setCustomItemInput(e.target.value)}
                            className="flex-1 bg-white/5 border-white/10 text-white rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                            placeholder="Descreva o serviço adicional..."
                          />
                          <button 
                            type="button"
                            onClick={() => {
                              if (customItemInput.trim()) {
                                setContractForm({
                                  ...contractForm,
                                  customItems: [...contractForm.customItems, customItemInput.trim()]
                                });
                                setCustomItemInput('');
                              }
                            }}
                            className="bg-brand-blue text-white px-8 py-4 rounded-2xl font-bold hover:bg-blue-600 transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20"
                          >
                            <Plus size={20} strokeWidth={2.5} /> Adicionar
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {contractForm.customItems.map((item, idx) => (
                            <div key={idx} className="bg-white/10 border border-white/10 text-slate-300 px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-3 backdrop-blur-sm animate-in fade-in zoom-in duration-300">
                              {item}
                              <button 
                                type="button"
                                onClick={() => {
                                  setContractForm({
                                    ...contractForm,
                                    customItems: contractForm.customItems.filter((_, i) => i !== idx)
                                  });
                                }}
                                className="text-red-400 hover:text-red-300 transition-colors p-1 hover:bg-white/5 rounded-lg"
                              >
                                <X size={16} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Pricing & VAT */}
                    <div className="space-y-6">
                      <div className="flex items-center gap-3 mb-6">
                        <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-brand-blue">
                          <FileText size={16} strokeWidth={2.5} />
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest">4. Vergütung & MwSt.</h3>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="space-y-2">
                          <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Monatspreis Netto (€)</label>
                          <input 
                            type="number" 
                            step="0.01"
                            value={contractForm.monthlyPrice}
                            onChange={e => setContractForm({...contractForm, monthlyPrice: parseFloat(e.target.value)})}
                            className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue font-bold text-brand-blue transition-all"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Rabatt (%)</label>
                          <input 
                            type="number" 
                            value={contractForm.discount}
                            onChange={e => setContractForm({...contractForm, discount: parseFloat(e.target.value)})}
                            className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Zusatzgebühr (€)</label>
                          <input 
                            type="number" 
                            value={contractForm.extraFee}
                            onChange={e => setContractForm({...contractForm, extraFee: parseFloat(e.target.value)})}
                            className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Stundensatz Zusatz (€)</label>
                          <input 
                            type="number" 
                            value={contractForm.hourlyRate}
                            onChange={e => setContractForm({...contractForm, hourlyRate: parseFloat(e.target.value)})}
                            className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">MwSt. berechnen (19%)</label>
                          <div className="flex items-center gap-4 h-[48px]">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input 
                                type="radio" 
                                checked={contractForm.hasVAT}
                                onChange={() => setContractForm({...contractForm, hasVAT: true})}
                                className="w-4 h-4 text-brand-blue focus:ring-brand-blue"
                              />
                              <span className="text-sm font-medium">Ja</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input 
                                type="radio" 
                                checked={!contractForm.hasVAT}
                                onChange={() => setContractForm({...contractForm, hasVAT: false})}
                                className="w-4 h-4 text-brand-blue focus:ring-brand-blue"
                              />
                              <span className="text-sm font-medium">Nein</span>
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Payment & Bank Details */}
                    <div className="space-y-6">
                      <h3 className="text-sm font-bold text-brand-blue uppercase tracking-widest border-b border-slate-50 pb-2 flex items-center gap-2">
                        <Building2 size={16} /> 5. Zahlungs- & Bankdetails
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Zahlungsmethode</label>
                          <select 
                            value={contractForm.paymentMethod}
                            onChange={e => setContractForm({...contractForm, paymentMethod: e.target.value})}
                            className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                          >
                            <option value="Überweisung">Überweisung</option>
                            <option value="SEPA-Lastschrift">SEPA-Lastschrift</option>
                            <option value="Barzahlung">Barzahlung</option>
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Zahlungstag (1-31)</label>
                          <input 
                            type="number" 
                            min="1" max="31"
                            value={contractForm.paymentDate}
                            onChange={e => setContractForm({...contractForm, paymentDate: parseInt(e.target.value)})}
                            className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Zahlungstyp (Bankdetails)</label>
                          <select 
                            value={contractForm.paymentType}
                            onChange={e => {
                              const pType = e.target.value;
                              let bName = 'DKB BANK';
                              let oName = 'Criattus Solutions Cleaner GbR';
                              let i = 'DE03 1203 0000 1082 6412 32';
                              let b = 'BYLADEM1001';

                              if (pType === 'klarna') {
                                bName = "Klarna Bank";
                                oName = "Nicholas Vianello";
                                i = "DE45 1001 0300 2318 5821 58";
                                b = "KLRNDEBE";
                              } else if (pType === 'wise') {
                                bName = "Wise";
                                oName = "Thayara Soares Ferreira";
                                i = "BE47 9674 4135 1780";
                                b = "TRWIBEB1XXX";
                              }

                              setContractForm({
                                ...contractForm, 
                                paymentType: pType,
                                bankName: bName,
                                ownerName: oName,
                                iban: i,
                                bic: b
                              });
                            }}
                            className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                          >
                            <option value="standard">Standard (DKB)</option>
                            <option value="klarna">Klarna</option>
                            <option value="wise">Wise</option>
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Bankname</label>
                          <input 
                            type="text" 
                            value={contractForm.bankName}
                            onChange={e => setContractForm({...contractForm, bankName: e.target.value})}
                            className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Kontoinhaber</label>
                          <input 
                            type="text" 
                            value={contractForm.ownerName}
                            onChange={e => setContractForm({...contractForm, ownerName: e.target.value})}
                            className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                          />
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">IBAN</label>
                          <input 
                            type="text" 
                            value={contractForm.iban}
                            onChange={e => setContractForm({...contractForm, iban: e.target.value})}
                            className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">BIC</label>
                          <input 
                            type="text" 
                            value={contractForm.bic}
                            onChange={e => setContractForm({...contractForm, bic: e.target.value})}
                            className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Contractual Settings */}
                    <div className="space-y-6">
                      <h3 className="text-sm font-bold text-brand-blue uppercase tracking-widest border-b border-slate-50 pb-2 flex items-center gap-2">
                        <Lock size={16} /> 6. Vertragskonditionen
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Vertragsdauer</label>
                          <select 
                            value={contractForm.duration}
                            onChange={e => setContractForm({...contractForm, duration: e.target.value})}
                            className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                          >
                            <option value="6 Monate">6 Monate</option>
                            <option value="12 Monate">12 Monate</option>
                            <option value="24 Monate">24 Monate</option>
                            <option value="Unbefristet">Unbefristet</option>
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Kündigungsfrist</label>
                          <select 
                            value={contractForm.noticePeriod}
                            onChange={e => setContractForm({...contractForm, noticePeriod: e.target.value})}
                            className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                          >
                            <option value="2 Wochen">2 Wochen</option>
                            <option value="1 Monat">1 Monat</option>
                            <option value="3 Monate">3 Monate</option>
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Vertragsbeginn</label>
                          <input 
                            type="date" 
                            value={contractForm.startDate}
                            onChange={e => setContractForm({...contractForm, startDate: e.target.value})}
                            className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Haftpflichtversicherung</label>
                          <div className="flex items-center gap-4 h-[48px]">
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input 
                                type="radio" 
                                checked={contractForm.insurance}
                                onChange={() => setContractForm({...contractForm, insurance: true})}
                                className="w-4 h-4 text-brand-blue focus:ring-brand-blue"
                              />
                              <span className="text-sm font-medium">Ja</span>
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer">
                              <input 
                                type="radio" 
                                checked={!contractForm.insurance}
                                onChange={() => setContractForm({...contractForm, insurance: false})}
                                className="w-4 h-4 text-brand-blue focus:ring-brand-blue"
                              />
                              <span className="text-sm font-medium">Nein</span>
                            </label>
                          </div>
                        </div>
                        <div className="space-y-2 md:col-span-2">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Service-Zeiten</label>
                          <input 
                            type="text" 
                            value={contractForm.serviceHours}
                            onChange={e => setContractForm({...contractForm, serviceHours: e.target.value})}
                            className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                            placeholder="z.B. Mo-Fr 08:00 - 12:00 Uhr"
                          />
                        </div>
                        <div className="space-y-2 md:col-span-4">
                          <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Zusätzliche Bemerkungen / Notizen</label>
                          <textarea 
                            value={contractForm.notes}
                            onChange={e => setContractForm({...contractForm, notes: e.target.value})}
                            className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue h-24 resize-none"
                            placeholder="Hier können Sie zusätzliche Vereinbarungen oder Anmerkungen festhalten..."
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 pt-8 border-t border-slate-100">
                      <button 
                        type="submit"
                        disabled={isSavingContract}
                        className="flex-1 bg-brand-blue text-white py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-50"
                      >
                        {isSavingContract ? (
                          <Clock className="animate-spin" size={20} />
                        ) : (
                          <Save size={20} />
                        )}
                        Vertrag speichern
                      </button>
                      <button 
                        type="button"
                        onClick={() => handleGenerateContractPDF(contractForm)}
                        className="flex-1 bg-white border-2 border-brand-blue text-brand-blue py-4 rounded-2xl font-bold hover:bg-brand-blue hover:text-white transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                      >
                        <FileText size={20} />
                        Vertragsvorschau (PDF)
                      </button>
                    </div>
                  </form>
                </div>

                {/* Contract History */}
                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                  <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                    <h2 className="font-display text-2xl font-bold">Vertragshistorie</h2>
                    <div className="relative">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input 
                        type="text" 
                        placeholder="Verträge suchen..."
                        className="bg-slate-50 border-none rounded-xl pl-12 pr-6 py-3 text-sm focus:ring-2 focus:ring-brand-blue w-64"
                      />
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                  <div className="table-responsive">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50">
                          <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Kunde</th>
                          <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Paket</th>
                          <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Beginn</th>
                          <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Preis</th>
                          <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Status</th>
                          <th className="px-8 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right">Aktionen</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {contracts.filter(c => {
                          const type = c.payment_type || 'standard';
                          if (activeTab === 'contracts_klarna') return type === 'klarna';
                          if (activeTab === 'contracts_wise') return type === 'wise';
                          return type === 'standard';
                        }).map(contract => (
                          <tr key={contract.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-8 py-6">
                              <p className="font-bold text-slate-900">{contract.client_name}</p>
                              <p className="text-xs text-slate-500">{contract.client_email}</p>
                            </td>
                            <td className="px-8 py-6">
                              <span className="px-3 py-1 bg-brand-light text-brand-blue rounded-full text-[10px] font-bold uppercase tracking-wider">
                                Paket {contract.package_id}
                              </span>
                            </td>
                            <td className="px-8 py-6 text-sm text-slate-600">
                              {contract.start_date}
                            </td>
                            <td className="px-8 py-6 font-bold text-slate-900">
                              {contract.monthly_price.toFixed(2)} €
                            </td>
                            <td className="px-8 py-6">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                contract.status === 'active' ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-500'
                              }`}>
                                {contract.status === 'active' ? 'Aktiv' : 'Entwurf'}
                              </span>
                            </td>
                            <td className="px-8 py-6 text-right">
                              <div className="flex justify-end gap-2">
                                <button 
                                  onClick={() => handleGenerateContractPDF(contract)}
                                  className="p-2 text-slate-400 hover:text-brand-blue hover:bg-white rounded-lg transition-all shadow-sm border border-transparent hover:border-slate-100"
                                  title="PDF herunterladen"
                                >
                                  <Download size={18} />
                                </button>
                                <button 
                                  onClick={() => {
                                    const client = clients.find(cl => cl.id === contract.client_id);
                                    if (client) setSelectedClient(client);
                                    setContractForm({
                                      ...contract,
                                      areas: contract.included_areas || contract.includedAreas,
                                      paymentDate: contract.payment_day || contract.paymentDay,
                                      duration: contract.duration_months ? `${contract.duration_months} Monate` : `${contract.durationMonths} Monate`,
                                      insurance: contract.has_insurance === 1 || contract.has_insurance === true || contract.hasInsurance === 1 || contract.hasInsurance === true,
                                      hourlyRate: contract.hourly_rate || contract.hourlyRate || 35
                                    });
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                  }}
                                  className="p-2 text-slate-400 hover:text-brand-blue hover:bg-white rounded-lg transition-all shadow-sm border border-transparent hover:border-slate-100"
                                  title="Bearbeiten"
                                >
                                  <Edit size={18} />
                                </button>
                                <button 
                                  onClick={() => handleDeleteContract(contract.id)}
                                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-white rounded-lg transition-all shadow-sm border border-transparent hover:border-slate-100"
                                  title="Löschen"
                                >
                                  <Trash2 size={18} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                        {contracts.length === 0 && (
                          <tr>
                            <td colSpan={6} className="px-8 py-12 text-center text-slate-400 italic">
                              Noch keine Verträge erstellt.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

            {activeTab === 'contact' && (
              <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                  <h2 className="font-display text-xl font-bold">Kontaktanfragen</h2>
                  <button 
                    onClick={fetchContactMessages}
                    className="p-2 text-brand-blue hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <Clock size={18} />
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-50 text-[10px] font-bold text-brand-gray uppercase tracking-widest">
                        <th className="px-8 py-4">Datum</th>
                        <th className="px-8 py-4">Name / E-Mail</th>
                        <th className="px-8 py-4">Betreff / Nachricht</th>
                        <th className="px-8 py-4">Status</th>
                        <th className="px-8 py-4 text-right">Aktion</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {contactMessages.map(msg => (
                        <tr key={msg.id} className="text-sm">
                          <td className="px-8 py-4 whitespace-nowrap">
                            <div className="font-bold">{new Date(msg.created_at).toLocaleDateString()}</div>
                            <div className="text-xs text-slate-400">{new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                          </td>
                          <td className="px-8 py-4">
                            <div className="font-bold">{msg.name}</div>
                            <div className="text-xs text-slate-400">{msg.email}</div>
                          </td>
                          <td className="px-8 py-4 max-w-xs">
                            <div className="font-bold truncate">{msg.subject || 'Kein Betreff'}</div>
                            <div className="text-xs text-slate-500 line-clamp-2">{msg.message}</div>
                          </td>
                          <td className="px-8 py-4">
                            <select 
                              value={msg.status}
                              onChange={(e) => handleUpdateMessageStatus(msg.id, e.target.value)}
                              className={`text-[10px] font-bold uppercase rounded px-2 py-1 border-none focus:ring-0 ${
                                msg.status === 'new' ? 'bg-blue-50 text-blue-600' :
                                msg.status === 'read' ? 'bg-slate-50 text-slate-600' :
                                'bg-green-50 text-green-600'
                              }`}
                            >
                              <option value="new">Neu</option>
                              <option value="read">Gelesen</option>
                              <option value="replied">Beantwortet</option>
                            </select>
                          </td>
                          <td className="px-8 py-4 text-right">
                            <div className="flex justify-end gap-2">
                              <button 
                                onClick={() => handleDeleteMessage(msg.id)}
                                className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                title="Löschen"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {contactMessages.length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-8 py-12 text-center text-slate-400 italic">
                            Keine Kontaktanfragen gefunden.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'gallery' && (
              <div className="space-y-8">
                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8">
                  <h2 className="font-display text-2xl font-bold mb-8">Neuen Galerie-Eintrag hinzufügen</h2>
                  <form onSubmit={handleGalleryUpload} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Titel</label>
                        <input 
                          required
                          type="text" 
                          value={galleryForm.title}
                          onChange={e => setGalleryForm({...galleryForm, title: e.target.value})}
                          className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                          placeholder="z.B. Treppenhausreinigung Gera-Ost"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Kategorie</label>
                        <select 
                          value={galleryForm.category}
                          onChange={e => setGalleryForm({...galleryForm, category: e.target.value})}
                          className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                        >
                          <option value="Teppichreinigung">Teppiche & Polster (Teppichreinigung)</option>
                          <option value="Wohnungsreinigung">Wohnungen & Häuser (Wohnungsreinigung)</option>
                          <option value="Fensterreinigung">Fenster & Glas (Fensterreinigung)</option>
                          <option value="Treppenhausreinigung">Treppenhausreinigung</option>
                          <option value="Grünanlagen">Grünanlagen</option>
                          <option value="Spezialreinigung">Spezialreinigung</option>
                          <option value="Büroreinigung">Büroreinigung</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Beschreibung</label>
                      <textarea 
                        required
                        value={galleryForm.description}
                        onChange={e => setGalleryForm({...galleryForm, description: e.target.value})}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue h-24"
                        placeholder="Kurze Beschreibung der Arbeit..."
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Vorher-Bild/Video</label>
                        <div className="relative">
                          <input 
                            type="file" 
                            accept="image/*,video/*"
                            onChange={e => setBeforeImage(e.target.files?.[0] || null)}
                            className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Nachher-Bild/Video</label>
                        <div className="relative">
                          <input 
                            type="file" 
                            accept="image/*,video/*"
                            onChange={e => setAfterImage(e.target.files?.[0] || null)}
                            className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                          />
                        </div>
                      </div>
                    </div>

                    <button 
                      type="submit"
                      disabled={isUploading}
                      className="bg-brand-blue text-white px-8 py-4 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 disabled:opacity-50"
                    >
                      {isUploading ? 'Wird hochgeladen...' : 'Eintrag speichern'}
                    </button>
                  </form>
                </div>

                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                  <div className="p-8 border-b border-slate-100">
                    <h2 className="font-display text-xl font-bold">Bestehende Einträge</h2>
                  </div>
                  <div className="p-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {galleryItems.map(item => (
                        <div key={item.id} className="bg-slate-50 rounded-2xl p-4 border border-slate-100 relative group">
                          <button 
                            onClick={() => handleDeleteGalleryItem(item.id)}
                            className="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity z-10"
                          >
                            <Trash2 size={16} />
                          </button>
                          <div className="grid grid-cols-2 gap-2 mb-4">
                            <div className="aspect-video rounded-lg overflow-hidden relative bg-slate-200">
                              {item.before_type === 'video' ? (
                                <video src={item.before_url} className="w-full h-full object-cover" muted />
                              ) : (
                                <img src={item.before_url} alt="Vorher" className="w-full h-full object-cover" />
                              )}
                              <span className="absolute bottom-1 left-1 bg-black/50 text-white text-[8px] px-1 rounded">Vorher</span>
                            </div>
                            <div className="aspect-video rounded-lg overflow-hidden relative bg-slate-200">
                              {item.after_type === 'video' ? (
                                <video src={item.after_url} className="w-full h-full object-cover" muted />
                              ) : (
                                <img src={item.after_url} alt="Nachher" className="w-full h-full object-cover" />
                              )}
                              <span className="absolute bottom-1 left-1 bg-black/50 text-white text-[8px] px-1 rounded">Nachher</span>
                            </div>
                          </div>
                          <h3 className="font-bold text-sm mb-1">{item.title}</h3>
                          <p className="text-xs text-slate-500 line-clamp-2">{item.description}</p>
                        </div>
                      ))}
                      {galleryItems.length === 0 && (
                        <p className="text-slate-400 text-sm col-span-2 text-center py-12">Noch keine Einträge vorhanden.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'areas' && (
              <div className="space-y-8">
                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8">
                  <h2 className="font-display text-2xl font-bold mb-8">Einsatzgebiete verwalten</h2>
                  
                  <form onSubmit={handleAddServiceArea} className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Stadt/Ort</label>
                      <input 
                        type="text"
                        value={serviceAreaForm.city}
                        onChange={(e) => setServiceAreaForm({ ...serviceAreaForm, city: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-blue outline-none transition-all"
                        placeholder="z.B. Gera"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Stadtteile (kommagetrennt)</label>
                      <input 
                        type="text"
                        value={serviceAreaForm.neighborhoods}
                        onChange={(e) => setServiceAreaForm({ ...serviceAreaForm, neighborhoods: e.target.value })}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-brand-blue outline-none transition-all"
                        placeholder="z.B. Zentrum, Lusan, Bieblach"
                        required
                      />
                    </div>
                    <div className="md:col-span-2">
                      <button 
                        type="submit"
                        className="w-full bg-brand-blue text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                      >
                        <Plus size={20} />
                        Einsatzgebiet hinzufügen
                      </button>
                    </div>
                  </form>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {serviceAreas.map((area) => (
                      <div key={area.id} className="p-6 bg-slate-50 rounded-2xl border border-slate-100 relative group">
                        <button 
                          onClick={() => handleDeleteServiceArea(area.id)}
                          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 size={18} />
                        </button>
                        <div className="flex items-center gap-3 mb-4">
                          <MapPin size={20} className="text-brand-blue" />
                          <h3 className="font-bold text-lg">{area.city}</h3>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {area.neighborhoods.map((n: string) => (
                            <span key={n} className="px-2 py-1 bg-white text-slate-600 rounded-lg text-[10px] font-medium border border-slate-100">
                              {n}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                    {serviceAreas.length === 0 && (
                      <p className="text-slate-400 text-sm col-span-full text-center py-12">Noch keine Einsatzgebiete hinterlegt.</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'private_contracts' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                
                {/* Information Header Block */}
                <div className="bg-gradient-to-r from-blue-500/10 via-brand-blue/5 to-transparent rounded-[2rem] p-8 border border-blue-100 flex flex-col md:flex-row gap-6 justify-between items-start md:items-center">
                  <div className="max-w-3xl text-left">
                    <span className="bg-brand-blue/10 text-brand-blue px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest font-mono">Privatkunden-Vertrag</span>
                    <h2 className="font-display text-2xl font-bold text-slate-800 mt-3">Vertrag für Privatkunden</h2>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                      Hier können Sie einen Reinigungsvertrag für private Haushalte, Wohnungen, Häuser, Ferienwohnungen oder Airbnb-/BNB-Objekte erstellen. 
                      Der Vertrag hat <strong>keine Mindestlaufzeit</strong>. Sie können die Reinigung flexibel buchen und den Vertrag jederzeit für die Zukunft kündigen.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setPrivateContractForm({
                        id: null,
                        contractNumber: `VP-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`,
                        clientName: '',
                        clientEmail: '',
                        clientAddress: '',
                        clientPhone: '',
                        clientType: 'Privathaushalt',
                        serviceAddress: '',
                        cleaningType: 'Unterhaltsreinigung',
                        frequency: 'Einmalig',
                        startDate: new Date().toISOString().split('T')[0],
                        serviceHours: '10:00 Uhr',
                        hourlyRate: 35,
                        hasVAT: true,
                        vatRate: '19%',
                        isVatExempt: false,
                        monthlyPrice: 0,
                        notes: '',
                        status: 'active',
                        hasWiderruf: true,
                        termsAccepted: false,
                        selectedBankAccount: 'Klarna',
                        showCustomerEmail: true,
                        paymentTerm: 'same_day',
                        individualPaymentTerm: '',
                        cancellationTerm: '48_hours',
                        individualCancellationTerm: '',
                        billingType: 'monthly_fixed',
                        taxTreatment: 'standard',
                        customTaxFormulation: '',
                        openCollaboration: false,
                        includedParagraphs: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19']
                      });
                    }}
                    className="bg-brand-blue hover:bg-blue-600 text-white font-bold px-6 py-3 rounded-2xl shadow-lg shadow-blue-500/15 text-sm transition-all shrink-0 flex items-center gap-2"
                  >
                    <Plus size={18} /> Formular zurücksetzen
                  </button>
                </div>

                {/* Grid container with Form & History */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-left">
                  
                  {/* Left columns - Form */}
                  <div className="lg:col-span-2 space-y-8">
                    <form onSubmit={handleSavePrivateContract} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8 sm:p-10 space-y-8">
                      <div>
                        <h3 className="font-display text-lg font-bold text-slate-800 border-b border-slate-100 pb-3 mb-6">1. Vertragspartner & Stammdaten</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                          
                          {/* Selected Client Dropdown Section */}
                          <div className="sm:col-span-2 bg-gradient-to-r from-blue-50/70 to-slate-50 border border-slate-100/80 rounded-[1.5rem] p-6 mb-2 space-y-4">
                            <div>
                              <h4 className="font-display text-[13px] font-black text-slate-700 uppercase tracking-wider">Kunde auswählen</h4>
                              <p className="text-xs text-slate-500 mt-1">
                                Sie können einen bereits gespeicherten Kunden auswählen oder die Kundendaten manuell eingeben.
                              </p>
                            </div>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                              <div>
                                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
                                  Bestehenden Kunden auswählen
                                </label>
                                <div className="space-y-2">
                                  <input
                                    type="text"
                                    placeholder="🔍 Suchen nach Name..."
                                    value={clientSearchQuery}
                                    onChange={(e) => setClientSearchQuery(e.target.value)}
                                    className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-700 text-xs focus:ring-2 focus:ring-brand-blue/20 outline-none transition-all placeholder-slate-400"
                                  />
                                  <select
                                    value={selectedPrivateClientId}
                                    onChange={(e) => {
                                      const val = e.target.value;
                                      setSelectedPrivateClientId(val);
                                      if (val === 'new') {
                                        setPrivateContractForm({
                                          ...privateContractForm,
                                          clientName: '',
                                          clientEmail: '',
                                          clientAddress: '',
                                          clientPhone: '',
                                          notes: ''
                                        });
                                      } else {
                                        const client = clients.find(c => c.id === val);
                                        if (client) {
                                          setPrivateContractForm({
                                            ...privateContractForm,
                                            clientName: client.name || '',
                                            clientEmail: client.email || '',
                                            clientAddress: client.address || '',
                                            clientPhone: client.phone || '',
                                            notes: client.notes || client.info || privateContractForm.notes
                                          });
                                        }
                                      }
                                    }}
                                    className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-slate-700 text-xs focus:ring-2 focus:ring-brand-blue/20 outline-none transition-all font-bold cursor-pointer"
                                  >
                                    <option value="new">-- Neuen Kunden manuell eingeben --</option>
                                    {clients
                                      .filter(c => !clientSearchQuery || c.name?.toLowerCase().includes(clientSearchQuery.toLowerCase()))
                                      .map(c => (
                                        <option key={c.id} value={c.id}>
                                          {c.name} {c.client_number ? `(${c.client_number})` : ''}
                                        </option>
                                      ))
                                    }
                                  </select>
                                </div>
                              </div>

                              <div className="flex justify-start sm:justify-end pb-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedPrivateClientId('new');
                                    setClientSearchQuery('');
                                    setPrivateContractForm({
                                      ...privateContractForm,
                                      clientName: '',
                                      clientEmail: '',
                                      clientAddress: '',
                                      clientPhone: '',
                                      notes: ''
                                    });
                                  }}
                                  className="text-xs text-brand-blue hover:text-blue-700 font-extrabold transition-all underline flex items-center gap-1.5"
                                >
                                  <Plus size={14} /> Neuen Kunden manuell eingeben
                                </button>
                              </div>
                            </div>
                          </div>
                          <div>
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Vertragsnummer (Automatisch generiert)</label>
                            <input 
                              type="text" 
                              value={privateContractForm.contractNumber || ''}
                              onChange={e => setPrivateContractForm({...privateContractForm, contractNumber: e.target.value})}
                              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-705 text-sm font-bold font-mono tracking-wider focus:bg-white focus:ring-2 focus:ring-brand-blue/20 transition-all outline-none"
                              placeholder="z.B. VP-2026-06-1234"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Kundenname (Vor- und Nachname) *</label>
                            <input 
                              type="text" 
                              required
                              value={privateContractForm.clientName}
                              onChange={e => setPrivateContractForm({...privateContractForm, clientName: e.target.value})}
                              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm focus:bg-white focus:ring-2 focus:ring-brand-blue/20 transition-all outline-none"
                              placeholder="z.B. Thayara Soares"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Kategorie</label>
                            <select 
                              value={privateContractForm.clientType}
                              onChange={e => {
                                const cType = e.target.value;
                                let pTerm = privateContractForm.paymentTerm;
                                let cTerm = privateContractForm.cancellationTerm;
                                if (cType === "Privatkunde" || cType === "Privathaushalt" || cType === "Ferienwohnung" || cType === "Airbnb / BNB" || cType === "Umzugsreinigung" || cType === "Einmalige Reinigung") {
                                  pTerm = "same_day";
                                  cTerm = "48_hours";
                                } else if (cType === "Gewerblicher Kunde" || cType === "Monatsvertrag" || cType === "Größeres Objekt") {
                                  pTerm = "monthly";
                                  cTerm = "14_days";
                                }
                                setPrivateContractForm({
                                  ...privateContractForm,
                                  clientType: cType,
                                  paymentTerm: pTerm,
                                  cancellationTerm: cTerm
                                });
                              }}
                              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm focus:bg-white focus:ring-2 focus:ring-brand-blue/20 transition-all outline-none"
                            >
                              <option value="Privatkunde">Privatkunde</option>
                              <option value="Privathaushalt">Privathaushalt</option>
                              <option value="Ferienwohnung">Ferienwohnung</option>
                              <option value="Airbnb / BNB">Airbnb / BNB</option>
                              <option value="Gewerblicher Kunde">Gewerblicher Kunde</option>
                              <option value="Monatsvertrag">Monatsvertrag</option>
                              <option value="Größeres Objekt">Größeres Objekt</option>
                              <option value="Umzugsreinigung">Umzugsreinigung</option>
                              <option value="Einmalige Reinigung">Einmalige Reinigung</option>
                              <option value="Regelmäßige Reinigung ohne Mindestlaufzeit">Regelmäßige Reinigung (ohne Mindestlaufzeit)</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">E-Mail</label>
                            <input 
                              type="email" 
                              value={privateContractForm.clientEmail}
                              onChange={e => setPrivateContractForm({...privateContractForm, clientEmail: e.target.value})}
                              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm focus:bg-white focus:ring-2 focus:ring-brand-blue/20 transition-all outline-none"
                              placeholder="kontaktcleaner@criattussolution.com"
                            />
                            <div className="mt-2 flex items-center gap-2">
                              <input 
                                type="checkbox"
                                id="show_customer_email_chk"
                                checked={privateContractForm.showCustomerEmail !== false}
                                onChange={e => setPrivateContractForm({...privateContractForm, showCustomerEmail: e.target.checked})}
                                className="w-4 h-4 accent-brand-blue cursor-pointer rounded"
                              />
                              <label htmlFor="show_customer_email_chk" className="text-xs text-slate-600 font-bold select-none cursor-pointer">
                                E-Mail im Vertrag anzeigen?
                              </label>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Telefonnummer / Handy</label>
                            <input 
                              type="text" 
                              value={privateContractForm.clientPhone}
                              onChange={e => setPrivateContractForm({...privateContractForm, clientPhone: e.target.value})}
                              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm focus:bg-white focus:ring-2 focus:ring-brand-blue/20 transition-all outline-none"
                              placeholder="0176 661366249"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Kundenadresse (Rechnungsanschrift)</label>
                            <input 
                              type="text" 
                              value={privateContractForm.clientAddress}
                              onChange={e => setPrivateContractForm({...privateContractForm, clientAddress: e.target.value})}
                              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm focus:bg-white focus:ring-2 focus:ring-brand-blue/20 transition-all outline-none"
                              placeholder="Schellingstraße 12, 07548 Gera"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="font-display text-lg font-bold text-slate-800 border-b border-slate-100 pb-3 mb-6">2. Leistung & Ausführungsdetails</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Serviceadresse (wenn abweichend von Kundenadresse)</label>
                            <input 
                              type="text" 
                              value={privateContractForm.serviceAddress}
                              onChange={e => setPrivateContractForm({...privateContractForm, serviceAddress: e.target.value})}
                              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm focus:bg-white focus:ring-2 focus:ring-brand-blue/20 transition-all outline-none"
                              placeholder="z.B. Bachstraße 15, 07545 Gera"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Reinigungsart</label>
                            <select 
                              value={privateContractForm.cleaningType}
                              onChange={e => setPrivateContractForm({...privateContractForm, cleaningType: e.target.value})}
                              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm focus:bg-white focus:ring-2 focus:ring-brand-blue/20 transition-all outline-none"
                            >
                              <option value="Unterhaltsreinigung">Unterhaltsreinigung</option>
                              <option value="Grundreinigung">Grundreinigung</option>
                              <option value="Endreinigung nach Umzug">Endreinigung nach Umzug</option>
                              <option value="Badreinigung">Badreinigung</option>
                              <option value="Küchenreinigung">Küchenreinigung</option>
                              <option value="Bodenreinigung">Bodenreinigung</option>
                              <option value="Fensterreinigung">Fensterreinigung</option>
                              <option value="Airbnb/BNB Reinigung">Airbnb/BNB Reinigung</option>
                              <option value="Sonstiges">Sonstiges</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Intervall / Frequenz</label>
                            <select 
                              value={privateContractForm.frequency}
                              onChange={e => setPrivateContractForm({...privateContractForm, frequency: e.target.value})}
                              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm focus:bg-white focus:ring-2 focus:ring-brand-blue/20 transition-all outline-none"
                            >
                              <option value="Einmalig">Einmalig</option>
                              <option value="Wöchentlich">Wöchentlich</option>
                              <option value="Alle zwei Wochen">Alle zwei Wochen</option>
                              <option value="Monatlich">Monatlich</option>
                              <option value="Nach Bedarf">Nach Bedarf</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Leistungsbeginn (Datum)</label>
                            <input 
                              type="date" 
                              value={privateContractForm.startDate}
                              onChange={e => setPrivateContractForm({...privateContractForm, startDate: e.target.value})}
                              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm focus:bg-white focus:ring-2 focus:ring-brand-blue/20 transition-all outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Geplante Uhrzeit / Termine</label>
                            <input 
                              type="text" 
                              value={privateContractForm.serviceHours}
                              onChange={e => setPrivateContractForm({...privateContractForm, serviceHours: e.target.value})}
                              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm focus:bg-white focus:ring-2 focus:ring-brand-blue/20 transition-all outline-none"
                              placeholder="z.B. Mo. um 10:00 Uhr oder flexibel"
                            />
                          </div>
                        </div>
                      </div>

                      <div>
                        <h3 className="font-display text-lg font-bold text-slate-800 border-b border-slate-100 pb-3 mb-6">3. Vergütung & steuerliche Angabe</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                          
                          <div className="sm:col-span-3">
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Abrechnungsart (Tipo de cobrança)</label>
                            <select 
                              value={privateContractForm.billingType || 'monthly_fixed'}
                              onChange={e => setPrivateContractForm({
                                ...privateContractForm, 
                                billingType: e.target.value
                              })}
                              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm focus:bg-white focus:ring-2 focus:ring-brand-blue/20 transition-all outline-none font-semibold text-slate-700"
                            >
                              <option value="monthly_fixed">Valor fixo mensal (Fester monatlicher Gesamtbetrag)</option>
                              <option value="hourly_demand">Valor por hora conforme demanda (Stundensatz nach Bedarf)</option>
                              <option value="cleaning_demand">Valor por limpeza conforme demanda (Preis pro Reinigung nach Bedarf)</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">
                              {privateContractForm.billingType === 'cleaning_demand' ? 'Preis pro Reinigung (€) *' : 'Stundenlohn (€ brutto/netto) *'}
                            </label>
                            <input 
                              type="number" 
                              value={privateContractForm.hourlyRate}
                              onChange={e => setPrivateContractForm({...privateContractForm, hourlyRate: Number(e.target.value)})}
                              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm focus:bg-white focus:ring-2 focus:ring-brand-blue/20 transition-all outline-none"
                              placeholder="35"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">
                              Geschätzter Gesamtpreis (€) {privateContractForm.billingType !== 'monthly_fixed' ? '(Optional)' : ''}
                            </label>
                            <input 
                              type="number" 
                              value={privateContractForm.monthlyPrice}
                              onChange={e => setPrivateContractForm({...privateContractForm, monthlyPrice: Number(e.target.value)})}
                              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm focus:bg-white focus:ring-2 focus:ring-brand-blue/20 transition-all outline-none"
                              placeholder="140"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Umsatzsteuersatz</label>
                            <input 
                              type="text" 
                              value={privateContractForm.vatRate}
                              onChange={e => setPrivateContractForm({...privateContractForm, vatRate: e.target.value})}
                              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm focus:bg-white focus:ring-2 focus:ring-brand-blue/20 transition-all outline-none"
                              placeholder="19%"
                            />
                          </div>

                          <div className="sm:col-span-3">
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Steuerliche Behandlung / Umsatzsteuer</label>
                            <select 
                              value={privateContractForm.taxTreatment || 'standard'}
                              onChange={e => {
                                const val = e.target.value;
                                setPrivateContractForm({
                                  ...privateContractForm, 
                                  taxTreatment: val,
                                  isVatExempt: val === 'exempt',
                                  hasVAT: val === 'standard'
                                });
                              }}
                              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm focus:bg-white focus:ring-2 focus:ring-brand-blue/20 transition-all outline-none font-semibold text-slate-700"
                            >
                              <option value="standard">Umsatzsteuer wird ausgewiesen (Umsatzsteuer wird ausgewiesen)</option>
                              <option value="exempt">Umsatzsteuerfreie Leistung (Umsatzsteuerfreie Leistung)</option>
                              <option value="reverse_charge">Reverse-Charge / § 13b UStG, wenn gesetzlich anwendbar</option>
                              <option value="individual">Individuelle steuerliche Formulierung (Individuelle steuerliche Formulierung)</option>
                            </select>
                          </div>

                          {privateContractForm.taxTreatment === 'individual' && (
                            <div className="sm:col-span-3">
                              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Individuelle steuerliche Formulierung</label>
                              <input 
                                type="text"
                                value={privateContractForm.customTaxFormulation || ''}
                                onChange={e => setPrivateContractForm({...privateContractForm, customTaxFormulation: e.target.value})}
                                placeholder="z.B. Der Rechnungsbetrag enthält keine Umsatzsteuer gemäß § 19 UStG."
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm focus:bg-white focus:ring-2 focus:ring-brand-blue/20 transition-all outline-none"
                              />
                            </div>
                          )}

                          <div className="sm:col-span-3 flex items-center gap-3 bg-blue-50/40 p-4 rounded-xl border border-blue-100/60">
                            <input 
                              type="checkbox" 
                              id="private_openCollaboration"
                              checked={privateContractForm.openCollaboration || false}
                              onChange={e => setPrivateContractForm({...privateContractForm, openCollaboration: e.target.checked})}
                              className="w-5 h-5 accent-brand-blue rounded border-slate-300 transition-all cursor-pointer"
                            />
                            <label htmlFor="private_openCollaboration" className="text-sm font-semibold text-slate-600 select-none cursor-pointer">
                              Contrato por demanda / offene Zusammenarbeit (Leistungen nach Bedarf, unkompliziert 1 Woche Kündigungsfrist im Voraus)
                            </label>
                          </div>

                          <div className="sm:col-span-3">
                            <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Bankverbindung / Zahlungskonto auswählen</label>
                            <select 
                              value={privateContractForm.selectedBankAccount || 'Klarna'}
                              onChange={e => setPrivateContractForm({...privateContractForm, selectedBankAccount: e.target.value})}
                              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm focus:bg-white focus:ring-2 focus:ring-brand-blue/20 transition-all outline-none"
                            >
                              <option value="Klarna">Klarna (Nicholas Vianello)</option>
                              <option value="Wise">Wise (Nicholas Vianello)</option>
                              <option value="DKB">DKB (Nicholas Vianello)</option>
                              <option value="WiseAdelma">Wise (Adelma Soares Teixeira)</option>
                            </select>
                          </div>

                          <div className="sm:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-6 bg-slate-50/50 p-6 rounded-2xl border border-slate-100/60">
                            <div>
                              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Zahlungsfrist auswählen</label>
                              <select 
                                value={privateContractForm.paymentTerm || 'same_day'}
                                onChange={e => setPrivateContractForm({...privateContractForm, paymentTerm: e.target.value})}
                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-700 text-sm focus:ring-2 focus:ring-brand-blue/20 transition-all outline-none font-bold"
                              >
                                <option value="same_day">Zahlung am selben Tag (Standard Privat)</option>
                                <option value="monthly">Monatliche Zahlung (Standard Gewerbe/Monatlich)</option>
                                <option value="individual">Individuelle Zahlungsfrist</option>
                              </select>
                              {privateContractForm.paymentTerm === 'individual' && (
                                <input 
                                  type="text"
                                  value={privateContractForm.individualPaymentTerm || ''}
                                  onChange={e => setPrivateContractForm({...privateContractForm, individualPaymentTerm: e.target.value})}
                                  placeholder="z.B. Zahlbar innerhalb von 7 Tagen nach Rechnungserhalt."
                                  className="w-full mt-2 px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-700 text-sm focus:ring-2 focus:ring-brand-blue/20 transition-all outline-none"
                                />
                              )}
                            </div>

                            <div>
                              <label className="block text-xs font-black text-slate-500 uppercase tracking-widest mb-2">Kündigungsfrist auswählen</label>
                              <select 
                                value={privateContractForm.cancellationTerm || '48_hours'}
                                onChange={e => setPrivateContractForm({...privateContractForm, cancellationTerm: e.target.value})}
                                className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-700 text-sm focus:ring-2 focus:ring-brand-blue/20 transition-all outline-none font-bold"
                              >
                                <option value="48_hours">48 Stunden vor dem nächsten Termin (Standard Privat)</option>
                                <option value="1_week_open">1 Woche im Voraus bei offener Zusammenarbeit</option>
                                <option value="14_days">14 Tage Kündigungsfrist (Standard Gewerbe)</option>
                                <option value="individual">Individuelle Kündigungsfrist</option>
                              </select>
                              {privateContractForm.cancellationTerm === 'individual' && (
                                <input 
                                  type="text"
                                  value={privateContractForm.individualCancellationTerm || ''}
                                  onChange={e => setPrivateContractForm({...privateContractForm, individualCancellationTerm: e.target.value})}
                                  placeholder="z.B. Die Kündigungsfrist beträgt 30 Tage zum Monatsende."
                                  className="w-full mt-2 px-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-700 text-sm focus:ring-2 focus:ring-brand-blue/20 transition-all outline-none"
                                />
                              )}
                            </div>
                          </div>

                        </div>
                      </div>

                      {/* Section Selection / Article Selection */}
                      <div className="bg-slate-50/30 p-6 rounded-[2rem] border border-slate-100/80 space-y-4">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-100 pb-3 gap-2">
                          <div>
                            <h3 className="font-display text-base font-bold text-slate-800">3.5 Artikel / Sektionen im PDF auswählen</h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                              Wählen Sie aus, welche vertraglichen Bestimmungen im generierten PDF-Dokument erscheinen sollen.
                            </p>
                          </div>
                          <div className="flex gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => setPrivateContractForm({
                                ...privateContractForm,
                                includedParagraphs: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19']
                              })}
                              className="text-xs font-bold text-brand-blue bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-lg transition-all"
                            >
                              Alle
                            </button>
                            <button
                              type="button"
                              onClick={() => setPrivateContractForm({
                                ...privateContractForm,
                                includedParagraphs: []
                              })}
                              className="text-xs font-bold text-slate-500 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 rounded-lg transition-all"
                            >
                              Keine
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-2">
                          {[
                            { id: '1', title: '§ 1 Vertragsgegenstand' },
                            { id: '2', title: '§ 2 Keine Mindestlaufzeit / Kündigung' },
                            { id: '3', title: '§ 3 Termine und Zugang zum Objekt' },
                            { id: '4', title: '§ 4 Leistungsumfang & Mitwirkungspflichten' },
                            { id: '5', title: '§ 5 Reinigungsmittel & Arbeitsmaterial' },
                            { id: '6', title: '§ 6 Vergütung & Zahlungsbedingungen' },
                            { id: '7', title: '§ 7 Stornierung einzelner Termine' },
                            { id: '8', title: '§ 8 Haftung' },
                            { id: '9', title: '§ 9 Mängel & Nachbesserung' },
                            { id: '10', title: '§ 10 Widerrufsrecht für Verbraucher' },
                            { id: '11', title: '§ 11 Muster-Widerrufsbelehrung' },
                            { id: '12', title: '§ 12 Folgen des Widerrufs' },
                            { id: '13', title: '§ 13 Sofort-Beginn Erklärung' },
                            { id: '14', title: '§ 14 Datenschutz' },
                            { id: '15', title: '§ 15 Fotos und Dokumentation' },
                            { id: '16', title: '§ 16 Haustiere' },
                            { id: '17', title: '§ 17 Ferienwohnungen & Airbnb' },
                            { id: '18', title: '§ 18 Notfälle und Verhinderung' },
                            { id: '19', title: '§ 19 Schlussbestimmungen' },
                          ].map((paragraph) => {
                            const isChecked = (privateContractForm.includedParagraphs || []).includes(paragraph.id);
                            return (
                              <label 
                                key={paragraph.id} 
                                className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                                  isChecked 
                                    ? 'bg-blue-50/40 border-blue-200 text-slate-800' 
                                    : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300'
                                }`}
                              >
                                <input 
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={(e) => {
                                    const current = privateContractForm.includedParagraphs || [];
                                    const next = e.target.checked 
                                      ? [...current, paragraph.id]
                                      : current.filter(id => id !== paragraph.id);
                                    setPrivateContractForm({
                                      ...privateContractForm,
                                      includedParagraphs: next
                                    });
                                  }}
                                  className="w-4 h-4 accent-brand-blue rounded cursor-pointer shrink-0"
                                />
                                <span className="text-xs font-semibold leading-none">{paragraph.title}</span>
                              </label>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-slate-100 pb-3 mb-6 gap-2">
                          <h3 className="font-display text-lg font-bold text-slate-800">4. Besondere Hinweise / Notizen / Beobachtungen</h3>
                          <button
                            type="button"
                            onClick={() => {
                              const clause = "Der Gesamtbetrag bezieht sich auf die tatsächlich angefragten und durchgeführten Reinigungen. Eine feste monatliche Mindestanzahl an Reinigungen wird nicht vereinbart.";
                              const cur = privateContractForm.notes || "";
                              if (!cur.includes(clause)) {
                                setPrivateContractForm({
                                  ...privateContractForm,
                                  notes: cur ? `${cur}\n\n${clause}` : clause
                                });
                              }
                            }}
                            className="bg-blue-50 hover:bg-blue-100 text-brand-blue font-bold text-xs px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 shrink-0"
                          >
                            + Airbnb / BNB Klausel einfügen
                          </button>
                        </div>
                        <textarea 
                          value={privateContractForm.notes}
                          onChange={e => setPrivateContractForm({...privateContractForm, notes: e.target.value})}
                          rows={3}
                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-sm focus:bg-white focus:ring-2 focus:ring-brand-blue/20 transition-all outline-none font-sans"
                          placeholder="z.B. Schlüsselübergabe erfolgt persönlich, Hund im Haus ist friedlich, empfindliche Holzböden nur nebelfeucht wischen..."
                        />
                      </div>

                      <div className="bg-amber-50 rounded-2xl p-6 border border-amber-200 space-y-4">
                        <h4 className="font-display text-sm font-bold text-amber-800 flex items-center gap-2">
                          <AlertCircle size={18} /> Bestätigung & rechtliche Einwilligung
                        </h4>
                        
                        <div className="space-y-3">
                          <div className="flex items-start gap-3">
                            <input 
                              type="checkbox" 
                              id="chk_terms"
                              checked={privateContractForm.termsAccepted}
                              onChange={e => setPrivateContractForm({...privateContractForm, termsAccepted: e.target.checked})}
                              className="w-5 h-5 accent-brand-blue rounded mt-0.5 border-slate-300 cursor-pointer"
                            />
                            <label htmlFor="chk_terms" className="text-xs text-slate-600 leading-relaxed cursor-pointer select-none">
                              Ich habe die Vertragsbedingungen gelesen und verstanden. Dieser Vertrag hat <strong>keine Mindestlaufzeit</strong> und ist jederzeit flexibel für die Zukunft kündbar.
                            </label>
                          </div>

                          <div className="flex items-start gap-3">
                            <input 
                              type="checkbox" 
                              id="chk_widerruf"
                              checked={privateContractForm.hasWiderruf}
                              disabled
                              className="w-5 h-5 accent-brand-blue rounded mt-0.5 border-slate-300"
                            />
                            <label htmlFor="chk_widerruf" className="text-xs text-slate-500 leading-relaxed select-none">
                              Ich habe die gesetzlich integrierte <strong>Widerrufsbelehrung</strong> zur Kenntnis genommen und akzeptiere diese.
                            </label>
                          </div>

                          <div className="flex items-start gap-3">
                            <input 
                              type="checkbox" 
                              id="chk_sofort"
                              defaultChecked={true}
                              className="w-5 h-5 accent-brand-blue rounded mt-0.5 border-slate-300"
                            />
                            <label htmlFor="chk_sofort" className="text-xs text-slate-600 leading-relaxed cursor-pointer select-none">
                              Falls die Reinigung vor Ablauf der gesetzlichen 14-tägigen Widerrufsfrist beginnen soll, verlange ich ausdrücklich den sofortigen Beginn der vereinbarten Dienstleistungen.
                            </label>
                          </div>
                        </div>
                      </div>

                      {/* Submit Actions */}
                      <div className="flex flex-wrap items-center gap-4 border-t border-slate-100 pt-6">
                        <button
                          type="submit"
                          disabled={isSavingPrivateContract}
                          className="bg-brand-dark hover:bg-slate-800 text-white font-bold px-8 py-4 rounded-2xl shadow-md transition-all text-sm flex items-center gap-2 disabled:opacity-50"
                        >
                          <Save size={18} /> {privateContractForm.id ? 'Änderungen speichern' : 'Vertrag im Portal abspeichern'}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleGeneratePrivateContractPDF(privateContractForm, privateContractForm.hasWiderruf)}
                          className="bg-brand-blue hover:bg-blue-600 text-white font-bold px-8 py-4 rounded-2xl shadow-md transition-all text-sm flex items-center gap-2"
                        >
                          <Download size={18} /> PDF generieren & herunterladen
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            handleGeneratePrivateContractPDF(privateContractForm, privateContractForm.hasWiderruf);
                          }}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-6 py-4 rounded-2xl border border-slate-200 transition-all text-sm flex items-center gap-2"
                        >
                          Drucken
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Right side history column */}
                  <div className="space-y-8">
                    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8 space-y-6">
                      <div>
                        <h3 className="font-display text-lg font-bold text-slate-800">Gespeicherte Privatverträge</h3>
                        <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-bold">Verwalten Sie bestehende Privatvereinbarungen</p>
                      </div>

                      <div className="space-y-4 max-h-[640px] overflow-y-auto pr-1">
                        {privateContracts.map((pc: any) => (
                          <div key={pc.id} className="p-5 border border-slate-100 hover:border-slate-200 rounded-2xl bg-slate-50/50 hover:bg-white transition-all space-y-3">
                            <div className="flex justify-between items-start gap-2">
                              <div>
                                <h4 className="font-bold text-slate-800 text-sm leading-tight">{pc.clientName}</h4>
                                <span className="inline-block px-2 py-0.5 bg-blue-50 text-brand-blue text-[10px] font-black uppercase rounded mt-1.5">{pc.clientType}</span>
                              </div>
                              <span className="bg-emerald-500/10 text-emerald-600 px-2 py-1 rounded text-[10px] font-bold uppercase shrink-0">Aktiv</span>
                            </div>

                            <div className="text-[11px] text-slate-500 space-y-1">
                              <p className="truncate">📍 {pc.serviceAddress || pc.clientAddress}</p>
                              <p>🧹 {pc.cleaningType} ({pc.frequency})</p>
                              <p>💶 {pc.hourlyRate} EUR/Std. (~{pc.monthlyPrice} EUR Gesamt)</p>
                            </div>

                            <div className="flex items-center justify-between border-t border-slate-100 pt-3 mt-1 gap-2">
                              <button
                                onClick={() => {
                                  const matchingClient = clients.find(c => c.name === pc.clientName || (pc.clientEmail && c.email === pc.clientEmail));
                                  if (matchingClient) {
                                    setSelectedPrivateClientId(matchingClient.id);
                                  } else {
                                    setSelectedPrivateClientId('new');
                                  }
                                  setClientSearchQuery('');
                                  setPrivateContractForm({
                                    ...pc,
                                    termsAccepted: true
                                  });
                                }}
                                className="text-xs font-bold text-slate-500 hover:text-brand-blue transition-all"
                              >
                                Bearbeiten
                              </button>

                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleGeneratePrivateContractPDF(pc, pc.hasWiderruf)}
                                  className="p-1 px-2.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-slate-50 hover:text-slate-800 text-[10px] font-bold transition-all flex items-center gap-1"
                                >
                                  <Download size={12} /> PDF
                                </button>
                                <button
                                  onClick={() => handleDeletePrivateContract(pc.id)}
                                  className="p-1 bg-red-50 text-red-500 hover:bg-red-100 rounded-lg transition-all"
                                  title="Löschen"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}

                        {privateContracts.length === 0 && (
                          <div className="text-center py-12 text-slate-400">
                            <p className="text-sm">Noch keine Privatkunden-Verträge gespeichert.</p>
                            <p className="text-[10px] uppercase font-bold tracking-wider mt-1">Hier abgelegte Verträge bleiben persistent vorhanden</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                </div>

              </div>
            )}

            {activeTab === 'private_offers_bnb' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <AdminPrivateBnBOffers />
              </div>
            )}

            {activeTab === 'sepa' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex bg-white p-2 rounded-[2rem] border border-slate-100 shadow-sm w-fit">
                  <button 
                    onClick={() => setSepaTab('kuendigung')}
                    className={`px-8 py-3.5 rounded-xl font-bold text-sm transition-all ${
                      sepaTab === 'kuendigung' ? 'bg-brand-blue text-white shadow-lg shadow-blue-200' : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    Kündigung SEPA
                  </button>
                  <button 
                    onClick={() => setSepaTab('ermachtigung')}
                    className={`px-8 py-3.5 rounded-xl font-bold text-sm transition-all ${
                      sepaTab === 'ermachtigung' ? 'bg-brand-blue text-white shadow-lg shadow-blue-200' : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    Autorização SEPA
                  </button>
                </div>

                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-10">
                  <div className="mb-8 p-6 bg-blue-50 rounded-2xl border border-blue-100 flex items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-brand-blue shadow-sm">
                        <Users size={24} />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900">Kunden-Schnellauswahl</h4>
                        <p className="text-xs text-slate-500">Wählen Sie einen bestehenden Kunden aus, um das Formular automatisch auszufüllen.</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <select 
                        onChange={(e) => handleSelectClientForSepa(e.target.value)}
                        className="bg-white border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-brand-blue min-w-[250px] font-bold text-slate-700"
                      >
                        <option value="">Kunde auswählen...</option>
                        {sepaClients.length > 0 && (
                          <optgroup label="SEPA Empfänger (Independentes)">
                            {sepaClients.map(c => (
                              <option key={c.id} value={c.id}>{c.recipientName}</option>
                            ))}
                          </optgroup>
                        )}
                        <optgroup label="Plattform Kunden (Clientes Principais)">
                          {clients.map(c => (
                            <option key={c.id} value={c.id}>{c.name || c.name_db}</option>
                          ))}
                        </optgroup>
                      </select>
                      <button 
                        onClick={() => {
                          setEditingSepaClient(null);
                          setSepaClientForm({
                            recipientName: '',
                            recipientContact: '',
                            recipientStreet: '',
                            recipientZipCity: '',
                            customerNumber: '',
                            contractNumber: '',
                            iban: '',
                            bic: '',
                            bankName: ''
                          });
                          setShowSepaClientModal(true);
                        }}
                        className="px-4 py-2.5 bg-brand-blue text-white rounded-xl text-xs font-bold hover:bg-brand-blue/90 transition-all flex items-center gap-1.5 shadow-sm whitespace-nowrap"
                        title="Gerenciar Clientes SEPA"
                      >
                        <Plus size={14} /> Gerenciar SEPA
                      </button>
                    </div>
                  </div>

                  {sepaTab === 'kuendigung' ? (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                      <div className="space-y-8">
                        <div>
                          <h3 className="text-xs font-bold text-brand-blue uppercase tracking-widest mb-6 flex items-center gap-3">
                            <User size={16} /> Absender (Remetente)
                          </h3>
                          <div className="mb-6 flex items-center gap-2 p-1.5 bg-slate-50 border border-slate-100 rounded-2xl w-fit">
                            <span className="text-xs text-slate-400 font-bold px-3 uppercase tracking-wider">Mitente:</span>
                            <button
                              type="button"
                              onClick={() => {
                                setSepaKuendigungForm(prev => ({
                                  ...prev,
                                  senderName: 'Thayara Soares Ferreira',
                                  senderStreet: 'Schellingstr. 12',
                                  senderZipCity: '07548 Gera',
                                  senderPhone: '01766133846',
                                  senderEmail: 'thayaravianello@criattussolution.com',
                                  iban: 'DE03120300001082641232',
                                  bic: 'BYLADEM1001',
                                  bankName: 'DKB'
                                }));
                              }}
                              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                                sepaKuendigungForm.senderName === 'Thayara Soares Ferreira'
                                  ? 'bg-brand-blue text-white shadow-md shadow-blue-150'
                                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                              }`}
                            >
                              Thayara Soares Ferreira
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSepaKuendigungForm(prev => ({
                                  ...prev,
                                  senderName: 'Nicholas Vianello',
                                  senderStreet: 'Schellingstr. 12',
                                  senderZipCity: '07548 Gera',
                                  senderPhone: '01766133846',
                                  senderEmail: 'nicholasvianello@criattussolution.com',
                                  iban: 'DE03120300001082641232',
                                  bic: 'BYLADEM1001',
                                  bankName: 'DKB'
                                }));
                              }}
                              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                                sepaKuendigungForm.senderName === 'Nicholas Vianello'
                                  ? 'bg-brand-blue text-white shadow-md shadow-blue-150'
                                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                              }`}
                            >
                              Nicholas Vianello
                            </button>
                          </div>
                          <div className="grid grid-cols-1 gap-4">
                            <input 
                              type="text" 
                              placeholder="Vor- und Nachname"
                              value={sepaKuendigungForm.senderName}
                              onChange={e => setSepaKuendigungForm({...sepaKuendigungForm, senderName: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                            />
                            <input 
                              type="text" 
                              placeholder="Straße und Hausnummer"
                              value={sepaKuendigungForm.senderStreet}
                              onChange={e => setSepaKuendigungForm({...sepaKuendigungForm, senderStreet: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                            />
                            <input 
                              type="text" 
                              placeholder="PLZ und Ort"
                              value={sepaKuendigungForm.senderZipCity}
                              onChange={e => setSepaKuendigungForm({...sepaKuendigungForm, senderZipCity: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                            />
                            <div className="grid grid-cols-2 gap-4">
                              <input 
                                type="text" 
                                placeholder="Telefonnummer"
                                value={sepaKuendigungForm.senderPhone}
                                onChange={e => setSepaKuendigungForm({...sepaKuendigungForm, senderPhone: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                              />
                              <input 
                                type="email" 
                                placeholder="E-Mail"
                                value={sepaKuendigungForm.senderEmail}
                                onChange={e => setSepaKuendigungForm({...sepaKuendigungForm, senderEmail: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                              />
                            </div>
                          </div>
                        </div>

                        <div>
                          <h3 className="text-xs font-bold text-brand-blue uppercase tracking-widest mb-6 flex items-center gap-3">
                            <Building size={16} /> Empfänger (Destinatário)
                          </h3>
                          <div className="grid grid-cols-1 gap-4">
                            <input 
                              type="text" 
                              placeholder="Firmenname / Empfängername"
                              value={sepaKuendigungForm.recipientName}
                              onChange={e => setSepaKuendigungForm({...sepaKuendigungForm, recipientName: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                            />
                            <input 
                              type="text" 
                              placeholder="Ansprechpartner (optional)"
                              value={sepaKuendigungForm.recipientContact}
                              onChange={e => setSepaKuendigungForm({...sepaKuendigungForm, recipientContact: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                            />
                            <input 
                              type="text" 
                              placeholder="Straße und Hausnummer"
                              value={sepaKuendigungForm.recipientStreet}
                              onChange={e => setSepaKuendigungForm({...sepaKuendigungForm, recipientStreet: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                            />
                            <input 
                              type="text" 
                              placeholder="PLZ und Ort"
                              value={sepaKuendigungForm.recipientZipCity}
                              onChange={e => setSepaKuendigungForm({...sepaKuendigungForm, recipientZipCity: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                            />
                          </div>
                        </div>

                        <div>
                          <h3 className="text-xs font-bold text-brand-blue uppercase tracking-widest mb-6 flex items-center gap-3">
                            <FilePlus size={16} /> Dokumentdetails
                          </h3>
                          <div className="grid grid-cols-1 gap-4">
                            <div className="grid grid-cols-2 gap-4">
                              <input 
                                type="date" 
                                value={sepaKuendigungForm.date}
                                onChange={e => setSepaKuendigungForm({...sepaKuendigungForm, date: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                              />
                              <input 
                                type="text" 
                                placeholder="Betreff"
                                value={sepaKuendigungForm.subject}
                                onChange={e => setSepaKuendigungForm({...sepaKuendigungForm, subject: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <input 
                                type="text" 
                                placeholder="Kundennummer"
                                value={sepaKuendigungForm.customerNumber}
                                onChange={e => setSepaKuendigungForm({...sepaKuendigungForm, customerNumber: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                              />
                              <input 
                                type="text" 
                                placeholder="Vertragsnummer"
                                value={sepaKuendigungForm.contractNumber}
                                onChange={e => setSepaKuendigungForm({...sepaKuendigungForm, contractNumber: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                              />
                            </div>
                            <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                              <label className="flex items-center gap-3 cursor-pointer group">
                                <div className="relative">
                                  <input 
                                    type="checkbox" 
                                    checked={sepaKuendigungForm.noLogo}
                                    onChange={e => setSepaKuendigungForm({...sepaKuendigungForm, noLogo: e.target.checked})}
                                    className="sr-only peer"
                                  />
                                  <div className="w-10 h-5 bg-slate-200 rounded-full peer peer-checked:bg-brand-blue transition-all after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5"></div>
                                </div>
                                <span className="text-xs font-bold text-slate-600 group-hover:text-brand-blue transition-colors">Ohne Firmenlogo erstellen</span>
                              </label>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-8">
                        <div>
                          <h3 className="text-xs font-bold text-brand-blue uppercase tracking-widest mb-6 flex items-center gap-3">
                            <Receipt size={16} /> Bankverbindung (Optional)
                          </h3>
                          <div className="grid grid-cols-1 gap-4">
                            <input 
                              type="text" 
                              placeholder="IBAN"
                              value={sepaKuendigungForm.iban}
                              onChange={e => setSepaKuendigungForm({...sepaKuendigungForm, iban: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue font-mono"
                            />
                            <div className="grid grid-cols-2 gap-4">
                              <input 
                                type="text" 
                                placeholder="BIC"
                                value={sepaKuendigungForm.bic}
                                onChange={e => setSepaKuendigungForm({...sepaKuendigungForm, bic: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue font-mono"
                              />
                              <input 
                                type="text" 
                                placeholder="Bankname"
                                value={sepaKuendigungForm.bankName}
                                onChange={e => setSepaKuendigungForm({...sepaKuendigungForm, bankName: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                              />
                            </div>
                          </div>
                        </div>

                        <div>
                          <h3 className="text-xs font-bold text-brand-blue uppercase tracking-widest mb-6 flex items-center gap-3">
                            <FileText size={16} /> Inhalt & Text
                          </h3>
                          <div className="space-y-4">
                            <input 
                              type="text" 
                              placeholder="Anrede"
                              value={sepaKuendigungForm.anrede}
                              onChange={e => setSepaKuendigungForm({...sepaKuendigungForm, anrede: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                            />
                            <textarea 
                              rows={6}
                              placeholder="Haupttext"
                              value={sepaKuendigungForm.text}
                              onChange={e => setSepaKuendigungForm({...sepaKuendigungForm, text: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue resize-none"
                            ></textarea>
                            <input 
                              type="text" 
                              placeholder="Grußformel"
                              value={sepaKuendigungForm.greeting}
                              onChange={e => setSepaKuendigungForm({...sepaKuendigungForm, greeting: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                            />
                            <button 
                              onClick={() => setSepaKuendigungForm({
                                ...sepaKuendigungForm,
                                text: `hiermit widerrufe bzw. kündige ich die Ihnen erteilte SEPA-Einzugsermächtigung fristgerecht, ersatzweise zum nächstmöglichen Zeitpunkt.\n\nBitte senden Sie mir eine schriftliche Bestätigung unter Angabe des Beendigungszeitpunktes zu.`
                              })}
                              className="text-[10px] font-bold text-brand-blue hover:underline uppercase tracking-widest"
                            >
                              Textvorlage wiederherstellen
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 pt-6">
                          <button 
                            onClick={() => generateSepaKuendigungPDF()}
                            className="flex-1 bg-brand-blue text-white py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 flex items-center justify-center gap-2"
                          >
                            <Download size={20} /> PDF herunterladen
                          </button>
                          <button 
                            onClick={() => window.print()}
                            className="px-8 bg-white border border-slate-200 text-slate-700 py-4 rounded-2xl font-bold hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                          >
                            <Plus size={20} /> Drucken
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                      <div className="space-y-8">
                        <div>
                          <h3 className="text-xs font-bold text-brand-blue uppercase tracking-widest mb-6 flex items-center gap-3">
                            <Building size={16} /> Gläubiger (Empresa / Credor)
                          </h3>
                          <div className="grid grid-cols-1 gap-4">
                            <input 
                              type="text" 
                              placeholder="Firmenname"
                              value={sepaErmachtigungForm.companyName}
                              onChange={e => setSepaErmachtigungForm({...sepaErmachtigungForm, companyName: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                            />
                            <input 
                              type="text" 
                              placeholder="Straße e Hausnummer"
                              value={sepaErmachtigungForm.companyStreet}
                              onChange={e => setSepaErmachtigungForm({...sepaErmachtigungForm, companyStreet: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                            />
                            <input 
                              type="text" 
                              placeholder="PLZ e Ort"
                              value={sepaErmachtigungForm.companyZipCity}
                              onChange={e => setSepaErmachtigungForm({...sepaErmachtigungForm, companyZipCity: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                            />
                            <div className="grid grid-cols-2 gap-4">
                              <input 
                                type="text" 
                                placeholder="Gläubiger-ID"
                                value={sepaErmachtigungForm.creditorId}
                                onChange={e => setSepaErmachtigungForm({...sepaErmachtigungForm, creditorId: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                              />
                              <input 
                                type="text" 
                                placeholder="Mandatsreferenz"
                                value={sepaErmachtigungForm.mandateRef}
                                onChange={e => setSepaErmachtigungForm({...sepaErmachtigungForm, mandateRef: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                              />
                            </div>
                          </div>
                        </div>

                        <div>
                          <h3 className="text-xs font-bold text-brand-blue uppercase tracking-widest mb-6 flex items-center gap-3">
                            <User size={16} /> Zahlungspflichtiger (Cliente / Pagador)
                          </h3>
                          <div className="mb-6 flex items-center gap-2 p-1.5 bg-slate-50 border border-slate-100 rounded-2xl w-fit">
                            <span className="text-xs text-slate-400 font-bold px-3 uppercase tracking-wider">Pagador:</span>
                            <button
                              type="button"
                              onClick={() => {
                                setSepaErmachtigungForm(prev => ({
                                  ...prev,
                                  payerName: 'Thayara Soares Ferreira',
                                  payerStreet: 'Schellingstr. 12',
                                  payerZipCity: '07548 Gera',
                                  payerAccountHolder: 'Thayara Soares Ferreira',
                                  payerIban: 'DE03120300001082641232',
                                  payerBic: 'BYLADEM1001',
                                  payerBank: 'DKB'
                                }));
                              }}
                              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                                sepaErmachtigungForm.payerName === 'Thayara Soares Ferreira'
                                  ? 'bg-brand-blue text-white shadow-md shadow-blue-150'
                                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                              }`}
                            >
                              Thayara Soares Ferreira
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSepaErmachtigungForm(prev => ({
                                  ...prev,
                                  payerName: 'Nicholas Vianello',
                                  payerStreet: 'Schellingstr. 12',
                                  payerZipCity: '07548 Gera',
                                  payerAccountHolder: 'Nicholas Vianello',
                                  payerIban: 'DE03120300001082641232',
                                  payerBic: 'BYLADEM1001',
                                  payerBank: 'DKB'
                                }));
                              }}
                              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                                sepaErmachtigungForm.payerName === 'Nicholas Vianello'
                                  ? 'bg-brand-blue text-white shadow-md shadow-blue-150'
                                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                              }`}
                            >
                              Nicholas Vianello
                            </button>
                          </div>
                          <div className="grid grid-cols-1 gap-4">
                            <input 
                              type="text" 
                              placeholder="Name / Firmenname"
                              value={sepaErmachtigungForm.payerName}
                              onChange={e => setSepaErmachtigungForm({...sepaErmachtigungForm, payerName: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                            />
                            <input 
                              type="text" 
                              placeholder="Straße e Hausnummer"
                              value={sepaErmachtigungForm.payerStreet}
                              onChange={e => setSepaErmachtigungForm({...sepaErmachtigungForm, payerStreet: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                            />
                            <input 
                              type="text" 
                              placeholder="PLZ e Ort"
                              value={sepaErmachtigungForm.payerZipCity}
                              onChange={e => setSepaErmachtigungForm({...sepaErmachtigungForm, payerZipCity: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                            />
                          </div>
                        </div>

                        <div>
                          <h3 className="text-xs font-bold text-brand-blue uppercase tracking-widest mb-6 flex items-center gap-3">
                            <Receipt size={16} /> Bankverbindung des Pagador
                          </h3>
                          <div className="grid grid-cols-1 gap-4">
                            <input 
                              type="text" 
                              placeholder="Kontoinhaber"
                              value={sepaErmachtigungForm.payerAccountHolder}
                              onChange={e => setSepaErmachtigungForm({...sepaErmachtigungForm, payerAccountHolder: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                            />
                            <input 
                              type="text" 
                              placeholder="IBAN"
                              value={sepaErmachtigungForm.payerIban}
                              onChange={e => setSepaErmachtigungForm({...sepaErmachtigungForm, payerIban: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue font-mono"
                            />
                            <div className="grid grid-cols-2 gap-4">
                              <input 
                                type="text" 
                                placeholder="BIC"
                                value={sepaErmachtigungForm.payerBic}
                                onChange={e => setSepaErmachtigungForm({...sepaErmachtigungForm, payerBic: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue font-mono"
                              />
                              <input 
                                type="text" 
                                placeholder="Bankname"
                                value={sepaErmachtigungForm.payerBank}
                                onChange={e => setSepaErmachtigungForm({...sepaErmachtigungForm, payerBank: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-8">
                        <div>
                          <h3 className="text-xs font-bold text-brand-blue uppercase tracking-widest mb-6 flex items-center gap-3">
                            <FilePlus size={16} /> Mandatsdetails
                          </h3>
                          <div className="grid grid-cols-1 gap-4">
                            <div className="grid grid-cols-2 gap-4">
                              <input 
                                type="date" 
                                value={sepaErmachtigungForm.date}
                                onChange={e => setSepaErmachtigungForm({...sepaErmachtigungForm, date: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                              />
                              <input 
                                type="text" 
                                placeholder="Ort"
                                value={sepaErmachtigungForm.city}
                                onChange={e => setSepaErmachtigungForm({...sepaErmachtigungForm, city: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                              />
                            </div>
                            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                              <label className="flex items-center gap-3 cursor-pointer group">
                                <div className="relative">
                                  <input 
                                    type="checkbox" 
                                    checked={sepaErmachtigungForm.noLogo}
                                    onChange={e => setSepaErmachtigungForm({...sepaErmachtigungForm, noLogo: e.target.checked})}
                                    className="sr-only peer"
                                  />
                                  <div className="w-10 h-5 bg-slate-200 rounded-full peer peer-checked:bg-brand-blue transition-all after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5"></div>
                                </div>
                                <span className="text-xs font-bold text-slate-600 group-hover:text-brand-blue transition-colors">Ohne Firmenlogo erstellen</span>
                              </label>
                            </div>
                            <div className="flex items-center gap-6 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Zahlungsart:</span>
                              <label className="flex items-center gap-2 cursor-pointer group">
                                <input 
                                  type="radio" 
                                  name="paymentType"
                                  checked={sepaErmachtigungForm.paymentType === 'wiederkehrend'}
                                  onChange={() => setSepaErmachtigungForm({...sepaErmachtigungForm, paymentType: 'wiederkehrend'})}
                                  className="text-brand-blue focus:ring-brand-blue"
                                />
                                <span className="text-sm font-bold text-slate-600 group-hover:text-brand-blue transition-colors">Wiederkehrend</span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer group">
                                <input 
                                  type="radio" 
                                  name="paymentType"
                                  checked={sepaErmachtigungForm.paymentType === 'einmalig'}
                                  onChange={() => setSepaErmachtigungForm({...sepaErmachtigungForm, paymentType: 'einmalig'})}
                                  className="text-brand-blue focus:ring-brand-blue"
                                />
                                <span className="text-sm font-bold text-slate-600 group-hover:text-brand-blue transition-colors">Einmalig</span>
                              </label>
                            </div>
                          </div>
                        </div>

                        <div>
                          <h3 className="text-xs font-bold text-brand-blue uppercase tracking-widest mb-6 flex items-center gap-3">
                            <FileText size={16} /> Inhalt & Text
                          </h3>
                          <div className="space-y-4">
                            <input 
                              type="text" 
                              placeholder="Anrede"
                              value={sepaErmachtigungForm.anrede}
                              onChange={e => setSepaErmachtigungForm({...sepaErmachtigungForm, anrede: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                            />
                            <textarea 
                              rows={6}
                              placeholder="Haupttext"
                              value={sepaErmachtigungForm.text}
                              onChange={e => setSepaErmachtigungForm({...sepaErmachtigungForm, text: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue resize-none"
                            ></textarea>
                            <button 
                              onClick={() => setSepaErmachtigungForm({
                                ...sepaErmachtigungForm,
                                text: `hiermit erteile ich die Ermächtigung, Zahlungen mittels SEPA-Lastschrift von meinem Konto einzuziehen. Zugleich weise ich mein Kreditinstitut an, die von ${sepaErmachtigungForm.companyName || COMPANY_INFO.name} auf mein Konto gezogenen Lastschriften einzulösen.\n\nHinweis: Ich kann innerhalb von acht Wochen, beginnend mit dem Belastungsdatum, die Erstattung des belasteten Betrages verlangen. Es gelten dabei die mit meinem Kreditinstitut vereinbarten Bedingungen.`
                              })}
                              className="text-[10px] font-bold text-brand-blue hover:underline uppercase tracking-widest"
                            >
                              Textvorlage wiederherstellen
                            </button>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 pt-6">
                          <button 
                            onClick={() => generateSepaErmachtigungPDF()}
                            className="flex-1 bg-brand-blue text-white py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 flex items-center justify-center gap-2"
                          >
                            <Download size={20} /> PDF herunterladen
                          </button>
                          <button 
                            onClick={() => window.print()}
                            className="px-8 bg-white border border-slate-200 text-slate-700 py-4 rounded-2xl font-bold hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                          >
                            <Plus size={20} /> Drucken
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'declarations' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="lg:col-span-8 flex flex-col gap-6">
                  <div className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-sm overflow-hidden">
                    <div className="flex items-center gap-6 mb-10">
                      <div className="w-16 h-16 bg-blue-50 rounded-[1.5rem] flex items-center justify-center text-brand-blue shadow-inner">
                        <FilePlus size={32} />
                      </div>
                      <div>
                        <h2 className="font-display text-2xl font-bold">Amtliche Bescheinigung erstellen</h2>
                        <p className="text-slate-400 text-base mt-1">Gerar documentos profissionais em padrão alemão (A4 / DIN 5008).</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-4 md:col-span-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Dokumentennummer (wird automatisch generiert)</label>
                        <input 
                          type="text" 
                          placeholder="Ex: AB-2026-06-1234"
                          value={declarationForm.docNumber}
                          onChange={e => setDeclarationForm({...declarationForm, docNumber: e.target.value})}
                          className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-brand-blue font-bold font-mono outline-none"
                        />
                      </div>

                      <div className="space-y-4">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Typ der Deklaration</label>
                        <select 
                          value={declarationForm.type}
                          onChange={e => setDeclarationForm({...declarationForm, type: e.target.value as any})}
                          className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-brand-blue font-bold transition-all"
                        >
                          <option value="employee">Arbeitsbescheinigung (Mitarbeiter)</option>
                          <option value="partnership">Gesellschafter-Bestätigung (Partner)</option>
                          <option value="owner">Inhaber-Bescheinigung (Self/Eigentümer)</option>
                        </select>
                      </div>

                      <div className="space-y-4">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Name der Person</label>
                        <input 
                          type="text" 
                          placeholder="Ex: Thayara Soares Ferreira"
                          value={declarationForm.name}
                          onChange={e => setDeclarationForm({...declarationForm, name: e.target.value})}
                          className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-brand-blue font-semibold"
                        />
                      </div>

                      <div className="space-y-4">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Geburtsdatum</label>
                        <input 
                          type="text" 
                          placeholder="Ex: 01.01.1990"
                          value={declarationForm.birthDate}
                          onChange={e => setDeclarationForm({...declarationForm, birthDate: e.target.value})}
                          className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-brand-blue"
                        />
                      </div>

                      <div className="space-y-4">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Wohnort / Adresse</label>
                        <input 
                          type="text" 
                          placeholder="Ex: Schellingstr. 12, 07548 Gera"
                          value={declarationForm.address}
                          onChange={e => setDeclarationForm({...declarationForm, address: e.target.value})}
                          className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-brand-blue"
                        />
                      </div>

                      <div className="space-y-4">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Beginn der Tätigkeit</label>
                        <input 
                          type="date"
                          value={declarationForm.startDate}
                          onChange={e => setDeclarationForm({...declarationForm, startDate: e.target.value})}
                          className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-brand-blue font-semibold"
                        />
                      </div>

                      <div className="space-y-4">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">{declarationForm.type === 'employee' ? 'Position / Rolle' : 'Aufgabenbereich'}</label>
                        <input 
                          type="text" 
                          placeholder="Ex: Gebäudereiniger / Geschäftsführung"
                          value={declarationForm.role}
                          onChange={e => setDeclarationForm({...declarationForm, role: e.target.value})}
                          className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-brand-blue underline decoration-slate-200"
                        />
                      </div>

                      <div className="space-y-4 md:col-span-2">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Zusätzlicher Text / Anmerkungen (Optional)</label>
                        <textarea 
                          rows={4}
                          value={declarationForm.customText}
                          onChange={e => setDeclarationForm({...declarationForm, customText: e.target.value})}
                          className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-brand-blue resize-none text-sm leading-relaxed"
                          placeholder="Hier können Sie Arbeitszeiten, spezifische Projekte oder Lob einfügen. Deixe em branco para o texto padrão formal."
                        />
                      </div>
                    </div>

                    <div className="mt-12 flex flex-col sm:flex-row gap-4">
                      <button 
                        onClick={handleGenerateDeclarationPDF}
                        className="flex-1 bg-[#0F172A] hover:bg-black text-white py-5 rounded-[1.5rem] font-bold transition-all shadow-xl shadow-slate-200 flex items-center justify-center gap-2 group"
                      >
                        <Download size={22} className="group-hover:-translate-y-1 transition-transform" /> PDF Exportieren (Direkt)
                      </button>
                      <button 
                        onClick={() => setDeclarationForm({
                          type: 'employee',
                          name: '',
                          birthDate: '',
                          address: '',
                          role: '',
                          startDate: new Date().toISOString().split('T')[0],
                          city: 'Gera',
                          date: new Date().toISOString().split('T')[0],
                          customText: '',
                          showCompanyDetails: true,
                          steuernummer: '161/221/05432',
                          docNumber: `AB-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`
                        })}
                        className="px-10 bg-slate-100 hover:bg-slate-200 text-slate-500 py-5 rounded-[1.5rem] font-bold transition-all"
                      >
                        Reset
                      </button>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-4 space-y-6">
                  <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm">
                    <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest mb-6">Deutsche Standards</h3>
                    <div className="space-y-6">
                      <div className="flex gap-4 p-5 bg-green-50 rounded-2xl border border-green-100">
                        <div className="shrink-0 w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center text-white shadow-sm shadow-green-200">
                          <Check size={20} strokeWidth={3} />
                        </div>
                        <div>
                          <p className="font-bold text-green-900 text-sm">Arbeitsrechtlich Konform</p>
                          <p className="text-xs text-green-700/80 mt-1 leading-relaxed">Layout padrão A4 seguindo as normas DIN 5008 para correspondência comercial.</p>
                        </div>
                      </div>
                      <div className="flex gap-4 p-5 bg-blue-50 rounded-2xl border border-blue-100">
                        <div className="shrink-0 w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center text-white shadow-sm shadow-blue-200">
                          <Clock size={20} strokeWidth={3} />
                        </div>
                        <div>
                          <p className="font-bold text-blue-900 text-sm">Arbeitszeiten</p>
                          <p className="text-xs text-blue-700/80 mt-1 leading-relaxed">Dica: Se precisar mencionar horários específicos, use o campo de texto personalizado.</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-brand-blue/[0.03] rounded-[2.5rem] p-8 space-y-6 border border-brand-blue/5">
                    <div className="flex justify-center">
                      <div className="w-20 h-20 bg-white rounded-3xl shadow-sm flex items-center justify-center text-brand-blue border border-slate-50">
                        <Building2 size={40} />
                      </div>
                    </div>
                    <div className="text-center">
                      <h4 className="font-display font-bold text-slate-900 text-lg">Unternehmensdaten</h4>
                      <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest font-bold">Standard Header Info</p>
                    </div>
                    <div className="space-y-4 mt-8">
                      <div className="bg-white/80 p-5 rounded-2xl border border-slate-100 shadow-sm transition-transform hover:-translate-y-0.5">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Empresa</p>
                        <p className="text-sm font-bold text-slate-700">Criattus Solutions Cleaner GbR</p>
                      </div>
                      <div className="bg-white/80 p-5 rounded-2xl border border-slate-100 shadow-sm transition-transform hover:-translate-y-0.5">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">GF Responsável</p>
                        <p className="text-sm font-bold text-slate-700">Thayara Soares Ferreira</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'customer_letters' && (
              <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Form and Sidebar Info */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  {/* Left Column: Form */}
                  <div className="lg:col-span-8 flex flex-col gap-6">
                    <form onSubmit={handleSaveCustomerLetter} className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-sm overflow-hidden">
                      <div className="flex items-center gap-6 mb-10">
                        <div className="w-16 h-16 bg-blue-50 rounded-[1.5rem] flex items-center justify-center text-brand-blue shadow-inner">
                          <Mail size={32} />
                        </div>
                        <div>
                          <h2 className="font-display text-2xl font-bold">Kundenanschreiben erstellen</h2>
                          <p className="text-slate-400 text-base mt-1">Erstellen Sie Briefe an Ihre Kunden im professionellen Standard-Layout (A4 / DIN 5008).</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Meta Fields */}
                        <div className="space-y-4">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Dokumentennummer (automatisch)</label>
                          <input 
                            type="text" 
                            required
                            placeholder="Ex: KS-2026-06-1234"
                            value={customerLetterForm.docNumber}
                            onChange={e => setCustomerLetterForm({...customerLetterForm, docNumber: e.target.value})}
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-brand-blue font-bold font-mono outline-none text-slate-700"
                          />
                        </div>

                        <div className="space-y-4">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Datum</label>
                          <input 
                            type="date"
                            required
                            value={customerLetterForm.date}
                            onChange={e => setCustomerLetterForm({...customerLetterForm, date: e.target.value})}
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-brand-blue font-semibold text-slate-700"
                          />
                        </div>

                        {/* Customer profile loader */}
                        <div className="space-y-4 md:col-span-2">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Existierenden Kunden laden (Optional)</label>
                          <select 
                            onChange={(e) => {
                              const clientId = e.target.value;
                              if (clientId) {
                                const selected = clients.find(c => c.id === clientId);
                                if (selected) {
                                  // Split name into first and last name as best as possible
                                  const nameParts = (selected.name || '').trim().split(/\s+/);
                                  let fName = '';
                                  let lName = '';
                                  if (nameParts.length > 1) {
                                    fName = nameParts[0];
                                    lName = nameParts.slice(1).join(' ');
                                  } else {
                                    lName = nameParts[0] || '';
                                  }
                                  
                                  const zipCityVal = `${selected.zip || ''} ${selected.city || ''}`.trim();

                                  setCustomerLetterForm(prev => ({
                                    ...prev,
                                    firstName: fName,
                                    lastName: lName || selected.company_name || '',
                                    phone: selected.phone || '',
                                    email: selected.email || '',
                                    address: selected.address || '',
                                    zipCity: zipCityVal
                                  }));
                                }
                              } else {
                                setCustomerLetterForm(prev => ({
                                  ...prev,
                                  firstName: '',
                                  lastName: '',
                                  phone: '',
                                  email: '',
                                  address: '',
                                  zipCity: ''
                                }));
                              }
                            }}
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-brand-blue font-bold text-slate-700 outline-none cursor-pointer"
                          >
                            <option value="">-- Manueller Eintrag / Neuer Kunde --</option>
                            {clients.map(c => (
                              <option key={c.id} value={c.id}>
                                {c.company_name ? `${c.company_name} (${c.name})` : c.name} {c.email ? `(${c.email})` : ''}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Customer Info */}
                        <div className="space-y-4">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Vorname (Kunde)</label>
                          <input 
                            type="text" 
                            placeholder="Optional"
                            value={customerLetterForm.firstName}
                            onChange={e => setCustomerLetterForm({...customerLetterForm, firstName: e.target.value})}
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-brand-blue font-semibold text-slate-700"
                          />
                        </div>

                        <div className="space-y-4">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Nachname (Kunde)</label>
                          <input 
                            type="text" 
                            required
                            placeholder="Zwingend erforderlich"
                            value={customerLetterForm.lastName}
                            onChange={e => setCustomerLetterForm({...customerLetterForm, lastName: e.target.value})}
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-brand-blue font-semibold text-slate-700"
                          />
                        </div>

                        <div className="space-y-4">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Telefon</label>
                          <input 
                            type="text" 
                            placeholder="Ex: 0176 / 12345678"
                            value={customerLetterForm.phone}
                            onChange={e => setCustomerLetterForm({...customerLetterForm, phone: e.target.value})}
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-brand-blue text-slate-700"
                          />
                        </div>

                        <div className="space-y-4">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">E-Mail Adresse</label>
                          <input 
                            type="email" 
                            placeholder="Ex: kunde@beispiel.de"
                            value={customerLetterForm.email}
                            onChange={e => setCustomerLetterForm({...customerLetterForm, email: e.target.value})}
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-brand-blue text-slate-700"
                          />
                        </div>

                        <div className="space-y-4">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Straße & Hausnummer</label>
                          <input 
                            type="text" 
                            placeholder="Ex: Bahnhofplatz 4"
                            value={customerLetterForm.address}
                            onChange={e => setCustomerLetterForm({...customerLetterForm, address: e.target.value})}
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-brand-blue text-slate-700"
                          />
                        </div>

                        <div className="space-y-4">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">PLZ & Ort</label>
                          <input 
                            type="text" 
                            placeholder="Ex: 07545 Gera"
                            value={customerLetterForm.zipCity}
                            onChange={e => setCustomerLetterForm({...customerLetterForm, zipCity: e.target.value})}
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-brand-blue text-slate-700"
                          />
                        </div>

                        {/* Subject */}
                        <div className="space-y-4 md:col-span-2">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Betreff des Briefes</label>
                          <input 
                            type="text" 
                            required
                            placeholder="Ex: Ankündigung des nächsten Reinigungstermins"
                            value={customerLetterForm.subject}
                            onChange={e => setCustomerLetterForm({...customerLetterForm, subject: e.target.value})}
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-brand-blue font-bold text-slate-700"
                          />
                        </div>

                        {/* Message Box */}
                        <div className="space-y-4 md:col-span-2">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Nachricht / Mitteilungstext</label>
                          <textarea 
                            rows={8}
                            required
                            value={customerLetterForm.message}
                            onChange={e => setCustomerLetterForm({...customerLetterForm, message: e.target.value})}
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-6 focus:ring-2 focus:ring-brand-blue text-sm leading-relaxed text-slate-700 outline-none resize-none"
                            placeholder="Sehr geehrte Damen und Herren,&#10;&#10;wir schreiben Ihnen heute, um Sie über folgendes zu informieren...&#10;&#10;Mit freundlichen Grüßen,"
                          />
                        </div>

                        {/* Signature Details */}
                        <div className="space-y-4">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Name für Unterschrift</label>
                          <input 
                            type="text" 
                            required
                            value={customerLetterForm.signatureName}
                            onChange={e => setCustomerLetterForm({...customerLetterForm, signatureName: e.target.value})}
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-brand-blue font-semibold text-slate-700"
                          />
                        </div>

                        <div className="space-y-4">
                          <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Titel bzw. Funktion</label>
                          <input 
                            type="text" 
                            required
                            value={customerLetterForm.signatureTitle}
                            onChange={e => setCustomerLetterForm({...customerLetterForm, signatureTitle: e.target.value})}
                            className="w-full bg-slate-50 border border-slate-100 rounded-2xl px-6 py-4 focus:ring-2 focus:ring-brand-blue text-slate-700"
                          />
                        </div>

                        {/* Settings Checkbox */}
                        <div className="md:col-span-2 flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100">
                          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Unternehmensdaten & Logo</span>
                          <label className="flex items-center gap-3 cursor-pointer group">
                            <div className="relative">
                              <input 
                                type="checkbox" 
                                checked={customerLetterForm.showCompanyDetails}
                                onChange={e => setCustomerLetterForm({...customerLetterForm, showCompanyDetails: e.target.checked})}
                                className="sr-only peer"
                              />
                              <div className="w-10 h-5 bg-slate-200 rounded-full peer peer-checked:bg-brand-blue transition-all after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5"></div>
                            </div>
                            <span className="text-xs font-bold text-slate-600 group-hover:text-brand-blue transition-colors">Briefkopf und Fußzeile anzeigen</span>
                          </label>
                        </div>
                      </div>

                      <div className="mt-12 flex flex-col sm:flex-row gap-4">
                        <button 
                          type="submit"
                          className="flex-1 bg-[#0F172A] hover:bg-black text-white py-5 rounded-[1.5rem] font-bold transition-all shadow-xl shadow-slate-200 flex items-center justify-center gap-2 group"
                        >
                          <Download size={22} className="group-hover:-translate-y-1 transition-transform" /> Brief speichern & PDF erstellen
                        </button>
                        <button 
                          type="button"
                          onClick={() => setCustomerLetterForm({
                            id: '',
                            firstName: '',
                            lastName: '',
                            phone: '',
                            email: '',
                            address: '',
                            zipCity: '',
                            docNumber: `KS-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`,
                            date: new Date().toISOString().split('T')[0],
                            subject: '',
                            message: '',
                            showCompanyDetails: true,
                            signatureName: 'Thayara Soares Ferreira',
                            signatureTitle: 'Geschäftsführung'
                          })}
                          className="px-10 bg-slate-100 hover:bg-slate-200 text-slate-500 py-5 rounded-[1.5rem] font-bold transition-all"
                        >
                          Reset
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Right Column: Information Cards */}
                  <div className="lg:col-span-4 space-y-6">
                    <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm">
                      <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest mb-6">Brief-Schnittstelle</h3>
                      <div className="space-y-6">
                        <div className="flex gap-4 p-5 bg-green-50 rounded-2xl border border-green-100">
                          <div className="shrink-0 w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center text-white shadow-sm shadow-green-200">
                            <Check size={20} strokeWidth={3} />
                          </div>
                          <div>
                            <p className="font-bold text-green-900 text-sm">DIN 5008 Konformität</p>
                            <p className="text-xs text-green-700/80 mt-1 leading-relaxed">Dieser Brief wird automatisch passend für deutsche Fensterkuverts (Briefumschlag DIN Lang) aufgebaut.</p>
                          </div>
                        </div>
                        <div className="flex gap-4 p-5 bg-blue-50 rounded-2xl border border-blue-100">
                          <div className="shrink-0 w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center text-white shadow-sm shadow-blue-200">
                            <Plus size={20} strokeWidth={3} />
                          </div>
                          <div>
                            <p className="font-bold text-blue-900 text-sm">Automatisches Archiv</p>
                            <p className="text-xs text-blue-700/80 mt-1 leading-relaxed">Gespeicherte Anschreiben werden im Kundenordner registriert und können jederzeit erneut heruntergeladen werden.</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-brand-blue/[0.03] rounded-[2.5rem] p-8 space-y-6 border border-brand-blue/5">
                      <div className="flex justify-center">
                        <div className="w-20 h-20 bg-white rounded-3xl shadow-sm flex items-center justify-center text-brand-blue border border-slate-50">
                          <Building2 size={40} />
                        </div>
                      </div>
                      <div className="text-center">
                        <h4 className="font-display font-bold text-slate-900 text-lg">Absenderdaten</h4>
                        <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest font-bold">In den PDF-Kopfzeilen</p>
                      </div>
                      <div className="space-y-4 mt-8">
                        <div className="bg-white/80 p-5 rounded-2xl border border-slate-100 shadow-sm transition-transform hover:-translate-y-0.5">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Ausstellende Firma</p>
                          <p className="text-sm font-bold text-slate-700">{settings.company_name || COMPANY_INFO.name}</p>
                        </div>
                        <div className="bg-white/80 p-5 rounded-2xl border border-slate-100 shadow-sm transition-transform hover:-translate-y-0.5">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Standardadresse</p>
                          <p className="text-xs text-slate-500 font-medium leading-relaxed">{settings.company_address || COMPANY_INFO.address}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Archive / List of letters */}
                <div className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-sm overflow-hidden">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
                    <div>
                      <h3 className="text-xl font-bold flex items-center gap-3">
                        <Mail size={22} className="text-brand-blue" />
                        Archivierte Anschreiben
                      </h3>
                      <p className="text-slate-400 text-sm mt-1">Verwalten und drucken Sie zuvor erstellte Kundenbriefe erneut.</p>
                    </div>
                  </div>

                  {customerLetters.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 px-4 text-center border-2 border-dashed border-slate-100 rounded-3xl bg-slate-50/50">
                      <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-4">
                        <Mail size={24} />
                      </div>
                      <p className="font-bold text-slate-600">Keine archivierten Briefe gefunden</p>
                      <p className="text-slate-400 text-sm mt-1 max-w-sm">Erstellen Sie oben Ihren ersten Brief, um das Archiv zu füllen.</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto -mx-10 px-10">
                      <table className="w-full text-left border-collapse font-sans font-medium">
                        <thead>
                          <tr className="border-b border-slate-100">
                            <th className="pb-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-2">Dokument-Nr</th>
                            <th className="pb-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Empfänger</th>
                            <th className="pb-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Betreff</th>
                            <th className="pb-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Datum</th>
                            <th className="pb-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest text-right pr-2">Aktionen</th>
                          </tr>
                        </thead>
                        <tbody>
                          {customerLetters.map((letter: any) => (
                            <tr key={letter.id} className="border-b border-slate-50 last:border-0 group hover:bg-slate-50/50 transition-colors">
                              <td className="py-5 font-mono text-xs font-bold text-brand-blue pl-2">{letter.docNumber}</td>
                              <td className="py-5">
                                <div className="font-bold text-slate-800">{letter.firstName} {letter.lastName}</div>
                                {letter.email && <div className="text-xs text-slate-400">{letter.email}</div>}
                              </td>
                              <td className="py-5">
                                <div className="font-bold text-slate-700 line-clamp-1 max-w-xs xl:max-w-md">{letter.subject}</div>
                              </td>
                              <td className="py-5 text-sm text-slate-500 font-medium">
                                {letter.date ? new Date(letter.date).toLocaleDateString('de-DE') : ''}
                              </td>
                              <td className="py-5 text-right pr-2">
                                <div className="flex items-center justify-end gap-2">
                                  <button 
                                    type="button"
                                    onClick={() => {
                                      setCustomerLetterForm({...letter});
                                      window.scrollTo({ top: 300, behavior: 'smooth' });
                                    }}
                                    title="Brief als Vorlage laden"
                                    className="w-10 h-10 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-brand-blue flex items-center justify-center transition-all shadow-sm"
                                  >
                                    <FilePlus size={18} />
                                  </button>
                                  <button 
                                    type="button"
                                    onClick={() => handleGenerateLetterPDF(letter)}
                                    title="PDF herunterladen"
                                    className="w-10 h-10 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-500 hover:text-brand-blue flex items-center justify-center transition-all shadow-sm"
                                  >
                                    <Download size={18} />
                                  </button>
                                  <button 
                                    type="button"
                                    onClick={() => setLetterToDelete(letter)}
                                    title="Unwiderruflich löschen"
                                    className="w-10 h-10 rounded-xl bg-slate-50 hover:bg-red-50 text-slate-400 hover:text-red-500 flex items-center justify-center transition-all shadow-sm"
                                  >
                                    <Trash2 size={18} />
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

                {/* Delete Confirmation Modal for Customer Letters */}
                <AnimatePresence>
                  {letterToDelete && (
                    <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="bg-white rounded-[2rem] w-full max-w-md overflow-hidden shadow-2xl flex flex-col p-8 text-left"
                      >
                        <h3 className="font-display text-xl font-bold text-red-600 flex items-center gap-2">
                          <Trash2 className="text-red-500" size={24} /> Brief dauerhaft löschen?
                        </h3>
                        <p className="text-slate-500 text-sm mt-3">
                          Möchten Sie das Kundenanschreiben <strong className="font-bold text-slate-700">{letterToDelete.docNumber}</strong> für <strong className="font-bold text-slate-700">{letterToDelete.firstName} {letterToDelete.lastName}</strong> wirklich unwiderruflich löschen? Diese Aktion kann nicht rückgängig gemacht werden.
                        </p>
                        <div className="flex justify-end gap-3 mt-6">
                          <button
                            type="button"
                            onClick={() => setLetterToDelete(null)}
                            className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-500 font-bold text-sm hover:bg-slate-50 transition-colors"
                          >
                            Abbrechen
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const lId = letterToDelete.id;
                              setLetterToDelete(null);
                              await handleDeleteCustomerLetter(lId);
                            }}
                            className="px-5 py-2.5 rounded-xl bg-red-600 text-white font-bold text-sm hover:bg-red-700 transition-colors"
                          >
                            Ja, unwiderruflich löschen
                          </button>
                        </div>
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {activeTab === 'post_envelopes' && (
              <AdminPostEnvelopes clients={clients} sepaClients={sepaClients} COMPANY_INFO={COMPANY_INFO} />
            )}

            {activeTab === 'vouchers' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <AdminVouchers />
              </div>
            )}

            {activeTab === 'fiscal_control' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <AdminFiscalControl />
              </div>
            )}

            {activeTab === 'income_control' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <AdminIncomeControl />
              </div>
            )}

            {activeTab === 'family_budget' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 font-sans">
                <AdminFamilyBudget />
              </div>
            )}

            {activeTab === 'income_tax' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 font-sans">
                <AdminIncomeTaxDeclaration />
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-10">
                  <div className="flex items-center gap-6 mb-10 border-b border-slate-50 pb-8">
                    <div className="w-16 h-16 bg-brand-dark/5 text-brand-dark rounded-2xl flex items-center justify-center shadow-inner">
                      <Settings size={32} />
                    </div>
                    <div>
                      <h2 className="font-display text-3xl font-extrabold text-slate-900 tracking-tight">System-Konfiguration</h2>
                      <p className="text-slate-500 font-medium text-lg mt-1">Zentrale Verwaltung Ihrer Unternehmens- und Steuerdaten.</p>
                    </div>
                  </div>
                  <form onSubmit={handleUpdateSettings} className="space-y-12">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                      <div className="space-y-8">
                        <div>
                          <h3 className="text-xs font-bold text-brand-blue uppercase tracking-[0.2em] mb-6 flex items-center gap-3">
                            <Building2 size={16} /> Unternehmensprofil
                          </h3>
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Offizieller Firmenname</label>
                              <input 
                                type="text" 
                                value={settings.company_name || ''} 
                                onChange={e => setSettings({...settings, company_name: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                              />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Firmensitz / Adresse</label>
                              <input 
                                type="text" 
                                value={settings.company_address || ''} 
                                onChange={e => setSettings({...settings, company_address: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                                placeholder="Straße, Hausnummer, PLZ, Ort"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">E-Mail (Business)</label>
                                <input 
                                  type="email" 
                                  value={settings.company_email || ''} 
                                  onChange={e => setSettings({...settings, company_email: e.target.value})}
                                  className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Telefon / Mobile</label>
                                <input 
                                  type="text" 
                                  value={settings.company_phone || ''} 
                                  onChange={e => setSettings({...settings, company_phone: e.target.value})}
                                  className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-8">
                        <div>
                          <h3 className="text-xs font-bold text-emerald-600 uppercase tracking-[0.2em] mb-6 flex items-center gap-3">
                            <CreditCard size={16} /> Finanzielle Informationen
                          </h3>
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Steuernummer</label>
                                <input 
                                  type="text" 
                                  value={settings.tax_number || ''} 
                                  onChange={e => setSettings({...settings, tax_number: e.target.value})}
                                  className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">USt-IdNr.</label>
                                <input 
                                  type="text" 
                                  value={settings.vat_id || ''} 
                                  onChange={e => setSettings({...settings, vat_id: e.target.value})}
                                  className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                                />
                              </div>
                            </div>
                            <div className="space-y-2">
                              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Bankinstitut</label>
                              <input 
                                type="text" 
                                value={settings.bank_name || ''} 
                                onChange={e => setSettings({...settings, bank_name: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">IBAN</label>
                                <input 
                                  type="text" 
                                  value={settings.iban || ''} 
                                  onChange={e => setSettings({...settings, iban: e.target.value})}
                                  className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">BIC / Swift</label>
                                <input 
                                  type="text" 
                                  value={settings.bic || ''} 
                                  onChange={e => setSettings({...settings, bic: e.target.value})}
                                  className="w-full bg-slate-50 border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="pt-10 border-t border-slate-100 flex flex-col md:flex-row gap-6 items-center justify-between">
                      <div className="flex bg-amber-50 rounded-2xl p-4 gap-4 max-w-xl border border-amber-100 font-sans text-left">
                        <AlertCircle className="text-amber-500 shrink-0" size={24} />
                        <p className="text-xs text-amber-800 font-medium leading-relaxed">
                          Diese Daten werden direkt in Ihre PDF-Generierung für Rechnungen, Angebote und Verträge übernommen. Bitte prüfen Sie alle Angaben sorgfältig.
                        </p>
                      </div>

                      <button 
                        type="submit"
                        className="bg-brand-blue text-white px-12 py-5 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 w-full md:w-auto flex items-center justify-center gap-2 group"
                      >
                        <Save size={20} className="group-hover:rotate-12 transition-transform" />
                        Konfiguration speichern
                      </button>
                    </div>
                  </form>
                </div>

                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-10 font-sans text-left mb-8">
                  <div className="flex items-center gap-4 mb-8">
                    <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center shadow-inner">
                      <Mail size={24} />
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-bold">Mail-Server Test</h3>
                      <p className="text-xs text-slate-500 mt-1">Überprüfen Sie die Zustellbarkeit von System-Emails.</p>
                    </div>
                  </div>

                  <div className="flex flex-col md:flex-row items-center gap-4 max-w-2xl">
                    <div className="relative flex-1 w-full">
                      <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input 
                        type="email" 
                        id="test-email-input"
                        placeholder="Test-Email-Adresse eingeben..."
                        className="w-full bg-slate-50 border-slate-100 rounded-2xl pl-12 pr-6 py-4 text-sm focus:ring-2 focus:ring-indigo-400 transition-all"
                      />
                    </div>
                    <button 
                      type="button"
                      onClick={async () => {
                        const emailInput = document.getElementById('test-email-input') as HTMLInputElement;
                        const email = emailInput.value;
                        if (!email) return alert('Bitte geben Sie eine E-Mail-Adresse ein');
                        
                        try {
                          const res = await authFetch(`/api/debug/test-email?email=${encodeURIComponent(email)}`);
                          if (res.ok) {
                            alert('Test-E-Mail wurde erfolgreich versandt! Bitte prüfen Sie Ihren Posteingang.');
                          } else {
                            const data = await res.json();
                            alert(`Fehler beim Senden: ${data.error}`);
                          }
                        } catch (err: any) {
                          alert(`Netzwerkfehler: ${err.message}`);
                        }
                      }}
                      className="bg-brand-dark text-white px-8 py-4 rounded-2xl font-bold hover:bg-slate-800 transition-all text-sm w-full md:w-auto shadow-lg shadow-slate-200"
                    >
                      Test-Mail senden
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-10 font-sans text-left">
                <h2 className="font-display text-2xl font-bold mb-8 flex items-center gap-2">
                  <Lock size={24} className="text-brand-blue" /> Admin-Passwort ändern
                </h2>
                <form onSubmit={async (e) => {
                  e.preventDefault();
                  const oldPassword = (e.target as any).oldPassword.value;
                  const newPassword = (e.target as any).newPassword.value;
                  const adminId = localStorage.getItem('admin_id') || '1';
                  try {
                    const data = await fetchAPI('/api/auth/change-password', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ type: 'admin', id: adminId, oldPassword, newPassword })
                    });
                    alert('Passwort erfolgreich geändert!');
                    (e.target as any).reset();
                  } catch (err: any) {
                    alert(err.message || 'Fehler beim Ändern des Passworts');
                  }
                }} className="space-y-6 max-w-md">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Aktuelles Passwort</label>
                    <input name="oldPassword" type="password" required className="w-full bg-slate-50 border-none rounded-xl px-4 py-3" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Neues Passwort</label>
                    <input name="newPassword" type="password" required className="w-full bg-slate-50 border-none rounded-xl px-4 py-3" />
                  </div>
                  <button type="submit" className="bg-slate-900 text-white px-8 py-4 rounded-xl font-bold hover:bg-black transition-all">
                    Passwort aktualisieren
                  </button>
                </form>
              </div>
            </div>
          )}

            {activeTab === 'document_management' && (
              <AdminCustomerDocuments />
            )}

            {activeTab === 'client_folders' && (
              <AdminClientFolders />
            )}

            {activeTab === 'clients' && (
              <div className="space-y-8">
                {selectedClient && (
                  <div className="bg-white rounded-[2.5rem] border border-brand-blue/20 shadow-xl p-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-brand-blue/5 rounded-full -mr-16 -mt-16" />
                    <div className="flex justify-between items-start mb-8">
                      <div>
                        <h3 className="font-display text-2xl font-bold text-slate-900">{selectedClient.name}</h3>
                        <p className="text-slate-500 font-mono text-sm">{selectedClient.client_number}</p>
                      </div>
                      <button onClick={() => setSelectedClient(null)} className="p-2 hover:bg-slate-100 rounded-full">
                        <X size={20} />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {/* File Manager */}
                      <div className="space-y-4">
                        <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                          <ImageIcon size={18} className="text-brand-blue" /> Hausunterlagen & Fotos
                        </h4>
                        <div className="bg-slate-50 rounded-2xl p-6 space-y-4 relative overflow-hidden">
                          {isUploading && (
                            <div className="absolute inset-0 bg-white/60 backdrop-blur-sm z-50 flex flex-col items-center justify-center animate-in fade-in duration-300">
                              <div className="w-10 h-10 border-4 border-brand-blue border-t-transparent rounded-full animate-spin mb-2"></div>
                              <p className="text-brand-dark font-bold text-xs">Hochladen...</p>
                            </div>
                          )}
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div>
                              <p className="text-xs text-slate-500 font-medium">Dateien & Objektfotos für den Kunden bereitstellen</p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                onClick={handleDownloadHausunterlagenPDF}
                                disabled={sharedFiles.filter((f: any) => f.file_type?.startsWith('image/')).length === 0}
                                className="bg-emerald-500 text-white px-3 py-2 rounded-lg text-xs font-bold hover:bg-emerald-600 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                title="Hausunterlagen mit Fotos als PDF-Bericht herunterladen"
                              >
                                <Download size={14} /> Hausunterlagen PDF
                              </button>
                              <button
                                onClick={() => {
                                  setDocClientId(selectedClient.id.toString());
                                  setDocTitle('');
                                  setDocComment('');
                                  setDocFile(null);
                                  setDocModalOpen(true);
                                }}
                                className="bg-brand-blue text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-blue-700 transition-all flex items-center gap-2 pointer-events-auto cursor-pointer"
                              >
                                <Plus size={14} /> Dokument hochladen
                              </button>
                            </div>
                          </div>
                          
                          <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                            {sharedFiles.length === 0 ? (
                              <p className="text-center py-8 text-slate-400 text-sm italic">Keine geteilten Dokumente vorhanden</p>
                            ) : (
                              sharedFiles.map(file => (
                                <div key={file.id} className="bg-white p-4 rounded-xl border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group">
                                  <div className="flex items-start gap-3 overflow-hidden">
                                    <div className="w-10 h-10 bg-slate-50 rounded-lg flex items-center justify-center shrink-0 overflow-hidden border border-slate-100 mt-0.5">
                                      {file.file_type?.startsWith('image/') ? (
                                        <img src={file.file_path} alt={file.file_name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                      ) : (
                                        <File size={20} className="text-slate-400" />
                                      )}
                                    </div>
                                    <div className="overflow-hidden space-y-1">
                                      <p className="text-sm font-bold text-slate-900 leading-tight">
                                        {file.document_title || file.file_name}
                                      </p>
                                      {file.document_title && (
                                        <p className="text-[10px] text-slate-400 font-mono truncate">
                                          Datei: {file.file_name}
                                        </p>
                                      )}
                                      {file.description && (
                                        <p className="text-xs text-slate-500 bg-slate-50 p-2 rounded-lg border border-slate-100/60 mt-1 italic whitespace-normal max-w-sm">
                                          {file.description}
                                        </p>
                                      )}
                                      <p className="text-[10px] text-slate-400 uppercase tracking-tighter">
                                        {file.uploaded_by === 'admin' ? 'Von Ihnen (Firma)' : 'Vom Kunden'} • {new Date(file.created_at).toLocaleDateString()}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-1 shrink-0 bg-slate-50 p-1 rounded-lg">
                                    <a 
                                      href={file.file_path} 
                                      download 
                                      className="p-2 text-brand-blue hover:bg-white rounded-lg transition-all"
                                      target="_blank"
                                      rel="noreferrer"
                                    >
                                      <Download size={16} />
                                    </a>
                                    <button 
                                      onClick={() => handleDeleteFile(file.id)}
                                      className="p-2 text-red-500 hover:bg-white rounded-lg transition-all"
                                    >
                                      <Trash2 size={16} />
                                    </button>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Quick Actions & Access */}
                      <div className="space-y-6">
                        <div className="space-y-4">
                          <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest">Schnellzugriff</h4>
                          <div className="grid grid-cols-2 gap-4">
                            <button 
                              onClick={() => setActiveTab('invoices')}
                              className="p-4 bg-white border border-slate-100 rounded-2xl hover:border-brand-blue transition-all text-left group"
                            >
                              <FileText className="text-brand-blue mb-2 group-hover:scale-110 transition-transform" size={24} />
                              <p className="text-sm font-bold">Rechnung</p>
                            </button>
                            <button 
                              onClick={() => setActiveTab('reports')}
                              className="p-4 bg-white border border-slate-100 rounded-2xl hover:border-brand-blue transition-all text-left group"
                            >
                              <ListChecks className="text-brand-blue mb-2 group-hover:scale-110 transition-transform" size={24} />
                              <p className="text-sm font-bold">Bericht</p>
                            </button>
                          </div>
                        </div>

                        <div className="space-y-4 pt-4 border-t border-slate-100">
                          <h4 className="text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                            <Key size={16} className="text-brand-blue" /> Kundenportal-Zugang
                          </h4>
                          <div className="bg-slate-50 rounded-2xl p-5 space-y-4">
                            <div className="text-xs text-slate-500 leading-relaxed">
                              {selectedClient.email ? (
                                <p>Senden Sie dem Kunden die Portal-Zugangsdaten (E-Mail und ein neu generiertes temporäres Passwort) direkt per E-Mail zu.</p>
                              ) : (
                                <p className="text-red-500 font-bold">⚠️ Dieser Kunde hat keine E-Mail-Adresse hinterlegt. Bitte bearbeiten Sie den Kunden zunächst.</p>
                              )}
                            </div>
                            {selectedClient.email && (
                              <button
                                onClick={async () => {
                                  if (!selectedClient.email) {
                                    alert("Keine E-Mail-Adresse für diesen Kunden hinterlegt.");
                                    return;
                                  }
                                  setIsSendingPortalAccess(true);
                                  try {
                                    const res = await api.sendPortalAccess(selectedClient.id);
                                    if (res.success) {
                                      alert("Zugangsdaten wurden erfolgreich gesendet.");
                                    } else {
                                      alert(res.error || "Zugangsdaten konnten leider nicht gesendet werden.");
                                    }
                                  } catch (error: any) {
                                    console.error("Failed to resend access credentials:", error);
                                    alert(error.message || "Zugangsdaten konnten leider nicht gesendet werden.");
                                  } finally {
                                    setIsSendingPortalAccess(false);
                                  }
                                }}
                                disabled={isSendingPortalAccess}
                                className="w-full bg-slate-900 border-none rounded-xl py-3 px-4 text-xs font-bold text-white hover:bg-black transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                              >
                                {isSendingPortalAccess ? (
                                  <>
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    <span>Wird gesendet...</span>
                                  </>
                                ) : (
                                  <>
                                    <Send size={14} />
                                    <span>Zugangsdaten erneut senden</span>
                                  </>
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                  <h2 className="font-display text-xl font-bold">Kundenliste</h2>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input 
                      type="text" 
                      placeholder="Suchen..." 
                      className="pl-10 pr-4 py-2 bg-slate-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-brand-blue"
                    />
                  </div>
                </div>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="table-responsive">
                    <table className="w-full text-left text-[10px] sm:text-xs md:text-sm">
                    <thead>
                      <tr className="bg-slate-50 text-[8px] sm:text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        <th className="px-3 sm:px-4 md:px-8 py-4">KD-Nr.</th>
                        <th className="px-3 sm:px-4 md:px-8 py-4">Name</th>
                        <th className="px-3 sm:px-4 md:px-8 py-4 hidden sm:table-cell">E-Mail</th>
                        <th className="px-3 sm:px-4 md:px-8 py-4 hidden lg:table-cell">Telefon</th>
                        <th className="px-3 sm:px-4 md:px-8 py-4 text-right">Aktion</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {clients.map(client => (
                        <tr key={client.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="px-3 sm:px-4 md:px-8 py-4 font-mono text-brand-blue font-bold">{client.client_number}</td>
                          <td className="px-3 sm:px-4 md:px-8 py-4 font-bold text-slate-900 truncate max-w-[100px] sm:max-w-none">{client.name}</td>
                          <td className="px-3 sm:px-4 md:px-8 py-4 text-slate-500 hidden sm:table-cell truncate max-w-[120px] lg:max-w-none">{client.email}</td>
                          <td className="px-3 sm:px-4 md:px-8 py-4 text-slate-500 hidden lg:table-cell">{client.phone}</td>
                          <td className="px-3 sm:px-4 md:px-8 py-4 text-right">
                            <div className="flex items-center justify-end gap-1 md:gap-2">
                              <button 
                                onClick={() => { 
                                  setSelectedClient(client); 
                                  fetchSharedFiles(client.id);
                                  setReportForm(prev => ({ ...prev, appointmentId: '' }));
                                  window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                                className="p-1 sm:p-1.5 md:p-2 text-brand-blue hover:bg-blue-50 rounded-lg transition-colors"
                                title="Verwalten"
                              >
                                <ChevronRight size={14} className="sm:w-4 sm:h-4 md:w-[18px] md:h-[18px]" />
                              </button>
                              <button 
                                onClick={() => {
                                  setEditClientForm(client);
                                  setIsEditingClient(true);
                                }}
                                className="p-1 sm:p-1.5 md:p-2 text-slate-400 hover:text-brand-blue hover:bg-blue-50 rounded-lg transition-colors"
                                title="Bearbeiten"
                              >
                                <Edit size={14} className="sm:w-4 sm:h-4 md:w-[18px] md:h-[18px]" />
                              </button>
                              <button 
                                onClick={() => handleDeleteClient(client.id)}
                                className="p-1 sm:p-1.5 md:p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                title="Löschen"
                              >
                                <Trash2 size={14} className="sm:w-4 sm:h-4 md:w-[18px] md:h-[18px]" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

            {activeTab === 'quotes' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden text-left">
                  <div className="p-8 border-b border-slate-100 bg-slate-50/30 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                      <div>
                        <h2 className="font-display text-2xl font-bold text-brand-dark tracking-tight">Angebot erstellen</h2>
                        <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-bold">Professionelle Leistungs-Kalkulation</p>
                      </div>
                      {quoteForm.id && (
                        <button 
                          onClick={() => setQuoteForm(prev => ({
                            ...prev,
                            id: null,
                            quoteNumber: `AN-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`,
                            clientName: '',
                            clientCompany: '',
                            clientAddress: '',
                            clientEmail: '',
                            clientPhone: ''
                          }))}
                          className="bg-slate-100 text-slate-500 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all border border-slate-200"
                        >
                          Neu erstellen
                        </button>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1">Angebotsnummer</p>
                      <input 
                        type="text"
                        value={quoteForm.quoteNumber}
                        onChange={(e) => setQuoteForm({ ...quoteForm, quoteNumber: e.target.value })}
                        className="text-right text-xl font-mono font-bold text-brand-blue bg-white/50 border border-slate-100 rounded-xl px-4 py-2 focus:ring-2 focus:ring-brand-blue outline-none"
                      />
                    </div>
                  </div>

                  <form onSubmit={(e) => { e.preventDefault(); handleSaveQuote(); }} className="p-8 space-y-12 text-left">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                      <div className="space-y-8">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 text-sm font-bold text-brand-blue uppercase tracking-[0.2em]">
                            <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-xs">01</div>
                            Kundendaten
                          </div>
                          {clients.length > 0 && (
                            <select 
                              className="text-xs font-bold text-brand-blue bg-blue-50/50 border border-blue-100 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-brand-blue outline-none transition-all cursor-pointer"
                              onChange={(e) => {
                                const clientId = e.target.value;
                                if (clientId) {
                                  const client = clients.find(c => c.id === clientId);
                                  if (client) {
                                    setQuoteForm({
                                      ...quoteForm,
                                      clientName: client.name || '',
                                      clientCompany: client.company_name || '',
                                      clientAddress: client.address || '',
                                      clientEmail: client.email || '',
                                      clientPhone: client.phone || ''
                                    });
                                  }
                                }
                              }}
                            >
                              <option value="">Aus Profil laden...</option>
                              {clients.map(c => (
                                <option key={c.id} value={c.id}>{c.company_name || c.name}</option>
                              ))}
                            </select>
                          )}
                        </div>
                        <div className="grid grid-cols-1 gap-6">
                          <div className="space-y-2.5">
                            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Firma / Unternehmen</label>
                            <div className="relative">
                              <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                              <input 
                                type="text" 
                                value={quoteForm.clientCompany}
                                onChange={e => setQuoteForm({...quoteForm, clientCompany: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                                placeholder="Firma GmbH"
                              />
                            </div>
                          </div>
                          <div className="space-y-2.5">
                            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Ansprechpartner *</label>
                            <div className="relative">
                              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                              <input 
                                type="text" 
                                required
                                value={quoteForm.clientName}
                                onChange={e => setQuoteForm({...quoteForm, clientName: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                                placeholder="Max Mustermann"
                              />
                            </div>
                          </div>
                          <div className="space-y-2.5">
                            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Adresse *</label>
                            <div className="relative">
                              <MapPin className="absolute left-4 top-6 text-slate-400" size={18} />
                              <textarea 
                                required
                                value={quoteForm.clientAddress}
                                onChange={e => setQuoteForm({...quoteForm, clientAddress: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all h-24 resize-none"
                                placeholder="Straße, PLZ Ort"
                              />
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2.5">
                              <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Email</label>
                              <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input 
                                  type="email" 
                                  value={quoteForm.clientEmail}
                                  onChange={e => setQuoteForm({...quoteForm, clientEmail: e.target.value})}
                                  className="w-full bg-slate-50 border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                                  placeholder="max@beispiel.de"
                                />
                              </div>
                            </div>
                            <div className="space-y-2.5">
                              <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Telefon</label>
                              <div className="relative">
                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input 
                                  type="text" 
                                  value={quoteForm.clientPhone}
                                  onChange={e => setQuoteForm({...quoteForm, clientPhone: e.target.value})}
                                  className="w-full bg-slate-50 border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                                  placeholder="+49 123..."
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-8">
                        <div className="flex items-center gap-3 text-sm font-bold text-brand-blue uppercase tracking-[0.2em]">
                          <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-xs">02</div>
                          Angebotsdetails
                        </div>
                        <div className="grid grid-cols-1 gap-6">
                          <div className="space-y-2.5">
                            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Angebotsdatum</label>
                            <div className="relative">
                              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                              <input 
                                type="date" 
                                required
                                value={quoteForm.date}
                                onChange={e => setQuoteForm({...quoteForm, date: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                              />
                            </div>
                          </div>
                          <div className="space-y-2.5">
                            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Art der Reinigung</label>
                            <div className="relative">
                              <ClipboardList className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                              <select 
                                value={quoteForm.cleaningType}
                                onChange={e => setQuoteForm({...quoteForm, cleaningType: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all h-[54px]"
                              >
                                <option value="Unterhaltsreinigung">Unterhaltsreinigung</option>
                                <option value="Grundreinigung">Grundreinigung</option>
                                <option value="Treppenhausreinigung">Treppenhausreinigung</option>
                                <option value="Glasreinigung">Glasreinigung</option>
                                <option value="Büroreinigung">Büroreinigung</option>
                              </select>
                            </div>
                          </div>
                          <div className="space-y-2.5">
                            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Reinigungsfrequenz</label>
                            <div className="relative">
                              <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                              <select 
                                value={quoteForm.frequency}
                                onChange={e => setQuoteForm({...quoteForm, frequency: e.target.value})}
                                className="w-full bg-slate-50 border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all h-[54px]"
                              >
                                <option value="1x pro Woche">1x pro Woche</option>
                                <option value="2x pro Woche">2x pro Woche</option>
                                <option value="3x pro Woche">3x pro Woche</option>
                                <option value="5x pro Woche">5x pro Woche</option>
                                <option value="Alle 2 Wochen">Alle 2 Wochen</option>
                                <option value="Auf Anfrage">Auf Anfrage</option>
                              </select>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 bg-blue-50/50 rounded-2xl border border-blue-100 flex items-center justify-between group cursor-pointer" 
                         onClick={() => setQuoteForm({ ...quoteForm, isVatExempt: !quoteForm.isVatExempt })}>
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${quoteForm.isVatExempt ? 'bg-brand-blue text-white shadow-lg shadow-blue-200' : 'bg-white text-slate-400'}`}>
                          <FileCheck size={20} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-900 leading-none">Reverse-Charge (§ 13b UStG)</p>
                          <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-wider font-bold">Aktivieren für Rechnungen ohne MwSt. Ausweis</p>
                        </div>
                      </div>
                      <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${quoteForm.isVatExempt ? 'bg-brand-blue border-brand-blue' : 'border-slate-200'}`}>
                        {quoteForm.isVatExempt && <Check size={14} className="text-white" />}
                      </div>
                    </div>

                    <div className="space-y-8">
                      <div className="flex justify-between items-center bg-slate-50/50 p-6 rounded-2xl border border-slate-100">
                        <div className="flex items-center gap-3 text-sm font-bold text-brand-blue uppercase tracking-[0.2em]">
                          <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-xs">03</div>
                          Leistungen & Positionen
                        </div>
                        <button 
                          type="button"
                          onClick={() => setQuoteForm({
                            ...quoteForm, 
                            items: [...quoteForm.items, { description: '', quantity: 1, unitPrice: 0, total: 0 }]
                          })}
                          className="flex items-center gap-2 text-xs font-bold text-brand-blue bg-white px-5 py-2.5 rounded-xl border border-blue-100 hover:bg-blue-50 transition-all shadow-sm"
                        >
                          <Plus size={16} /> Position hinzufügen
                        </button>
                      </div>

                      <div className="space-y-4">
                        {quoteForm.items.map((item, idx) => (
                          <div key={idx} className="flex flex-col md:grid md:grid-cols-12 gap-6 items-end p-6 bg-slate-50/30 rounded-2xl border border-slate-100 animate-in fade-in duration-300">
                            <div className="w-full md:col-span-6 space-y-2">
                              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Leistungsbeschreibung</label>
                              <input 
                                type="text"
                                value={item.description}
                                onChange={e => {
                                  const newItems = [...quoteForm.items];
                                  newItems[idx].description = e.target.value;
                                  setQuoteForm({...quoteForm, items: newItems});
                                }}
                                className="w-full bg-white border-slate-100 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue"
                                placeholder="z.B. Grundreinigung der Büroräume"
                              />
                            </div>
                            <div className="w-full md:col-span-2 space-y-2">
                              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider text-center block">Menge</label>
                              <input 
                                type="number"
                                value={item.quantity}
                                onChange={e => {
                                  const newItems = [...quoteForm.items];
                                  const val = parseFloat(e.target.value) || 0;
                                  newItems[idx].quantity = val;
                                  newItems[idx].total = val * newItems[idx].unitPrice;
                                  setQuoteForm({...quoteForm, items: newItems});
                                }}
                                className="w-full bg-white border-slate-100 rounded-xl px-4 py-3 text-sm text-center focus:ring-2 focus:ring-brand-blue font-bold"
                              />
                            </div>
                            <div className="w-full md:col-span-2 space-y-2">
                              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider text-center block">Einzelpreis (€)</label>
                              <input 
                                type="number"
                                step="0.01"
                                value={item.unitPrice}
                                onChange={e => {
                                  const newItems = [...quoteForm.items];
                                  const val = parseFloat(e.target.value) || 0;
                                  newItems[idx].unitPrice = val;
                                  newItems[idx].total = val * newItems[idx].quantity;
                                  setQuoteForm({...quoteForm, items: newItems});
                                }}
                                className="w-full bg-white border-slate-100 rounded-xl px-4 py-3 text-sm text-center focus:ring-2 focus:ring-brand-blue font-extrabold text-brand-blue"
                              />
                            </div>
                            <div className="w-full md:col-span-1 space-y-2">
                              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider text-right block">Summe</label>
                              <div className="bg-slate-100 rounded-xl px-2 py-3 text-xs font-extrabold text-slate-700 h-[46px] flex items-center justify-end">
                                {(item.quantity * item.unitPrice).toFixed(2)}€
                              </div>
                            </div>
                            <div className="md:col-span-1 flex justify-end">
                              <button 
                                type="button"
                                onClick={() => {
                                  const newItems = quoteForm.items.filter((_, i) => i !== idx);
                                  setQuoteForm({...quoteForm, items: newItems});
                                }}
                                className="p-3 text-red-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                              >
                                <Trash2 size={20} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-16">
                      <div className="space-y-8">
                        <div className="flex items-center gap-3 text-sm font-bold text-brand-blue uppercase tracking-[0.2em]">
                          <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-xs">04</div>
                          Leistungsverzeichnis
                        </div>
                        
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                          {['Treppenhaus', 'Kellerräume', 'Glasreinigung', 'Zusatzleistungen Innen', 'Außenbereich'].map(category => (
                            <div key={category} className="space-y-4">
                              <h4 className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest bg-slate-50 p-3 rounded-xl border border-slate-100">{category}</h4>
                              <div className="space-y-2">
                                {(quoteForm.checklist || []).filter((c: any) => c.category === category).map((item, idx) => (
                                  <div key={idx} className={`flex flex-col gap-3 p-4 border rounded-2xl transition-all ${
                                    item.selected ? 'bg-brand-blue/5 border-brand-blue/20' : 'bg-white border-slate-100 hover:border-brand-blue/20'
                                  }`}>
                                    <div className="flex items-start gap-3">
                                      <input 
                                        type="checkbox" 
                                        checked={item.selected}
                                        onChange={e => {
                                          const newChecklist = [...quoteForm.checklist];
                                          const itemIdx = newChecklist.findIndex(c => c.item === item.item);
                                          newChecklist[itemIdx].selected = e.target.checked;
                                          setQuoteForm({...quoteForm, checklist: newChecklist});
                                        }}
                                        className="mt-0.5 w-5 h-5 rounded border-slate-300 text-brand-blue focus:ring-brand-blue cursor-pointer"
                                      />
                                      <span className={`text-[11px] font-bold leading-tight flex-1 ${item.selected ? 'text-brand-blue' : 'text-slate-600'}`}>{item.item}</span>
                                    </div>
                                    
                                    {item.selected && (
                                      <div className="flex items-center gap-4 pl-8 animate-in slide-in-from-top-2 duration-300">
                                        <div className="flex-1 flex items-center gap-2">
                                          <Clock size={12} className="text-slate-400" />
                                          <select 
                                            value={item.frequency || '1x wöchentlich'}
                                            onChange={e => {
                                              const newChecklist = [...quoteForm.checklist];
                                              const itemIdx = newChecklist.findIndex(c => c.item === item.item);
                                              newChecklist[itemIdx].frequency = e.target.value;
                                              setQuoteForm({...quoteForm, checklist: newChecklist});
                                            }}
                                            className="bg-white border-slate-100 rounded-lg px-2 py-1 text-[10px] font-bold text-slate-500 focus:ring-1 focus:ring-brand-blue outline-none flex-1"
                                          >
                                            <option value="1x wöchentlich">1x wöchentlich</option>
                                            <option value="2x wöchentlich">2x wöchentlich</option>
                                            <option value="3x wöchentlich">3x wöchentlich</option>
                                            <option value="1x monatlich">1x monatlich</option>
                                            <option value="2x monatlich">2x monatlich</option>
                                            <option value="4x jährlich">4x jährlich</option>
                                            <option value="2x jährlich">2x jährlich</option>
                                            <option value="1x jährlich">1x jährlich</option>
                                            <option value="Nach Bedarf">Nach Bedarf</option>
                                          </select>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="p-8 bg-slate-900 rounded-[2.5rem] border border-slate-800 text-left mt-8">
                          <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest mb-6 block ml-1">Zusätzliche Punkte hinzufügen</label>
                          <div className="flex flex-col lg:flex-row gap-4 mb-6">
                            <input 
                              type="text" 
                              value={customItemInput}
                              onChange={e => setCustomItemInput(e.target.value)}
                              className="flex-1 bg-white/5 border-white/10 text-white rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue outline-none transition-all placeholder:text-slate-600"
                              placeholder="Descreva o serviço adicional..."
                            />
                            <button 
                              type="button"
                              onClick={() => {
                                if (customItemInput.trim()) {
                                  setQuoteForm({
                                    ...quoteForm,
                                    customItems: [...(quoteForm.customItems || []), customItemInput.trim()]
                                  });
                                  setCustomItemInput('');
                                }
                              }}
                              className="bg-brand-blue text-white px-8 py-4 rounded-2xl font-bold flex items-center justify-center hover:bg-blue-600 transition-all shadow-lg shadow-blue-500/20"
                            >
                              <Plus size={20} strokeWidth={2.5} /> Adicionar
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-2.5">
                            {(quoteForm.customItems || []).map((item, idx) => (
                              <div key={idx} className="bg-white/10 border border-white/10 text-slate-300 px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-3 backdrop-blur-sm animate-in fade-in zoom-in duration-300 hover:border-brand-blue/30 transition-all shadow-sm">
                                {item}
                                <button 
                                  type="button"
                                  onClick={() => {
                                    const newList = quoteForm.customItems.filter((_, i) => i !== idx);
                                    setQuoteForm({...quoteForm, customItems: newList});
                                  }}
                                  className="text-red-400 hover:text-red-300 transition-colors p-1"
                                >
                                  <X size={16} />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="space-y-8">
                        <div className="flex items-center gap-3 text-sm font-bold text-brand-blue uppercase tracking-[0.2em]">
                          <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-xs">05</div>
                          Rabatt & Steuerhinweise
                        </div>
                        <div className="space-y-6">
                          <div className="grid grid-cols-2 gap-6 p-6 bg-slate-50/50 rounded-3xl border border-slate-100">
                            <div className="space-y-2.5">
                              <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Rabatt Wert</label>
                              <input 
                                type="number"
                                step="0.01"
                                value={quoteForm.discount}
                                onChange={e => setQuoteForm({...quoteForm, discount: parseFloat(e.target.value) || 0})}
                                className="w-full bg-white border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue outline-none"
                                placeholder="0.00"
                              />
                            </div>
                            <div className="space-y-2.5">
                              <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Rabatt Typ</label>
                              <select 
                                value={quoteForm.discountType}
                                onChange={e => setQuoteForm({...quoteForm, discountType: e.target.value as 'fixed' | 'percent'})}
                                className="w-full bg-white border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue outline-none h-[54px]"
                              >
                                <option value="fixed">Festbetrag (€)</option>
                                <option value="percent">Prozent (%)</option>
                              </select>
                            </div>
                          </div>
                          
                          <div className="p-6 bg-blue-50/30 rounded-3xl border border-blue-100/50 space-y-4">
                            <div className="space-y-2.5">
                              <label className="text-[10px] font-extrabold text-brand-blue uppercase tracking-widest ml-1">Steuerhinweis-Vorlage</label>
                              <select 
                                className="w-full bg-white border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all outline-none"
                                value={Object.values(TAX_NOTES).includes(quoteForm.taxNote) ? quoteForm.taxNote : 'custom'}
                                onChange={(e) => {
                                  if (e.target.value !== 'custom') {
                                    setQuoteForm({ ...quoteForm, taxNote: e.target.value });
                                  }
                                }}
                              >
                                <option value={TAX_NOTES.standard}>Standard (zzgl. MwSt.)</option>
                                <option value={TAX_NOTES.reverse_charge}>Reverse-Charge (§ 13b)</option>
                                <option value={TAX_NOTES.small_business}>Kleinunternehmer (§ 19)</option>
                                <option value="custom">Individueller Text...</option>
                              </select>
                            </div>
                            <div className="space-y-2.5">
                              <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Vorschau Steuerhinweis (PDF)</label>
                              <textarea 
                                value={quoteForm.taxNote}
                                onChange={e => setQuoteForm({...quoteForm, taxNote: e.target.value})}
                                className="w-full bg-white border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue outline-none h-20 resize-none font-mono text-xs"
                              />
                            </div>
                          </div>

                          <div className="space-y-2.5">
                            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Interne Anmerkungen / Konditionen</label>
                            <textarea 
                              value={quoteForm.notes}
                              onChange={e => setQuoteForm({...quoteForm, notes: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-3xl px-6 py-5 text-sm focus:ring-2 focus:ring-brand-blue outline-none h-32 resize-none"
                              placeholder="Spezieller Wunsch des Kunden oder Fristen..."
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-brand-dark rounded-3xl p-10 text-white relative overflow-hidden group">
                      <div className="absolute top-0 right-0 w-64 h-64 bg-brand-blue/10 rounded-full blur-3xl -mr-32 -mt-32 transition-all group-hover:bg-brand-blue/20" />
                      
                      <div className="relative z-10 flex flex-col md:flex-row justify-between items-end gap-10">
                        <div className="w-full md:w-1/2 space-y-4">
                          <h4 className="text-sm font-bold text-brand-blue uppercase tracking-[0.3em]">Zusammenfassung</h4>
                          <p className="text-xs text-slate-400 leading-relaxed font-bold uppercase tracking-wider">Berücksichtigung aller Leistungen inklusive ausgewählter Rabatte.</p>
                        </div>
                        
                        <div className="w-full md:w-auto space-y-3 text-right">
                          <div className="flex items-center justify-end gap-12 group/row">
                            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest group-hover/row:text-slate-300 transition-colors">Zwischensumme</span>
                            <span className="text-xl font-bold font-mono">
                              {calculateInvoiceTotals(quoteForm.items, quoteForm.isVatExempt, quoteForm.discount, quoteForm.discountType).subtotal.toFixed(2)}€
                            </span>
                          </div>
                          {quoteForm.discount > 0 && (
                            <div className="flex items-center justify-end gap-12 text-red-400 group/row">
                              <span className="text-[10px] font-extrabold uppercase tracking-widest opacity-80 group-hover/row:opacity-100 transition-opacity">Nachlass {quoteForm.discountType === 'percent' ? `(${quoteForm.discount}%)` : ''}</span>
                              <span className="text-xl font-bold font-mono">
                                -{calculateInvoiceTotals(quoteForm.items, quoteForm.isVatExempt, quoteForm.discount, quoteForm.discountType).discount.toFixed(2)}€
                              </span>
                            </div>
                          )}
                          <div className="h-px bg-white/10 my-6" />
                          <div className="flex items-center justify-end gap-12 group/total">
                            <span className="text-xs font-bold text-brand-blue uppercase tracking-[0.4em]">Gesamtsumme</span>
                            <span className="text-5xl font-black font-mono text-brand-blue group-hover/total:scale-105 transition-transform duration-500 origin-right">
                              {calculateInvoiceTotals(quoteForm.items, quoteForm.isVatExempt, quoteForm.discount, quoteForm.discountType).netAmount.toFixed(2)}€
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-8">
                      <button 
                        type="submit"
                        className="bg-brand-blue text-white px-12 py-5 rounded-[1.8rem] font-black hover:bg-blue-700 transition-all shadow-2xl shadow-blue-500/30 flex items-center gap-4 group active:scale-95 duration-200"
                      >
                        <Save size={24} className="group-hover:translate-y-[-2px] transition-transform" />
                        <span className="text-lg tracking-tight">Angebot speichern & PDF generieren</span>
                      </button>
                    </div>
                  </form>
                </div>

                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden text-left">
                  <div className="p-10 border-b border-slate-100 bg-slate-50/20 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-brand-dark tracking-tight">Angebotsarchiv</h2>
                      <p className="text-xs text-slate-500 mt-2 uppercase tracking-wider font-bold">Verwaltung und Nachverfolgung aller Kostenvoranschläge</p>
                    </div>
                    <div className="flex items-center gap-3 bg-white border border-slate-100 px-5 py-3 rounded-2xl shadow-sm self-start">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-brand-blue">
                        <FileText size={20} />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest leading-none">Bestand</p>
                        <p className="text-lg font-mono font-extrabold text-brand-blue mt-1 leading-none">{quotes.length}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                          <th className="px-10 py-6">Nr.</th>
                          <th className="px-10 py-6">Kunde & Details</th>
                          <th className="px-10 py-6">Erstellt am</th>
                          <th className="px-10 py-6">Volumen</th>
                          <th className="px-10 py-6 text-right">Aktionen</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {quotes.map(quote => (
                          <tr key={quote.id} className="hover:bg-slate-50/50 transition-all group">
                            <td className="px-10 py-7">
                              <span className="font-mono font-bold text-brand-blue tracking-tighter bg-blue-50 px-4 py-2 rounded-lg border border-blue-100">
                                {quote.quoteNumber}
                              </span>
                            </td>
                            <td className="px-10 py-7">
                              <div className="font-bold text-slate-900 text-base">{quote.clientCompany || quote.clientName}</div>
                              <div className="flex items-center gap-2 mt-1.5">
                                <span className="text-[10px] font-bold text-slate-400 border border-slate-200 px-2.5 py-1 rounded-md bg-white">
                                  {quote.cleaningType}
                                </span>
                                <span className="text-[10px] font-bold text-slate-400 border border-slate-200 px-2.5 py-1 rounded-md bg-white">
                                  {quote.frequency}
                                </span>
                              </div>
                            </td>
                            <td className="px-10 py-7">
                              <div className="text-sm font-bold text-slate-600 flex items-center gap-2">
                                <Calendar size={14} className="text-brand-blue opacity-50" />
                                {new Date(quote.date).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                              </div>
                            </td>
                             <td className="px-10 py-7">
                              <div className="flex flex-col gap-1">
                                <div className="text-lg font-black text-slate-900 tracking-tight">
                                  {calculateInvoiceTotals(quote.items, quote.isVatExempt, quote.discount, quote.discountType || 'fixed').netAmount.toFixed(2)}€
                                </div>
                                <span className={`w-fit px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-tight ${
                                  quote.status === 'cancelled' || quote.status === 'storniert' ? 'bg-red-50 text-red-600' :
                                  quote.status === 'accepted' ? 'bg-green-50 text-green-600' :
                                  'bg-blue-50 text-brand-blue'
                                }`}>
                                  {quote.status === 'cancelled' || quote.status === 'storniert' ? 'Storniert' :
                                   quote.status === 'accepted' ? 'Angenommen' : 'Gesendet'}
                                </span>
                              </div>
                            </td>
                            <td className="px-10 py-7 text-right">
                              <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                {(quote.status !== 'cancelled' && quote.status !== 'storniert') && (
                                  <button 
                                    onClick={() => setQuoteToCancel(quote)}
                                    className="p-3 text-amber-500 hover:bg-white rounded-xl transition-all shadow-sm border border-slate-100 hover:border-amber-200"
                                    title="Stornieren"
                                  >
                                    <X size={20} />
                                  </button>
                                )}
                                <button 
                                  onClick={() => {
                                    setQuoteForm({
                                      ...quote,
                                      id: quote.id,
                                      checklist: quote.checklist || INITIAL_CONTRACT_CHECKLIST.map(item => ({ ...item, selected: false })),
                                      customItems: quote.customItems || [],
                                      taxNote: quote.taxNote || TAX_NOTES.standard
                                    });
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                  }}
                                  className="p-3 text-brand-blue hover:bg-white rounded-xl transition-all shadow-sm border border-slate-100 hover:border-brand-blue/30"
                                  title="Bearbeiten"
                                >
                                  <Edit size={20} />
                                </button>
                                <button 
                                  onClick={() => handleGenerateQuotePDF(quote)}
                                  className="p-3 text-brand-blue hover:bg-white rounded-xl transition-all shadow-sm border border-slate-100 hover:border-brand-blue/30"
                                  title="PDF herunterladen"
                                >
                                  <Download size={20} />
                                </button>
                                <button 
                                  onClick={() => setQuoteToDelete(quote)}
                                  className="p-3 text-red-300 hover:text-red-500 hover:bg-white rounded-xl transition-all shadow-sm border border-slate-100 hover:border-red-200"
                                  title="Löschen"
                                >
                                  <Trash2 size={20} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                        {quotes.length === 0 && (
                          <tr>
                            <td colSpan={5} className="px-10 py-24 text-center">
                              <div className="flex flex-col items-center gap-4">
                                <div className="w-20 h-20 rounded-[2rem] bg-slate-50 flex items-center justify-center text-slate-200">
                                  <FileText size={40} />
                                </div>
                                <div className="space-y-1">
                                  <p className="text-base font-bold text-slate-400">Keine Angebote vorhanden</p>
                                  <p className="text-xs text-slate-300 font-bold uppercase tracking-widest">Beginnen Sie mit der Erstellung Ihres ersten Angebots</p>
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                <AnimatePresence>
                  {quoteToCancel && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="bg-white rounded-[2rem] w-full max-w-md overflow-hidden shadow-2xl flex flex-col p-8 text-left"
                      >
                        <h3 className="font-display text-xl font-bold text-slate-900 flex items-center gap-2">
                          <X className="text-amber-500 font-black border-2 border-amber-500 rounded-full p-0.5" size={24} /> Angebot stornieren?
                        </h3>
                        <p className="text-slate-500 text-sm mt-3">
                          Möchten Sie das Angebot <strong className="font-bold text-slate-700">{quoteToCancel.quoteNumber}</strong> für <strong className="font-bold text-slate-700">{quoteToCancel.clientCompany || quoteToCancel.clientName}</strong> wirklich stornieren?
                        </p>
                        <div className="flex justify-end gap-3 mt-6">
                          <button
                            type="button"
                            onClick={() => setQuoteToCancel(null)}
                            className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-500 font-bold text-sm hover:bg-slate-50 transition-colors"
                          >
                            Abbrechen
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const q = quoteToCancel;
                              setQuoteToCancel(null);
                              await handleQuoteStatusUpdate(q.id, 'cancelled', true);
                            }}
                            className="px-5 py-2.5 rounded-xl bg-amber-500 text-white font-bold text-sm hover:bg-amber-600 transition-colors"
                          >
                            Ja, stornieren
                          </button>
                        </div>
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {quoteToDelete && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="bg-white rounded-[2rem] w-full max-w-md overflow-hidden shadow-2xl flex flex-col p-8 text-left"
                      >
                        <h3 className="font-display text-xl font-bold text-red-600 flex items-center gap-2">
                          <Trash2 className="text-red-500" size={24} /> Angebot dauerhaft löschen?
                        </h3>
                        <p className="text-slate-500 text-sm mt-3">
                          Möchten Sie das Angebot <strong className="font-bold text-slate-700">{quoteToDelete.quoteNumber}</strong> wirklich unwiderruflich löschen? Diese Aktion kann nicht rückgängig gemacht werden.
                        </p>
                        <div className="flex justify-end gap-3 mt-6">
                          <button
                            type="button"
                            onClick={() => setQuoteToDelete(null)}
                            className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-500 font-bold text-sm hover:bg-slate-50 transition-colors"
                          >
                            Abbrechen
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const q = quoteToDelete;
                              setQuoteToDelete(null);
                              await handleDeleteQuote(q.id, true);
                            }}
                            className="px-5 py-2.5 rounded-xl bg-red-600 text-white font-bold text-sm hover:bg-red-700 transition-colors"
                          >
                            Ja, unwiderruflich löschen
                          </button>
                        </div>
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {(activeTab === 'invoices' || activeTab === 'invoices_private' || activeTab === 'invoices_klarna' || activeTab === 'invoices_wise' || activeTab === 'invoices_wise_adelma') && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden text-left">
                  <div className="p-8 border-b border-slate-100 bg-slate-50/30 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                      <div>
                        <h2 className="font-display text-2xl font-bold text-brand-dark tracking-tight">
                          {activeTab === 'invoices' && 'Rechnung erstellen (DKB)'}
                          {activeTab === 'invoices_private' && 'Pessoa Física Rechnung'}
                          {activeTab === 'invoices_klarna' && 'Klarna Rechnung'}
                          {activeTab === 'invoices_wise' && 'Wise Rechnung'}
                          {activeTab === 'invoices_wise_adelma' && 'Wise Rechnung (Adelma)'}
                        </h2>
                        <p className="text-xs text-slate-500 mt-1 uppercase tracking-wider font-bold">Finanzielle Abwicklung & Dokumentation</p>
                      </div>
                      <div className="flex gap-2">
                        <button 
                          type="button"
                          onClick={() => {
                            const typeMap: any = {
                              'invoices': 'standard',
                              'invoices_private': 'private',
                              'invoices_klarna': 'klarna',
                              'invoices_wise': 'wise',
                              'invoices_wise_adelma': 'wise_adelma'
                            };
                            handleDownloadMusterPDF(typeMap[activeTab] || 'standard');
                          }}
                          className="bg-brand-blue/10 text-brand-blue px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-brand-blue hover:text-white transition-all border border-brand-blue/20 flex items-center gap-2"
                        >
                          <Download size={14} /> Muster PDF
                        </button>
                        {invoiceForm.id && (
                          <button 
                            onClick={() => {
                            setInvoiceForm({
                              id: null,
                              invoiceNumber: `RE-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`,
                              date: new Date().toISOString().split('T')[0],
                              dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                              status: 'pending',
                              notes: '',
                              taxNote: TAX_NOTES.standard,
                              isVatExempt: false,
                              discount: 0,
                              discountType: 'fixed',
                              items: [
                                { art_nr: 'A01', description: 'Gebäudereinigung Service', quantity: 1, einheit: 'Std.', unitPrice: 0, discount: 0, total: 0 }
                              ],
                              customClientMode: false,
                              clientName: '',
                              clientAddress: '',
                              clientNumber: '',
                              clientEmail: ''
                            });
                            setSelectedClient(null);
                          }}
                          className="bg-slate-100 text-slate-500 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all border border-slate-200"
                        >
                          Neu erstellen
                        </button>
                      )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest mb-1">Rechnungsnummer</p>
                      <input 
                        type="text"
                        value={invoiceForm.invoiceNumber}
                        onChange={(e) => setInvoiceForm({ ...invoiceForm, invoiceNumber: e.target.value })}
                        className="text-right text-xl font-mono font-bold text-brand-blue bg-white/50 border border-slate-100 rounded-xl px-4 py-2 focus:ring-2 focus:ring-brand-blue outline-none"
                      />
                    </div>
                  </div>

                  <form onSubmit={handleAddInvoice} className="p-8 space-y-12 text-left">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                      <div className="space-y-8">
                        <div className="flex items-center gap-3 text-sm font-bold text-brand-blue uppercase tracking-[0.2em]">
                          <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-xs">01</div>
                          Empfänger & Termine
                        </div>
                        <div className="grid grid-cols-1 gap-6">
                          {/* Client Selection/Input Mode Toggle */}
                          <div className="space-y-4">
                            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Kunden-Quelltyp</label>
                            <div className="grid grid-cols-2 gap-3 p-1.5 bg-slate-100 rounded-2xl border border-slate-200">
                              <button
                                type="button"
                                onClick={() => {
                                  setInvoiceForm({ ...invoiceForm, customClientMode: false });
                                }}
                                className={`py-2 text-xs font-bold rounded-xl transition-all ${!invoiceForm.customClientMode ? 'bg-white text-brand-blue shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-800'}`}
                              >
                                Registrierter Kunde
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setInvoiceForm({ ...invoiceForm, customClientMode: true });
                                  setSelectedClient(null);
                                }}
                                className={`py-2 text-xs font-bold rounded-xl transition-all ${invoiceForm.customClientMode ? 'bg-white text-brand-blue shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-800'}`}
                              >
                                Manuelle Eingabe
                              </button>
                            </div>
                          </div>

                          {!invoiceForm.customClientMode ? (
                            <div className="space-y-2.5">
                              <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Kunden auswählen *</label>
                              <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <select 
                                  required={!invoiceForm.customClientMode}
                                  value={selectedClient?.id || ''}
                                  onChange={(e) => setSelectedClient(clients.find(c => c.id === e.target.value))}
                                  className="w-full bg-slate-100/50 border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all appearance-none cursor-pointer"
                                >
                                  <option value="">Bitte wählen...</option>
                                  {clients.map(c => <option key={c.id} value={c.id}>{c.name} ({c.client_number})</option>)}
                                </select>
                                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-5 border border-slate-100 p-6 bg-slate-50/20 rounded-2xl">
                              <div className="space-y-2.5">
                                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Kundenname *</label>
                                <div className="relative">
                                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                  <input 
                                    required={invoiceForm.customClientMode}
                                    type="text"
                                    value={invoiceForm.clientName}
                                    onChange={e => setInvoiceForm({...invoiceForm, clientName: e.target.value})}
                                    className="w-full bg-slate-100/50 border border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                                    placeholder="z.B. Schmidt Gebäudeservice GmbH"
                                  />
                                </div>
                              </div>
                              
                              <div className="space-y-2.5">
                                <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Adresse</label>
                                <div className="relative">
                                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                  <input 
                                    type="text"
                                    value={invoiceForm.clientAddress}
                                    onChange={e => setInvoiceForm({...invoiceForm, clientAddress: e.target.value})}
                                    className="w-full bg-slate-100/50 border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                                    placeholder="z.B. Hauptstraße 22, 10115 Berlin"
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2.5">
                                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Kundennummer</label>
                                  <input 
                                    type="text"
                                    value={invoiceForm.clientNumber}
                                    onChange={e => setInvoiceForm({...invoiceForm, clientNumber: e.target.value})}
                                    className="w-full bg-slate-100/50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                                    placeholder="z.B. KD-99"
                                  />
                                </div>

                                <div className="space-y-2.5">
                                  <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">E-Mail</label>
                                  <input 
                                    type="email"
                                    value={invoiceForm.clientEmail}
                                    onChange={e => setInvoiceForm({...invoiceForm, clientEmail: e.target.value})}
                                    className="w-full bg-slate-100/50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                                    placeholder="z.B. kunde@email.de"
                                  />
                                </div>
                              </div>
                            </div>
                          )}
                          <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2.5">
                              <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Ausstellungsdatum</label>
                              <div className="relative">
                                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input 
                                  required
                                  type="date" 
                                  value={invoiceForm.date}
                                  onChange={e => setInvoiceForm({...invoiceForm, date: e.target.value})}
                                  className="w-full bg-slate-50 border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                                />
                              </div>
                            </div>
                            <div className="space-y-2.5">
                              <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Fälligkeitsdatum</label>
                              <div className="relative">
                                <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <input 
                                  required
                                  type="date" 
                                  value={invoiceForm.dueDate}
                                  onChange={e => setInvoiceForm({...invoiceForm, dueDate: e.target.value})}
                                  className="w-full bg-slate-50 border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-8">
                        <div className="flex items-center gap-3 text-sm font-bold text-brand-blue uppercase tracking-[0.2em]">
                          <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-xs">02</div>
                          Präferenzen
                        </div>
                        <div className="space-y-6">
                          <div className="p-6 bg-blue-50/50 rounded-2xl border border-blue-100 flex items-center justify-between group cursor-pointer" 
                               onClick={() => setInvoiceForm({ ...invoiceForm, isVatExempt: !invoiceForm.isVatExempt })}>
                            <div className="flex items-center gap-4">
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${invoiceForm.isVatExempt ? 'bg-brand-blue text-white shadow-lg shadow-blue-200' : 'bg-white text-slate-400'}`}>
                                <FileCheck size={20} />
                              </div>
                              <div>
                                <p className="text-sm font-bold text-slate-900 leading-none">Reverse-Charge (§ 13b UStG)</p>
                                <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-wider font-bold">Aktivieren für Rechnungen ohne MwSt. Ausweis</p>
                              </div>
                            </div>
                            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${invoiceForm.isVatExempt ? 'bg-brand-blue border-brand-blue' : 'border-slate-200'}`}>
                              {invoiceForm.isVatExempt && <Check size={14} className="text-white" />}
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2.5">
                              <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Status der Zahlung</label>
                              <div className="relative">
                                <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                <select 
                                  value={invoiceForm.status}
                                  onChange={e => setInvoiceForm({...invoiceForm, status: e.target.value})}
                                  className="w-full bg-slate-50 border-slate-100 rounded-2xl pl-12 pr-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all appearance-none cursor-pointer h-[54px]"
                                >
                                  <option value="pending">Offen (Pending)</option>
                                  <option value="paid">Bezahlt (Paid)</option>
                                  <option value="cancelled">Storniert (Cancelled)</option>
                                </select>
                                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
                              </div>
                            </div>
                            <div className="space-y-2.5">
                              <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Rabatt Gewähren</label>
                              <div className="flex gap-2">
                                <input 
                                  type="number"
                                  step="0.01"
                                  value={invoiceForm.discount}
                                  onChange={e => setInvoiceForm({...invoiceForm, discount: parseFloat(e.target.value) || 0})}
                                  className="w-full bg-slate-50 border-slate-100 rounded-2xl px-4 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all outline-none"
                                  placeholder="0.00"
                                />
                                <select
                                  value={invoiceForm.discountType}
                                  onChange={e => setInvoiceForm({...invoiceForm, discountType: e.target.value as 'fixed' | 'percent'})}
                                  className="bg-slate-100 text-slate-600 font-bold border-none rounded-2xl px-4 py-4 text-sm focus:ring-2 focus:ring-brand-blue"
                                >
                                  <option value="fixed">€</option>
                                  <option value="percent">%</option>
                                </select>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-8">
                      <div className="flex justify-between items-center bg-slate-50/50 p-6 rounded-2xl border border-slate-100">
                        <div className="flex items-center gap-3 text-sm font-bold text-brand-blue uppercase tracking-[0.2em]">
                          <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-xs">03</div>
                          Leistungen & Positionen
                        </div>
                        <button 
                          type="button"
                          onClick={() => setInvoiceForm({
                            ...invoiceForm, 
                            items: [...invoiceForm.items, { art_nr: `A${String(invoiceForm.items.length + 1).padStart(2, '0')}`, description: '', quantity: 1, einheit: 'Std.', unitPrice: 0, discount: 0, total: 0 }]
                          })}
                          className="flex items-center gap-2 text-xs font-bold text-brand-blue bg-white px-5 py-2.5 rounded-xl border border-blue-100 hover:bg-blue-50 transition-all shadow-sm"
                        >
                          <Plus size={16} /> Position hinzufügen
                        </button>
                      </div>

                      <div className="space-y-4">
                        {invoiceForm.items.map((item: any, idx: number) => (
                          <div key={idx} className="flex flex-col md:grid md:grid-cols-12 gap-4 items-end p-6 bg-slate-50/30 rounded-2xl border border-slate-100 animate-in fade-in duration-300">
                            
                            {/* Art.-Nr. */}
                            <div className="w-full md:col-span-1.5 space-y-2">
                              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">Art.-Nr.</label>
                              <input 
                                type="text"
                                value={item.art_nr || item.artNr || ''}
                                onChange={e => {
                                  const newItems = [...invoiceForm.items];
                                  newItems[idx].art_nr = e.target.value;
                                  setInvoiceForm({...invoiceForm, items: newItems});
                                }}
                                className="w-full bg-white border-slate-100 rounded-xl px-3 py-3 text-xs focus:ring-2 focus:ring-brand-blue font-bold text-slate-700"
                                placeholder="A01"
                              />
                            </div>

                            {/* Bezeichnung / Beschreibung */}
                            <div className="w-full md:col-span-3.5 space-y-2">
                              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Beschreibung der Leistung</label>
                              <input 
                                type="text"
                                value={item.description || item.name || ''}
                                onChange={e => {
                                  const newItems = [...invoiceForm.items];
                                  newItems[idx].description = e.target.value;
                                  setInvoiceForm({...invoiceForm, items: newItems});
                                }}
                                className="w-full bg-white border-slate-100 rounded-xl px-3 py-3 text-xs focus:ring-2 focus:ring-brand-blue"
                                placeholder="Servicebeschreibung..."
                              />
                            </div>

                            {/* Menge */}
                            <div className="w-full md:col-span-1 space-y-2">
                              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider text-center block">Menge</label>
                              <input 
                                type="number"
                                step="any"
                                value={item.quantity}
                                onChange={e => {
                                  const newItems = [...invoiceForm.items];
                                  const val = parseFloat(e.target.value) || 0;
                                  newItems[idx].quantity = val;
                                  newItems[idx].total = val * (newItems[idx].unitPrice || 0) * (1 - ((newItems[idx].discount || 0) / 100));
                                  setInvoiceForm({...invoiceForm, items: newItems});
                                }}
                                className="w-full bg-white border-slate-100 rounded-xl px-2 py-3 text-xs text-center font-bold focus:ring-2 focus:ring-brand-blue"
                              />
                            </div>

                            {/* Einheit */}
                            <div className="w-full md:col-span-1 space-y-2">
                              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider text-center block">Einheit</label>
                              <input 
                                type="text"
                                value={item.einheit || item.unit || 'Std.'}
                                onChange={e => {
                                  const newItems = [...invoiceForm.items];
                                  newItems[idx].einheit = e.target.value;
                                  setInvoiceForm({...invoiceForm, items: newItems});
                                }}
                                className="w-full bg-white border-slate-100 rounded-xl px-2 py-3 text-xs text-center font-bold focus:ring-2 focus:ring-brand-blue"
                                placeholder="Std."
                              />
                            </div>

                            {/* Preis */}
                            <div className="w-full md:col-span-1.5 space-y-2">
                              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider text-center block">Preis (€)</label>
                              <input 
                                type="number"
                                step="0.01"
                                value={item.unitPrice || item.unit_price || 0}
                                onChange={e => {
                                  const newItems = [...invoiceForm.items];
                                  const val = parseFloat(e.target.value) || 0;
                                  newItems[idx].unitPrice = val;
                                  newItems[idx].total = val * (newItems[idx].quantity || 0) * (1 - ((newItems[idx].discount || 0) / 100));
                                  setInvoiceForm({...invoiceForm, items: newItems});
                                }}
                                className="w-full bg-white border-slate-100 rounded-xl px-2 py-3 text-xs text-center font-extrabold text-brand-blue focus:ring-2 focus:ring-brand-blue"
                              />
                            </div>

                            {/* Rabatt (%) */}
                            <div className="w-full md:col-span-1 space-y-2">
                              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider text-center block">Rabatt %</label>
                              <input 
                                type="number"
                                step="0.1"
                                min="0"
                                max="100"
                                value={item.discount || item.discountPercent || 0}
                                onChange={e => {
                                  const newItems = [...invoiceForm.items];
                                  const val = parseFloat(e.target.value) || 0;
                                  newItems[idx].discount = val;
                                  newItems[idx].total = (newItems[idx].quantity || 0) * (newItems[idx].unitPrice || 0) * (1 - (val / 100));
                                  setInvoiceForm({...invoiceForm, items: newItems});
                                }}
                                className="w-full bg-white border-slate-100 rounded-xl px-2 py-3 text-xs text-center font-bold text-amber-600 focus:ring-2 focus:ring-brand-blue"
                                placeholder="0"
                              />
                            </div>

                            {/* Gesamt */}
                            <div className="w-full md:col-span-1.5 space-y-2 text-right">
                              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Gesamt</label>
                              <div className="bg-slate-100 rounded-xl px-2 py-3 text-[11px] font-black text-slate-700 h-[42px] flex items-center justify-end">
                                {(((item.quantity || 0) * (item.unitPrice || item.unit_price || 0)) * (1 - ((item.discount || item.discountPercent || 0) / 100))).toFixed(2)}€
                              </div>
                            </div>

                            {/* Delete Action */}
                            <div className="md:col-span-1 flex justify-end">
                              <button 
                                type="button"
                                onClick={() => {
                                  const newItems = [...invoiceForm.items];
                                  newItems.splice(idx, 1);
                                  setInvoiceForm({...invoiceForm, items: newItems});
                                }}
                                className="p-2.5 text-red-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                              >
                                <Trash2 size={18} />
                              </button>
                            </div>

                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                      <div className="space-y-8">
                        <div className="flex items-center gap-3 text-sm font-bold text-brand-blue uppercase tracking-[0.2em]">
                          <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-xs">04</div>
                          Zusatzinformationen & Steuer
                        </div>
                        <div className="space-y-6">
                          <div className="space-y-2.5">
                            <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Anmerkungen & Bedingungen</label>
                            <textarea 
                              value={invoiceForm.notes}
                              onChange={e => setInvoiceForm({...invoiceForm, notes: e.target.value})}
                              className="w-full bg-slate-50 border-slate-100 rounded-3xl px-6 py-5 text-sm focus:ring-2 focus:ring-brand-blue outline-none h-32 resize-none"
                              placeholder="Zahlungsbedingungen, Bankverbindung oder Dankesgruß..."
                            />
                          </div>

                          <div className="p-6 bg-blue-50/30 rounded-3xl border border-blue-100/50 space-y-4">
                            <div className="space-y-2.5">
                              <label className="text-[10px] font-extrabold text-brand-blue uppercase tracking-widest ml-1">Steuerhinweis-Vorlage</label>
                              <select 
                                className="w-full bg-white border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all outline-none"
                                value={Object.values(TAX_NOTES).includes(invoiceForm.taxNote) ? invoiceForm.taxNote : 'custom'}
                                onChange={(e) => {
                                  if (e.target.value !== 'custom') {
                                    setInvoiceForm({ ...invoiceForm, taxNote: e.target.value });
                                  }
                                }}
                              >
                                <option value={TAX_NOTES.standard}>Standard (zzgl. MwSt.)</option>
                                <option value={TAX_NOTES.reverse_charge}>Reverse-Charge (§ 13b)</option>
                                <option value={TAX_NOTES.small_business}>Kleinunternehmer (§ 19)</option>
                                <option value="custom">Individueller Text...</option>
                              </select>
                            </div>
                            <div className="space-y-2.5">
                              <label className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest ml-1">Vorschau Steuerhinweis (PDF)</label>
                              <textarea 
                                value={invoiceForm.taxNote}
                                onChange={e => setInvoiceForm({...invoiceForm, taxNote: e.target.value})}
                                className="w-full bg-white border-slate-100 rounded-2xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue outline-none h-20 resize-none font-mono text-xs"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="bg-brand-dark rounded-3xl p-10 text-white relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-blue/10 rounded-full blur-3xl -mr-32 -mt-32 transition-all group-hover:bg-brand-blue/20" />
                        
                        <div className="relative z-10 space-y-8">
                          <div className="flex justify-between items-center border-b border-white/10 pb-6">
                            <h4 className="text-xs font-bold text-brand-blue uppercase tracking-[0.3em]">Zahlungsübersicht</h4>
                            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Währung in EURO (€)</span>
                          </div>

                          <div className="space-y-4">
                            <div className="flex justify-between items-center group/item">
                              <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest group-hover/item:text-slate-300 transition-colors">Zwischensumme (Brutto)</span>
                              <span className="text-xl font-bold font-mono">
                                {calculateInvoiceTotals(invoiceForm.items, invoiceForm.isVatExempt, invoiceForm.discount, invoiceForm.discountType).subtotal.toFixed(2)}€
                              </span>
                            </div>
                            {invoiceForm.discount > 0 && (
                              <div className="flex justify-between items-center text-red-400 group/item">
                                <span className="text-[10px] font-extrabold uppercase tracking-widest opacity-80 group-hover/item:opacity-100 transition-opacity">
                                  Rabatt Abzug {invoiceForm.discountType === 'percent' ? `(${invoiceForm.discount}%)` : ''}
                                </span>
                                <span className="text-xl font-bold font-mono">
                                  -{calculateInvoiceTotals(invoiceForm.items, invoiceForm.isVatExempt, invoiceForm.discount, invoiceForm.discountType).discount.toFixed(2)}€
                                </span>
                              </div>
                            )}
                            <div className="flex justify-between items-center group/item border-t border-white/5 pt-4">
                              <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest group-hover/item:text-slate-300 transition-colors">Nettobetrag</span>
                              <span className="text-xl font-bold font-mono">
                                {calculateInvoiceTotals(invoiceForm.items, invoiceForm.isVatExempt, invoiceForm.discount, invoiceForm.discountType).netAmount.toFixed(2)}€
                              </span>
                            </div>
                            {!invoiceForm.isVatExempt && (
                              <div className="flex justify-between items-center text-slate-400 group/item">
                                <span className="text-[10px] font-extrabold uppercase tracking-widest opacity-80 group-hover/item:opacity-100 transition-opacity">MwSt. (19%)</span>
                                <span className="text-xl font-bold font-mono">
                                  {calculateInvoiceTotals(invoiceForm.items, invoiceForm.isVatExempt, invoiceForm.discount, invoiceForm.discountType).vatTotal.toFixed(2)}€
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="pt-8 border-t border-white/10 flex justify-between items-end group/total">
                            <div>
                              <p className="text-[10px] font-extrabold text-brand-blue uppercase tracking-widest leading-none">Auszuzahlende</p>
                              <p className="text-2xl font-black text-white mt-1 uppercase tracking-tight">Gesamtsumme</p>
                            </div>
                            <span className="text-5xl font-black font-mono text-brand-blue group-hover/total:scale-110 transition-transform duration-500 origin-right">
                              {calculateInvoiceTotals(invoiceForm.items, invoiceForm.isVatExempt, invoiceForm.discount, invoiceForm.discountType).amount.toFixed(2)}€
                            </span>
                          </div>
                          <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest text-right mt-4 italic">
                            {invoiceForm.isVatExempt ? "* Reverse-Charge Leistung gemäß § 13b UStG" : "* Inklusive der gesetzlichen Mehrwertsteuer von 19%"}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-8">
                      <button 
                        type="submit"
                        className="bg-brand-blue text-white px-12 py-5 rounded-[1.8rem] font-black hover:bg-blue-700 transition-all shadow-2xl shadow-blue-500/30 flex items-center gap-4 group active:scale-95 duration-200"
                      >
                        <Save size={24} className="group-hover:translate-y-[-2px] transition-transform" />
                        <span className="text-lg tracking-tight">Rechnung finalisieren & archivieren</span>
                      </button>
                    </div>
                  </form>
                </div>

                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden text-left">
                  <div className="p-10 border-b border-slate-100 bg-slate-50/20 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                      <h2 className="font-display text-2xl font-bold text-brand-dark tracking-tight">
                        {activeTab === 'invoices' && 'DKB Bank Rechnungsarchiv'}
                        {activeTab === 'invoices_private' && 'Pessoal Rechnungsarchiv'}
                        {activeTab === 'invoices_klarna' && 'Klarna Rechnungsarchiv'}
                        {activeTab === 'invoices_wise' && 'Wise Rechnungsarchiv'}
                        {activeTab === 'invoices_wise_adelma' && 'Wise Adelma Rechnungsarchiv'}
                      </h2>
                      <p className="text-xs text-slate-500 mt-2 uppercase tracking-wider font-bold">Verwaltung und Nachverfolgung aller ausgestellten Belege</p>
                    </div>
                    <div className="flex items-center gap-3 bg-white border border-slate-100 px-5 py-3 rounded-2xl shadow-sm self-start">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-brand-blue">
                        <Receipt size={20} />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest leading-none">Datensätze</p>
                        <p className="text-lg font-mono font-extrabold text-brand-blue mt-1 leading-none">
                          {invoices.filter(inv => {
                            const type = activeTab === 'invoices_klarna' ? 'klarna' : (activeTab === 'invoices_wise' ? 'wise' : (activeTab === 'invoices_wise_adelma' ? 'wise_adelma' : (activeTab === 'invoices_private' ? 'private' : 'standard')));
                            return inv.payment_type === type;
                          }).length}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="overflow-x-auto">
                    <div className="table-responsive">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-slate-50 text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                            <th className="px-10 py-6">Rechnung</th>
                          <th className="px-10 py-6">Empfänger</th>
                          <th className="px-10 py-6">Datum</th>
                          <th className="px-10 py-6">Volumen</th>
                          <th className="px-10 py-6">Status</th>
                          <th className="px-10 py-6 text-right">Aktionen</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {invoices
                          .filter(inv => {
                            const type = activeTab === 'invoices_klarna' ? 'klarna' : (activeTab === 'invoices_wise' ? 'wise' : (activeTab === 'invoices_wise_adelma' ? 'wise_adelma' : (activeTab === 'invoices_private' ? 'private' : 'standard')));
                            return inv.payment_type === type;
                          })
                          .map(inv => (
                          <tr key={inv.id} className="hover:bg-slate-50/50 transition-all group">
                            <td className="px-10 py-7">
                              <span className="font-mono font-bold text-brand-blue tracking-tighter bg-blue-50 px-4 py-2 rounded-lg border border-blue-100">
                                {inv.invoice_number}
                              </span>
                            </td>
                            <td className="px-10 py-7 font-bold text-slate-900 text-base">{inv.client_name}</td>
                            <td className="px-10 py-7">
                              <div className="text-sm font-bold text-slate-600 flex items-center gap-2">
                                <Calendar size={14} className="text-brand-blue opacity-50" />
                                {new Date(inv.date).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                              </div>
                            </td>
                            <td className="px-10 py-7">
                              <div className="text-lg font-black text-slate-900 tracking-tight">
                                {inv.amount.toFixed(2)}€
                              </div>
                            </td>
                            <td className="px-10 py-7">
                              <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all ${
                                inv.status === 'paid' 
                                  ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                                  : inv.status === 'cancelled'
                                    ? 'bg-slate-50 text-slate-400 border-slate-100'
                                    : 'bg-amber-50 text-amber-600 border-amber-100'
                              }`}>
                                <div className={`w-1.5 h-1.5 rounded-full ${inv.status === 'paid' ? 'bg-emerald-500' : inv.status === 'cancelled' ? 'bg-slate-300' : 'bg-amber-500'} animate-pulse`} />
                                {inv.status === 'paid' ? 'Bezahlt' : inv.status === 'cancelled' ? 'Storniert' : 'Ausstehend'}
                              </span>
                            </td>
                            <td className="px-10 py-7 text-right">
                              <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                  onClick={() => {
                                    setInvoiceForm({
                                      id: inv.id,
                                      invoiceNumber: inv.invoice_number,
                                      date: inv.date,
                                      dueDate: inv.due_date,
                                      status: inv.status,
                                      notes: inv.notes,
                                      taxNote: inv.taxNote || TAX_NOTES.standard,
                                      isVatExempt: inv.is_vat_exempt,
                                      discount: inv.raw_discount || inv.discount || 0,
                                      discountType: inv.discount_type || 'fixed',
                                      items: inv.items || [],
                                      customClientMode: !inv.client_id,
                                      clientName: inv.client_name || '',
                                      clientAddress: inv.client_address || '',
                                      clientNumber: inv.client_number || '',
                                      clientEmail: inv.client_email || ''
                                    });
                                    // Try to find and set the client
                                    const client = inv.client_id ? clients.find(c => c.id === inv.client_id) : null;
                                    if (client) {
                                      setSelectedClient(client);
                                    } else {
                                      setSelectedClient(null);
                                    }
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                  }}
                                  className="p-3 text-brand-blue hover:bg-white rounded-xl transition-all shadow-sm border border-slate-100 hover:border-brand-blue/30"
                                  title="Bearbeiten"
                                >
                                  <Edit size={20} />
                                </button>
                                <button 
                                  onClick={async () => {
                                    const client = inv.client_id ? clients.find(c => c.id === inv.client_id) : null;
                                    await handleDownloadInvoicePDF({
                                      ...inv,
                                      client_name: client ? client.name : (inv.client_name || inv.clientName || 'Kunde'),
                                      client_address: client ? client.address : (inv.client_address || inv.clientAddress || ''),
                                      client_number: client ? client.client_number : (inv.client_number || inv.clientNumber || 'KD-19'),
                                      client_email: client ? client.email : (inv.client_email || inv.clientEmail || ''),
                                      discount: inv.discount || 0,
                                      net_amount: inv.net_amount || inv.amount,
                                      vat_total: inv.vat_total || 0,
                                      payment_type: inv.payment_type || 'standard'
                                    }, true);
                                  }}
                                  className="p-3 text-emerald-500 hover:bg-white hover:text-emerald-600 rounded-xl transition-all shadow-sm border border-slate-100 hover:border-emerald-200 mr-2"
                                  title="E-Mail & Beleg an Kunden senden"
                                >
                                  <Send size={20} />
                                </button>
                                {['wise', 'klarna', 'standard'].includes(inv.payment_type || 'standard') ? (
                                  <>
                                    <button 
                                      onClick={() => handleShowQrCode(inv)}
                                      className="p-3 text-indigo-600 hover:bg-white rounded-xl transition-all shadow-sm border border-slate-100 hover:border-indigo-300"
                                      title="QR-Code anzeigen"
                                    >
                                      <QrCode size={20} />
                                    </button>
                                    <button 
                                      onClick={() => handleDownloadQrCode(inv)}
                                      className="p-3 text-amber-500 hover:bg-white rounded-xl transition-all shadow-sm border border-slate-100 hover:border-amber-300"
                                      title="QR-Code herunterladen"
                                    >
                                      <Download size={20} className="stroke-[2.5]" />
                                    </button>
                                    <button 
                                      onClick={() => handleDownloadInvoicePDF(inv)}
                                      className="p-3 text-emerald-600 hover:bg-white rounded-xl transition-all shadow-sm border border-slate-100 hover:border-emerald-300"
                                      title="QR-Code im PDF einfügen"
                                    >
                                      <FileCheck size={20} />
                                    </button>
                                  </>
                                ) : (
                                  <button 
                                    onClick={() => handleDownloadInvoicePDF(inv)}
                                    className="p-3 text-brand-blue hover:bg-white rounded-xl transition-all shadow-sm border border-slate-100 hover:border-brand-blue/30"
                                    title="Beleg herunterladen"
                                  >
                                    <Download size={20} />
                                  </button>
                                )}
                                <button 
                                  onClick={() => handleDeleteInvoice(inv.id)}
                                  className="p-3 text-red-300 hover:text-red-500 hover:bg-white rounded-xl transition-all shadow-sm border border-slate-100 hover:border-red-200"
                                  title="Löschen"
                                >
                                  <Trash2 size={20} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

            {activeTab === 'reports' && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 text-left">
                <form onSubmit={handleCreateReport} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-10">
                  <div className="flex items-center gap-6 mb-10 border-b border-slate-50 pb-8">
                    <div className="w-16 h-16 bg-brand-blue/5 text-brand-blue rounded-2xl flex items-center justify-center shadow-inner">
                      <BarChart3 size={32} />
                    </div>
                    <div>
                      <h2 className="font-display text-2xl font-bold text-slate-900">Reinigungsbericht erstellen</h2>
                      <p className="text-sm text-slate-500">Qualitätssicherung & Dokumentation</p>
                    </div>
                  </div>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Kunde</label>
                        <div className="relative">
                          <Users className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                          <select 
                            required
                            value={selectedClient?.id || ''}
                            onChange={(e) => setSelectedClient(clients.find(c => c.id === e.target.value))}
                            className="w-full bg-slate-50 border-slate-100 rounded-2xl pl-12 pr-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                          >
                            <option value="">Bitte wählen...</option>
                            {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                          </select>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Zugehöriger Termin (Optional)</label>
                        <div className="relative">
                          <Calendar className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                          <select 
                            value={reportForm.appointmentId}
                            onChange={e => {
                              const app = appointments.find(a => a.id === e.target.value);
                              setReportForm({...reportForm, appointmentId: e.target.value});
                              if (app && app.client_id) {
                                const client = clients.find(c => c.id === app.client_id);
                                if (client) setSelectedClient(client);
                              }
                            }}
                            className="w-full bg-slate-50 border-slate-100 rounded-2xl pl-12 pr-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                          >
                            <option value="">{appointments.length === 0 ? 'Keine Termine verfügbar' : 'Ohne Termin / Bitte wählen...'}</option>
                            {(() => {
                              const filtered = appointments.filter(a => 
                                !selectedClient || 
                                a.client_id === selectedClient.id || 
                                !a.client_id ||
                                (a.client_email && selectedClient.email && a.client_email.toLowerCase() === selectedClient.email.toLowerCase())
                              );
                              const displayAppointments = filtered.length > 0 ? filtered : appointments;
                              return displayAppointments.map(a => (
                                <option key={a.id} value={a.id}>
                                  {new Date(a.date).toLocaleDateString()} - {a.client_name || a.client_name_db || 'Gast'} ({a.package_id})
                                </option>
                              ));
                            })()}
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div className="flex items-center justify-between border-b border-slate-50 pb-4">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-3">
                          <span className="w-8 h-8 bg-blue-50 text-brand-blue rounded-lg flex items-center justify-center shrink-0">
                            <ListChecks size={16} />
                          </span>
                          Checkliste
                        </label>
                        <span className="text-[10px] font-bold text-slate-400 bg-slate-50 px-3 py-1 rounded-full uppercase tracking-tighter">Qualitätssicherung</span>
                      </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {reportForm.checklist.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-4 p-5 bg-slate-50/50 border border-slate-100 rounded-2xl hover:bg-white hover:shadow-sm transition-all group font-sans text-left">
                          <input 
                            type="checkbox" 
                            checked={item.completed}
                            onChange={e => {
                              const newChecklist = [...reportForm.checklist];
                              newChecklist[idx].completed = e.target.checked;
                              setReportForm({...reportForm, checklist: newChecklist});
                            }}
                            className="w-6 h-6 rounded-lg border-slate-200 text-brand-blue focus:ring-brand-blue transition-all cursor-pointer"
                          />
                          <input 
                            type="text" 
                            value={item.name}
                            onChange={e => {
                              const newChecklist = [...reportForm.checklist];
                              newChecklist[idx].name = e.target.value;
                              setReportForm({...reportForm, checklist: newChecklist});
                            }}
                            className="bg-transparent border-none p-0 text-sm font-semibold text-slate-700 focus:ring-0 w-full"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                    <div className="space-y-6">
                      <div className="flex items-center justify-between border-b border-slate-50 pb-4">
                        <label className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-3">
                          <span className="w-8 h-8 bg-indigo-50 text-indigo-500 rounded-lg flex items-center justify-center shrink-0">
                            <ImageIcon size={16} />
                          </span>
                          Dokumentation
                        </label>
                        <button 
                          type="button"
                          onClick={() => setReportForm({...reportForm, media: [...reportForm.media, { file: null, description: '', comparison_type: 'before' }]})}
                        >
                          <Plus size={12} /> Medium hinzufügen
                        </button>
                      </div>
                      <div className="grid grid-cols-1 gap-6">
                        {reportForm.media.map((item, idx) => (
                          <div key={idx} className="p-8 bg-slate-50/30 border border-slate-100 rounded-[2rem] space-y-6 relative group animate-in zoom-in-95 duration-300 font-sans text-left">
                            <div className="flex justify-between items-center">
                              <span className="text-[10px] font-bold text-brand-blue uppercase tracking-[0.2em]">Eintrag #{idx + 1}</span>
                              <button 
                                type="button"
                                onClick={() => {
                                  const newMedia = [...reportForm.media];
                                  newMedia.splice(idx, 1);
                                  setReportForm({...reportForm, media: newMedia});
                                }}
                                className="w-8 h-8 flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-all"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                              <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Medium</label>
                                <div className="relative">
                                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-200 rounded-2xl hover:border-brand-blue hover:bg-blue-50 transition-all cursor-pointer group/upload">
                                    <Upload size={20} className="text-slate-300 group-hover:text-brand-blue transition-colors mb-2" />
                                    <p className="text-[10px] text-slate-400 font-bold uppercase">Datei wählen</p>
                                    <input 
                                      type="file" 
                                      accept="image/*,video/*"
                                      onChange={e => {
                                        const file = e.target.files?.[0] || null;
                                        const newMedia = [...reportForm.media];
                                        newMedia[idx].file = file;
                                        setReportForm({...reportForm, media: newMedia});
                                      }}
                                      className="hidden"
                                    />
                                  </label>
                                  {item.file && <p className="mt-2 text-[10px] text-emerald-600 font-bold truncate">✓ {item.file.name}</p>}
                                </div>
                              </div>
                              <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Zeitpunkt</label>
                                <select 
                                  value={item.comparison_type}
                                  onChange={e => {
                                    const newMedia = [...reportForm.media];
                                    newMedia[idx].comparison_type = e.target.value as 'before' | 'after';
                                    setReportForm({...reportForm, media: newMedia});
                                  }}
                                  className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                                >
                                  <option value="before">Vorher (Before)</option>
                                  <option value="after">Nachher (After)</option>
                                </select>
                              </div>
                              <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Anmerkung</label>
                                <textarea 
                                  value={item.description}
                                  onChange={e => {
                                    const newMedia = [...reportForm.media];
                                    newMedia[idx].description = e.target.value;
                                    setReportForm({...reportForm, media: newMedia});
                                  }}
                                  className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue h-[132px] resize-none"
                                  placeholder="Details zur Leistung..."
                                />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Abschlussbemerkung</label>
                      <textarea 
                        value={reportForm.notes}
                        onChange={e => setReportForm({...reportForm, notes: e.target.value})}
                        className="w-full bg-slate-50 border-slate-100 rounded-3xl px-6 py-4 text-sm focus:ring-2 focus:ring-brand-blue h-32 resize-none font-sans"
                        placeholder="Zusammenfassung oder besondere Hinweise für den Kunden..."
                      />
                    </div>

                    <div className="pt-10 border-t border-slate-100 flex flex-col md:flex-row gap-4 justify-end">
                      <button 
                        type="button"
                        onClick={() => setReportForm({...reportForm, checklist: [...reportForm.checklist, { name: 'Zusätzlicher Checkpoint', completed: false }]})}
                        className="bg-slate-100 text-slate-600 px-8 py-4 rounded-2xl font-bold hover:bg-slate-200 transition-all text-sm"
                      >
                        Checkpoint hinzufügen
                      </button>
                      <button 
                        type="submit"
                        disabled={isUploading}
                        className="bg-brand-blue text-white px-10 py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2 shadow-xl shadow-blue-100 disabled:opacity-50"
                      >
                        {isUploading ? <RotateCw className="animate-spin" /> : <FilePlus size={20} />}
                        Bericht finalisieren
                      </button>
                    </div>
                  </form>

                <div className="mt-16 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                  <div className="p-8 border-b border-slate-100">
                    <h2 className="font-display text-xl font-bold">Bestehende Berichte</h2>
                  </div>
                  <div className="overflow-x-auto">
                    <div className="table-responsive">
                      <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          <th className="px-8 py-4">Datum</th>
                          <th className="px-8 py-4">Kunde</th>
                          <th className="px-8 py-4">Termin</th>
                          <th className="px-8 py-4 text-right">Aktion</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {/* We need to fetch and store reports in state */}
                        {reports.map(report => (
                          <tr key={report.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-8 py-4">{new Date(report.created_at).toLocaleDateString()}</td>
                            <td className="px-8 py-4 font-bold">{report.client_name}</td>
                            <td className="px-8 py-4 text-slate-500">{new Date(report.appointment_date).toLocaleDateString()}</td>
                            <td className="px-8 py-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button 
                                  onClick={() => handleViewReport(report)}
                                  className="p-2 text-brand-blue hover:bg-blue-50 rounded-lg transition-colors"
                                  title="Ansehen"
                                >
                                  <Eye size={18} />
                                </button>
                                <button 
                                  onClick={async () => {
                                    if (!confirm('Bericht wirklich löschen?')) return;
                                    try {
                                      const res = await authFetch(`/api/admin/reports/${report.id}`, { method: 'DELETE' });
                                      if (res.ok) fetchReports();
                                    } catch (err) {
                                      console.error(err);
                                    }
                                  }}
                                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                  title="Löschen"
                                >
                                  <Trash2 size={18} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

            {activeTab === 'suppliers' && (
              <div className="space-y-8">
                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-8">
                  <h2 className="font-display text-2xl font-bold mb-8">Lieferant hinzufügen</h2>
                  <form onSubmit={async (e) => {
                    e.preventDefault();
                    const form = e.target as HTMLFormElement;
                    const formData = new FormData(form);
                    const data = Object.fromEntries(formData.entries());
                    try {
                      const res = await authFetch('/api/suppliers', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ ...data, status: 'active' })
                      });
                      if (res.ok) {
                        alert('Lieferant erfolgreich hinzugefügt!');
                        form.reset();
                        fetchData();
                      }
                    } catch (err) {
                      console.error(err);
                    }
                  }} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Name</label>
                      <input name="name" required type="text" className="w-full bg-slate-50 border-none rounded-xl px-4 py-3" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">E-Mail</label>
                      <input name="email" required type="email" className="w-full bg-slate-50 border-none rounded-xl px-4 py-3" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Telefon</label>
                      <input name="phone" type="text" className="w-full bg-slate-50 border-none rounded-xl px-4 py-3" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Kategorie</label>
                      <input name="category" type="text" className="w-full bg-slate-50 border-none rounded-xl px-4 py-3" placeholder="z.B. Reinigungsmittel" />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Adresse</label>
                      <input name="address" type="text" className="w-full bg-slate-50 border-none rounded-xl px-4 py-3" />
                    </div>
                    <div className="md:col-span-3">
                      <button type="submit" className="bg-brand-blue text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-700 transition-all">
                        Lieferant speichern
                      </button>
                    </div>
                  </form>
                </div>

                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                  <div className="p-8 border-b border-slate-100">
                    <h2 className="font-display text-xl font-bold">Lieferantenliste</h2>
                  </div>
                  <div className="overflow-x-auto">
                    <div className="table-responsive">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            <th className="px-8 py-4">Name</th>
                          <th className="px-8 py-4">Kategorie</th>
                          <th className="px-8 py-4">E-Mail</th>
                          <th className="px-8 py-4 text-right">Aktion</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {suppliers.map(sup => (
                          <tr key={sup.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-8 py-4 font-bold">{sup.name}</td>
                            <td className="px-8 py-4 text-slate-500">{sup.category}</td>
                            <td className="px-8 py-4 text-slate-500">{sup.email}</td>
                            <td className="px-8 py-4 text-right">
                              <div className="flex items-center justify-end gap-2">
                                <button 
                                  onClick={() => {
                                    setEditSupplierForm(sup);
                                    setIsEditingSupplier(true);
                                  }}
                                  className="p-2 text-slate-400 hover:text-brand-blue hover:bg-blue-50 rounded-lg transition-colors"
                                >
                                  <Edit size={18} />
                                </button>
                                <button 
                                  onClick={() => handleDeleteSupplier(sup.id)}
                                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                  <Trash2 size={18} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
        
        {/* Edit Client Modal */}
        <AnimatePresence>
          {isEditingClient && editClientForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden"
              >
                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                  <h2 className="font-display text-2xl font-bold flex items-center gap-2">
                    <Edit className="text-brand-blue" /> Kunde bearbeiten
                  </h2>
                  <button onClick={() => setIsEditingClient(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                    <X size={24} />
                  </button>
                </div>
                <form onSubmit={handleUpdateClient} className="p-8 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Name</label>
                      <input 
                        required
                        type="text" 
                        value={editClientForm.name}
                        onChange={e => setEditClientForm({...editClientForm, name: e.target.value})}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">E-Mail</label>
                      <input 
                        required
                        type="email" 
                        value={editClientForm.email}
                        onChange={e => setEditClientForm({...editClientForm, email: e.target.value})}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Telefon</label>
                      <input 
                        type="text" 
                        value={editClientForm.phone}
                        onChange={e => setEditClientForm({...editClientForm, phone: e.target.value})}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">KD-Nummer</label>
                      <input 
                        type="text" 
                        value={editClientForm.client_number}
                        onChange={e => setEditClientForm({...editClientForm, client_number: e.target.value})}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Adresse</label>
                      <input 
                        type="text" 
                        value={editClientForm.address}
                        onChange={e => setEditClientForm({...editClientForm, address: e.target.value})}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Typ</label>
                      <select 
                        value={editClientForm.client_type}
                        onChange={e => setEditClientForm({...editClientForm, client_type: e.target.value})}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                      >
                        <option value="private">Privat</option>
                        <option value="business">Gewerblich</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Status</label>
                      <select 
                        value={editClientForm.status}
                        onChange={e => setEditClientForm({...editClientForm, status: e.target.value})}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                      >
                        <option value="active">Aktiv</option>
                        <option value="inactive">Inaktiv</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex gap-4 pt-4">
                    <button 
                      type="submit"
                      className="flex-1 bg-brand-blue text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg"
                    >
                      Änderungen speichern
                    </button>
                    <button 
                      type="button"
                      onClick={() => setIsEditingClient(false)}
                      className="flex-1 bg-slate-100 text-slate-600 py-4 rounded-xl font-bold hover:bg-slate-200 transition-all"
                    >
                      Abbrechen
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Report View Modal */}
        <AnimatePresence>
          {viewingReport && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-[2.5rem] w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col"
              >
                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                  <div>
                    <h2 className="font-display text-2xl font-bold">Reinigungsbericht</h2>
                    <p className="text-slate-500 text-sm">
                      {new Date(viewingReport.appointment_date).toLocaleDateString('de-DE', { day: '2-digit', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                  <button onClick={() => setViewingReport(null)} className="p-2 hover:bg-white rounded-full transition-colors">
                    <X size={24} />
                  </button>
                </div>
                
                <div className="p-8 overflow-y-auto flex-1 space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                    <div>
                      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <CheckCircle2 size={18} className="text-brand-blue" /> Erledigte Aufgaben
                      </h3>
                      <div className="space-y-3">
                        {viewingReport.checklist?.map((item: any) => (
                          <div key={item.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center ${item.is_completed ? 'bg-green-500 text-white' : 'bg-slate-200 text-white'}`}>
                              <CheckCircle2 size={12} />
                            </div>
                            <span className={`text-sm ${item.is_completed ? 'text-slate-900 font-medium' : 'text-slate-400 line-through'}`}>
                              {item.task_name}
                            </span>
                          </div>
                        ))}
                      </div>
                      
                      {viewingReport.notes && (
                        <div className="mt-8 p-6 bg-blue-50/50 rounded-2xl border border-blue-100/50">
                          <p className="text-xs font-bold text-brand-blue uppercase tracking-widest mb-2">Anmerkungen</p>
                          <p className="text-sm text-slate-700 italic">"{viewingReport.notes}"</p>
                        </div>
                      )}
                    </div>
                    
                    <div>
                      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                        <Sparkles size={18} className="text-brand-blue" /> Fotodokumentation
                      </h3>
                      <div className="grid grid-cols-2 gap-4">
                        {viewingReport.gallery?.map((media: any) => (
                          <div key={media.id} className="aspect-video rounded-2xl overflow-hidden border border-slate-100 shadow-sm">
                            {media.media_type === 'video' ? (
                              <video src={media.media_url} className="w-full h-full object-cover" controls />
                            ) : (
                              <img src={media.media_url} alt="Dokumentation" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            )}
                          </div>
                        ))}
                        {(!viewingReport.gallery || viewingReport.gallery.length === 0) && (
                          <p className="text-slate-400 text-sm italic col-span-2 text-center py-8">Keine Fotos vorhanden.</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="p-8 border-t border-slate-100 bg-slate-50/50 flex justify-end">
                  <button 
                    onClick={() => setViewingReport(null)}
                    className="px-8 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-black transition-all"
                  >
                    Schließen
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Document Upload Modal */}
        <AnimatePresence>
          {docModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-[2.5rem] w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col"
              >
                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                  <div>
                    <h2 className="font-display text-2xl font-bold flex items-center gap-2">
                      <FileText className="text-brand-blue" /> Neues Dokument freigeben
                    </h2>
                    <p className="text-slate-500 text-sm mt-1">
                      Teilen Sie Verträge, Bescheinigungen, Berichte oder Hausunterlagen direkt mit Ihren Kunden.
                    </p>
                  </div>
                  <button 
                    onClick={() => setDocModalOpen(false)} 
                    className="p-2 hover:bg-slate-200 rounded-full transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleCustomDocumentSubmit} className="p-8 space-y-5">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Empfänger-Kunde *</label>
                    <select 
                      value={docClientId} 
                      onChange={(e) => setDocClientId(e.target.value)}
                      required
                      className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue"
                    >
                      <option value="">-- Kunden auswählen --</option>
                      {clients.map(c => (
                        <option key={c.id} value={c.id.toString()}>
                          [{c.client_number}] {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Dokument-Bezeichnung *</label>
                    <input 
                      type="text" 
                      placeholder="z.B. Reinigungsvertrag, Abnahmeprotokoll, Steuerbescheinigung..." 
                      value={docTitle}
                      onChange={(e) => setDocTitle(e.target.value)}
                      required
                      className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Beschreibung / Kommentare (optional)</label>
                    <textarea 
                      placeholder="Kommentar oder Notiz für Ihren Kunden eingeben..." 
                      rows={3}
                      value={docComment}
                      onChange={(e) => setDocComment(e.target.value)}
                      className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Datei auswählen *</label>
                    <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 bg-slate-50 hover:bg-slate-100/50 transition-all flex flex-col items-center justify-center gap-2 relative">
                      {docFile ? (
                        <div className="flex items-center gap-3 text-sm text-slate-800 font-medium">
                          <File size={24} className="text-brand-blue shrink-0" />
                          <div className="overflow-hidden">
                            <p className="truncate max-w-xs">{docFile.name}</p>
                            <p className="text-[10px] text-slate-400">{(docFile.size / 1024 / 1024).toFixed(2)} MB</p>
                          </div>
                          <button 
                            type="button" 
                            onClick={() => setDocFile(null)}
                            className="text-xs text-red-500 font-bold hover:underline pl-3 border-l border-slate-200"
                          >
                            Entfernen
                          </button>
                        </div>
                      ) : (
                        <>
                          <Upload className="text-slate-400" size={24} />
                          <p className="text-xs text-slate-500 text-center font-medium">Dokumentdatei hierher ziehen oder auf "Durchsuchen" klicken</p>
                          <input 
                            type="file" 
                            onChange={(e) => {
                              if (e.target.files?.[0]) setDocFile(e.target.files[0]);
                            }}
                            required
                            className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                          />
                        </>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 flex gap-4">
                    <button 
                      type="submit"
                      disabled={isUploading}
                      className="flex-1 bg-brand-blue text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isUploading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>Übertragen...</span>
                        </>
                      ) : (
                        <>
                          <Send size={16} />
                          <span>Senden & freigegen</span>
                        </>
                      )}
                    </button>
                    <button 
                      type="button"
                      onClick={() => setDocModalOpen(false)}
                      className="flex-1 bg-slate-100 text-slate-600 py-4 rounded-xl font-bold hover:bg-slate-200 transition-all text-center"
                    >
                      Abbrechen
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Customer Appointment Manual Creator/Editor Modal */}
        <AnimatePresence>
          {isCustAppModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-[2.5rem] w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col"
              >
                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                  <div>
                    <h2 className="font-display text-2xl font-bold flex items-center gap-2">
                      <Calendar className="text-brand-blue" />
                      {custAppModalAction === 'create' ? 'Neuen Kundentermin buchen' : 'Kundentermin bearbeiten'}
                    </h2>
                    <p className="text-slate-500 text-sm mt-1">
                      {custAppModalAction === 'create' 
                        ? 'Erfassen Sie einen neuen Reinigungstermin für einen Premium-Kunden.' 
                        : 'Passen Sie die Termindetails sowie den Status an.'}
                    </p>
                  </div>
                  <button 
                    onClick={() => setIsCustAppModalOpen(false)} 
                    className="p-2 hover:bg-slate-200 rounded-full transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleCustAppSave} className="p-8 space-y-5 max-h-[75vh] overflow-y-auto custom-scrollbar">
                  {/* Select Customer */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Kunde *</label>
                    <select
                      value={custAppFormClientId}
                      onChange={(e) => setCustAppFormClientId(e.target.value)}
                      required
                      disabled={custAppModalAction === 'edit'}
                      className="w-full bg-slate-50 disabled:opacity-65 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue"
                    >
                      <option value="">-- Premium-Kunde auswählen --</option>
                      {clients.map(c => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.email})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Service Type */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Reinigungsart *</label>
                    <select
                      value={custAppFormServiceType}
                      onChange={(e) => setCustAppFormServiceType(e.target.value)}
                      required
                      className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue"
                    >
                      <option value="Unterhaltsreinigung">Unterhaltsreinigung</option>
                      <option value="Grundreinigung">Grundreinigung</option>
                      <option value="Endreinigung nach Umzug">Endreinigung nach Umzug</option>
                      <option value="Fensterreinigung">Fensterreinigung</option>
                      <option value="Airbnb-Reinigung">Airbnb-Reinigung</option>
                      <option value="Sonderreinigung">Sonderreinigung</option>
                    </select>
                  </div>

                  {/* Date and Time */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Datum *</label>
                      <input
                        type="date"
                        value={custAppFormDate}
                        onChange={(e) => setCustAppFormDate(e.target.value)}
                        required
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Startzeit *</label>
                      <input
                        type="time"
                        value={custAppFormStartTime}
                        onChange={(e) => setCustAppFormStartTime(e.target.value)}
                        required
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>
                  </div>

                  {/* Duration and Status */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Dauer (Stunden als Zahl, z.B. 2.5) *</label>
                      <input
                        type="number"
                        step="0.5"
                        min="0.5"
                        max={24}
                        value={custAppFormDuration}
                        onChange={(e) => setCustAppFormDuration(Number(e.target.value))}
                        required
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Dauer in Worten (z.B. zweieinhalb Stunden)</label>
                      <input
                        type="text"
                        placeholder="z.B. zweieinhalb Stunden"
                        value={custAppFormDurationText}
                        onChange={(e) => setCustAppFormDurationText(e.target.value)}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Status *</label>
                    <select
                      value={custAppFormStatus}
                      onChange={(e) => setCustAppFormStatus(e.target.value)}
                      required
                      className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue"
                    >
                      <option value="Angefragt">Angefragt</option>
                      <option value="Bestätigt">Bestätigt</option>
                      <option value="Abgelehnt">Abgelehnt</option>
                      <option value="Storniert">Storniert</option>
                      <option value="Erledigt">Erledigt</option>
                    </select>
                  </div>

                  {/* Internal Notes */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Notizen / Bemerkungen (optional)</label>
                    <textarea
                      placeholder="Anmerkungen für das Reinigungsteam oder den Kunden eintragen..."
                      rows={3}
                      value={custAppFormNotes}
                      onChange={(e) => setCustAppFormNotes(e.target.value)}
                      className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue"
                    />
                  </div>

                  <div className="pt-4 flex gap-4">
                    <button
                      type="submit"
                      className="flex-1 bg-brand-blue text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-all text-center text-sm"
                    >
                      {custAppModalAction === 'create' ? 'Erstellen' : 'Änderungen speichern'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsCustAppModalOpen(false)}
                      className="flex-1 bg-slate-100 text-slate-600 py-4 rounded-xl font-bold hover:bg-slate-200 transition-all text-center text-sm"
                    >
                      Abbrechen
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Edit Supplier Modal */}
        <AnimatePresence>
          {isEditingSupplier && editSupplierForm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden"
              >
                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                  <h2 className="font-display text-2xl font-bold flex items-center gap-2">
                    <Building2 className="text-brand-blue" /> Lieferant bearbeiten
                  </h2>
                  <button onClick={() => setIsEditingSupplier(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                    <X size={24} />
                  </button>
                </div>
                <form onSubmit={handleUpdateSupplier} className="p-8 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Name</label>
                      <input 
                        required
                        type="text" 
                        value={editSupplierForm.name}
                        onChange={e => setEditSupplierForm({...editSupplierForm, name: e.target.value})}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">E-Mail</label>
                      <input 
                        required
                        type="email" 
                        value={editSupplierForm.email}
                        onChange={e => setEditSupplierForm({...editSupplierForm, email: e.target.value})}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Telefon</label>
                      <input 
                        type="text" 
                        value={editSupplierForm.phone}
                        onChange={e => setEditSupplierForm({...editSupplierForm, phone: e.target.value})}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Kategorie</label>
                      <input 
                        type="text" 
                        value={editSupplierForm.category}
                        onChange={e => setEditSupplierForm({...editSupplierForm, category: e.target.value})}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>
                    <div className="space-y-2 md:col-span-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Adresse</label>
                      <input 
                        type="text" 
                        value={editSupplierForm.address}
                        onChange={e => setEditSupplierForm({...editSupplierForm, address: e.target.value})}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Status</label>
                      <select 
                        value={editSupplierForm.status}
                        onChange={e => setEditSupplierForm({...editSupplierForm, status: e.target.value})}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-brand-blue"
                      >
                        <option value="active">Aktiv</option>
                        <option value="inactive">Inaktiv</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex gap-4 pt-4">
                    <button 
                      type="submit"
                      className="flex-1 bg-brand-blue text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg"
                    >
                      Änderungen speichern
                    </button>
                    <button 
                      type="button"
                      onClick={() => setIsEditingSupplier(false)}
                      className="flex-1 bg-slate-100 text-slate-600 py-4 rounded-xl font-bold hover:bg-slate-200 transition-all"
                    >
                      Abbrechen
                    </button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Global Inventory Modal */}
        {selectedClient?.id === 'new_inventory' && (
          <div className="fixed inset-0 bg-brand-dark/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-[2.5rem] w-full max-w-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                <h2 className="font-display text-2xl font-bold text-brand-dark">
                  {(inventoryForm as any).id ? 'Produkt bearbeiten' : 'Produkt hinzufügen'}
                </h2>
                <button onClick={() => setSelectedClient(null)} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                  <X size={24} className="text-slate-400" />
                </button>
              </div>
              
              <form onSubmit={handleSaveInventory} className="p-8 space-y-6 max-h-[80vh] overflow-y-auto custom-scrollbar">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Produktname</label>
                    <input 
                      type="text" required
                      value={inventoryForm.name}
                      onChange={e => setInventoryForm({...inventoryForm, name: e.target.value})}
                      className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Kategorie</label>
                    <select 
                      value={inventoryForm.category}
                      onChange={e => setInventoryForm({...inventoryForm, category: e.target.value})}
                      className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                    >
                      <option>Reinigungsmittel</option>
                      <option>Zubehör (Lappen, Bürsten)</option>
                      <option>Maschinen & Geräte</option>
                      <option>Verbrauchsmaterial</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Aktueller Bestand</label>
                    <input 
                      type="number" required
                      value={inventoryForm.currentQuantity}
                      onChange={e => setInventoryForm({...inventoryForm, currentQuantity: parseInt(e.target.value)})}
                      className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Mindestbestand</label>
                    <input 
                      type="number" required
                      value={inventoryForm.minQuantity}
                      onChange={e => setInventoryForm({...inventoryForm, minQuantity: parseInt(e.target.value)})}
                      className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Soll-Bestand</label>
                    <input 
                      type="number" required
                      value={inventoryForm.idealQuantity}
                      onChange={e => setInventoryForm({...inventoryForm, idealQuantity: parseInt(e.target.value)})}
                      className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Einheit</label>
                    <input 
                      type="text" required
                      value={inventoryForm.unit}
                      onChange={e => setInventoryForm({...inventoryForm, unit: e.target.value})}
                      className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                      placeholder="z.B. Flasche, Stück"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">Lieferant</label>
                    <input 
                      type="text"
                      value={inventoryForm.supplier}
                      onChange={e => setInventoryForm({...inventoryForm, supplier: e.target.value})}
                      className="w-full bg-slate-50 border-slate-100 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-brand-blue transition-all"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-4 pt-6">
                  <button 
                    type="button"
                    onClick={() => setSelectedClient(null)}
                    className="px-8 py-4 rounded-2xl font-bold text-slate-500 hover:bg-slate-50 transition-all"
                  >
                    Abbrechen
                  </button>
                  <button 
                    type="submit"
                    disabled={isSavingInventory}
                    className="bg-brand-blue text-white px-12 py-4 rounded-2xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all flex items-center gap-2"
                  >
                    {isSavingInventory ? <Clock className="animate-spin" /> : <Save size={20} />}
                    Produkt speichern
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {showSepaClientModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-[2.5rem] w-full max-w-5xl shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh]"
            >
              {/* Left pane: Client list */}
              <div className="w-full md:w-1/3 border-r border-slate-100 p-8 overflow-y-auto bg-slate-50 flex flex-col">
                <div className="mb-6">
                  <h3 className="font-display text-lg font-bold text-brand-dark flex items-center gap-2">
                    <Users size={18} className="text-brand-blue" /> SEPA-Empfänger
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">Empresas SEPA criadas de forma independente</p>
                </div>

                <div className="flex-1 space-y-3 min-h-[200px] pr-2 custom-scrollbar">
                  {sepaClientsLoading ? (
                    <div className="flex justify-center items-center py-12">
                      <Clock className="animate-spin text-brand-blue" />
                    </div>
                  ) : sepaClients.length === 0 ? (
                    <div className="text-center py-12 text-slate-400 text-xs">
                      Noch keine SEPA-Empfänger angelegt.
                    </div>
                  ) : (
                    sepaClients.map((client) => (
                      <div 
                        key={client.id}
                        onClick={() => handleEditSepaClient(client)}
                        className={`p-4 rounded-2xl border text-left cursor-pointer transition-all flex items-center justify-between gap-4 ${
                          editingSepaClient?.id === client.id
                            ? 'bg-blue-50/70 border-blue-200'
                            : 'bg-white border-slate-100 hover:border-slate-200 shadow-sm'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-bold text-xs text-slate-700 truncate">{client.recipientName}</p>
                          <p className="text-[10px] text-slate-400 truncate mt-0.5">{client.recipientZipCity}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleEditSepaClient(client);
                            }}
                            className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-800 transition-colors"
                            title="Bearbeiten"
                          >
                            <Pencil size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteSepaClient(client.id, e)}
                            className="p-1.5 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-600 transition-colors"
                            title="Löschen"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {editingSepaClient && (
                  <button
                    onClick={() => {
                      setEditingSepaClient(null);
                      setSepaClientForm({
                        recipientName: '',
                        recipientContact: '',
                        recipientStreet: '',
                        recipientZipCity: '',
                        customerNumber: '',
                        contractNumber: '',
                        iban: '',
                        bic: '',
                        bankName: ''
                      });
                    }}
                    className="mt-4 w-full py-2.5 border border-slate-200 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100 transition-colors"
                  >
                    + Novo Empfänger anlegen
                  </button>
                )}
              </div>

              {/* Right pane: Add / Edit Form */}
              <div className="w-full md:w-2/3 p-8 flex flex-col overflow-y-auto max-h-[80vh] md:max-h-[90vh] custom-scrollbar">
                <div className="flex justify-between items-center mb-6">
                  <div>
                    <h2 className="font-display text-xl font-bold text-brand-dark">
                      {editingSepaClient ? 'SEPA-Empfänger bearbeiten' : 'Neuen SEPA-Empfänger anlegen'}
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">Füllen Sie die Bank- und Adressdaten des Empfängers aus</p>
                  </div>
                  <button 
                    type="button"
                    onClick={() => {
                      setShowSepaClientModal(false);
                      setEditingSepaClient(null);
                    }} 
                    className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                  >
                    <X size={20} className="text-slate-400" />
                  </button>
                </div>

                <form onSubmit={handleSaveSepaClient} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1 md:col-span-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block ml-1">Firmenname / Empfänger *</label>
                      <input 
                        type="text" required
                        placeholder="z.B. Telefónica Germany GmbH & Co. OHG"
                        value={sepaClientForm.recipientName}
                        onChange={e => setSepaClientForm({...sepaClientForm, recipientName: e.target.value})}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block ml-1">Ansprechpartner / Abteilung</label>
                      <input 
                        type="text"
                        placeholder="z.B. Kundenbetreuung"
                        value={sepaClientForm.recipientContact}
                        onChange={e => setSepaClientForm({...sepaClientForm, recipientContact: e.target.value})}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block ml-1">Straße & Hausnummer *</label>
                      <input 
                        type="text" required
                        placeholder="z.B. Georg-Brauchle-Ring 50"
                        value={sepaClientForm.recipientStreet}
                        onChange={e => setSepaClientForm({...sepaClientForm, recipientStreet: e.target.value})}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block ml-1">PLZ & Ort *</label>
                      <input 
                        type="text" required
                        placeholder="z.B. 80992 München"
                        value={sepaClientForm.recipientZipCity}
                        onChange={e => setSepaClientForm({...sepaClientForm, recipientZipCity: e.target.value})}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block ml-1">Kundennummer (Optional)</label>
                      <input 
                        type="text"
                        placeholder="z.B. DE203557"
                        value={sepaClientForm.customerNumber}
                        onChange={e => setSepaClientForm({...sepaClientForm, customerNumber: e.target.value})}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block ml-1">Vertragsnummer (Optional)</label>
                      <input 
                        type="text"
                        placeholder="z.B. 1436263277"
                        value={sepaClientForm.contractNumber}
                        onChange={e => setSepaClientForm({...sepaClientForm, contractNumber: e.target.value})}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block ml-1">IBAN (Optional)</label>
                      <input 
                        type="text"
                        placeholder="z.B. DE..."
                        value={sepaClientForm.iban}
                        onChange={e => setSepaClientForm({...sepaClientForm, iban: e.target.value})}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block ml-1">BIC (Optional)</label>
                      <input 
                        type="text"
                        placeholder="z.B. BYLA..."
                        value={sepaClientForm.bic}
                        onChange={e => setSepaClientForm({...sepaClientForm, bic: e.target.value})}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue font-mono"
                      />
                    </div>

                    <div className="space-y-1 md:col-span-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block ml-1">Bankname (Optional)</label>
                      <input 
                        type="text"
                        placeholder="z.B. DKB"
                        value={sepaClientForm.bankName}
                        onChange={e => setSepaClientForm({...sepaClientForm, bankName: e.target.value})}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                    <button 
                      type="button"
                      onClick={() => {
                        setShowSepaClientModal(false);
                        setEditingSepaClient(null);
                      }}
                      className="px-6 py-3 rounded-xl font-bold text-xs text-slate-500 hover:bg-slate-50 transition-all"
                    >
                      Schließen
                    </button>
                    <button 
                      type="submit"
                      className="bg-brand-blue text-white px-8 py-3 rounded-xl font-bold text-xs hover:bg-blue-700 shadow-md transition-all flex items-center gap-1.5"
                    >
                      <Save size={14} />
                      {editingSepaClient ? 'Empfänger aktualisieren' : 'Empfänger speichern'}
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}

        {/* SEPA QR-Code Modal */}
        {selectedQrInvoice && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-[2rem] shadow-2xl border border-slate-100 max-w-md w-full overflow-hidden text-left"
            >
              <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <QrCode size={20} />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-lg text-slate-900">SEPA / EPC QR-Code</h3>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-0.5">Automatisches Zahlungs-Zertifikat</p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedQrInvoice(null)}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-400 hover:text-slate-700"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-8 flex flex-col items-center text-center space-y-6">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 shadow-inner flex items-center justify-center">
                  <img 
                    src={qrCodeDataUrl} 
                    alt="SEPA EPC QR Code" 
                    className="w-48 h-48 select-none"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div className="w-full bg-slate-50 rounded-2xl p-5 border border-slate-100 text-left space-y-3 font-sans text-xs">
                  <div className="flex justify-between border-b border-slate-200/50 pb-2">
                    <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Zahlungsempfänger</span>
                    <span className="font-semibold text-slate-800">{selectedQrInvoice.owner}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200/50 pb-2">
                    <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Kreditinstitut</span>
                    <span className="font-semibold text-slate-800">{selectedQrInvoice.bank}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200/50 pb-2">
                    <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">IBAN</span>
                    <span className="font-mono font-bold text-slate-800 tracking-tighter">{selectedQrInvoice.iban}</span>
                  </div>
                  {selectedQrInvoice.bic && (
                    <div className="flex justify-between border-b border-slate-200/50 pb-2">
                      <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">BIC</span>
                      <span className="font-mono font-bold text-slate-800">{selectedQrInvoice.bic}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-b border-slate-200/50 pb-2">
                    <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Rechnung Nr</span>
                    <span className="font-mono font-bold text-slate-800">{selectedQrInvoice.invoice_number || selectedQrInvoice.invoiceNumber}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-200/50 pb-2">
                    <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Kunde</span>
                    <span className="font-semibold text-slate-800">{selectedQrInvoice.client_name || selectedQrInvoice.clientName || "Kunde"}</span>
                  </div>
                  <div className="flex justify-between pt-1">
                    <span className="text-slate-400 font-bold uppercase text-[9px] tracking-wider">Betrag (EUR)</span>
                    <span className="font-bold text-brand-blue text-sm">{parseFloat(selectedQrInvoice.amount).toFixed(2)}€</span>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-3">
                <button
                  onClick={() => handleDownloadQrCode(selectedQrInvoice)}
                  className="flex-1 bg-white hover:bg-slate-100 text-slate-700 py-3.5 px-4 rounded-xl border border-slate-200 text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2"
                >
                  <Download size={14} />
                  QR-Code herunterladen
                </button>
                <button
                  onClick={() => {
                    handleDownloadInvoicePDF(selectedQrInvoice);
                    setSelectedQrInvoice(null);
                  }}
                  className="flex-1 bg-brand-blue hover:bg-blue-700 text-white py-3.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider shadow-lg shadow-blue-500/20 transition-all flex items-center justify-center gap-2"
                >
                  <FileCheck size={14} />
                  In PDF einfügen
                </button>
              </div>
            </motion.div>
          </div>
        )}
            </div>
          </div>
        </main>
      </div>
    );
  }
