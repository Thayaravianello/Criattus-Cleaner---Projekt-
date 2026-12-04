import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  User, Lock, LayoutDashboard, FileText, Calendar, 
  History, LogOut, CheckCircle2, Clock, AlertCircle, 
  Smartphone, Sparkles, Download, Upload, File, Trash2, X, Image as ImageIcon, Mail, Menu, Settings,
  Home, Bell, HelpCircle, RotateCw, ListChecks, Play, Plus
} from 'lucide-react';
import { useParams, useNavigate } from 'react-router-dom';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import QRCode from 'qrcode';
import { COMPANY_INFO } from '../constants';
import { fetchAPI } from '../lib/api';
import ClientWorkedHours from '../components/ClientWorkedHours';

const parseLocalDate = (dateStr: any): Date => {
  if (!dateStr) return new Date();
  if (dateStr instanceof Date) return dateStr;
  const parts = dateStr.split('T')[0].split('-');
  if (parts.length === 3) {
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  }
  return new Date(dateStr);
};

export default function ClientPortal() {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(() => localStorage.getItem('client_auth') === 'true');
  const [mode, setMode] = useState<'login'>('login');
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [clientData, setClientData] = useState<any>(null);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [sharedFiles, setSharedFiles] = useState<any[]>([]);
  const [customerDocuments, setCustomerDocuments] = useState<any[]>([]);
  const [docSubTab, setDocSubTab] = useState<'official' | 'shared'>('official');
  const [isUploading, setIsUploading] = useState(false);
  const [isDocModalOpen, setIsDocModalOpen] = useState(false);
  const [docTitle, setDocTitle] = useState('');
  const [docComment, setDocComment] = useState('');
  const [docFile, setDocFile] = useState<File | null>(null);
  const [settings, setSettings] = useState<any>({});
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  // States for Customer Internal Booking
  const [customerAppointments, setCustomerAppointments] = useState<any[]>([]);
  const [isNewAppModalOpen, setIsNewAppModalOpen] = useState(false);
  const [newAppDate, setNewAppDate] = useState('');
  const [newAppTime, setNewAppTime] = useState('');
  const [newAppServiceType, setNewAppServiceType] = useState('Unterhaltsreinigung');
  const [newAppNotes, setNewAppNotes] = useState('');
  const [availableTimeSlots, setAvailableTimeSlots] = useState<string[]>([]);
  const [isLoadingAvailability, setIsLoadingAvailability] = useState(false);
  const [availabilityMsg, setAvailabilityMsg] = useState('');
  const [isBookingSubmitting, setIsBookingSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState('');

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isSubmittingReport, setIsSubmittingReport] = useState(false); // Fix: added missing state if needed for consistency

  const ArrowRight = ({ size, className }: { size?: number, className?: string }) => (
    <svg width={size || 24} height={size || 24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M5 12h14m-7-7 7 7-7 7" />
    </svg>
  );

  useEffect(() => {
    fetchSettings();
    const storedClient = localStorage.getItem('client_data');
    if (storedClient && localStorage.getItem('client_auth') === 'true') {
      const client = JSON.parse(storedClient);
      setClientData(client);
      fetchDashboard(client.id);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'documents' && clientData) {
      fetchSharedFiles(clientData.id);
      fetchCustomerDocuments(clientData.id);
    }
  }, [activeTab, clientData]);

  const fetchSettings = async () => {
    try {
      const data = await fetchAPI('/api/settings');
      setSettings(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const data = await fetchAPI('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ 
          login: login.trim(), 
          password: password.trim() 
        })
      });
      if (data.success) {
        setClientData(data.client);
        setIsLoggedIn(true);
        localStorage.setItem('client_auth', 'true');
        localStorage.setItem('client_data', JSON.stringify(data.client));
        fetchDashboard(data.client.id);
      } else {
        setError(data.error || 'Ungültige Anmeldedaten.');
      }
    } catch (err: any) {
      setError(err.message || 'Verbindungsfehler. Bitte versuchen Sie es später erneut.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotClient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = await fetchAPI('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: forgotEmail, type: 'client' })
      });
      if (data.success) {
        setForgotSent(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCustomerAppointments = async (clientId: string) => {
    try {
      const data = await fetchAPI(`/api/customer-appointments?clientId=${clientId}`);
      setCustomerAppointments(data);
    } catch (err) {
      console.error("Failed to load customer appointments:", err);
    }
  };

  const fetchDashboard = async (clientId: string) => {
    try {
      const data = await fetchAPI(`/api/client/dashboard/${clientId}`);
      setDashboardData(data);
      fetchSharedFiles(clientId);
      fetchCustomerDocuments(clientId);
      fetchCustomerAppointments(clientId);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchSharedFiles = async (clientId: string) => {
    try {
      const data = await fetchAPI(`/api/shared-files/${clientId}`);
      setSharedFiles(data);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchCustomerDocuments = async (clientId: string) => {
    try {
      const storedClient = localStorage.getItem('client_data');
      if (!storedClient) return;
      const client = JSON.parse(storedClient);
      const data = await fetchAPI(`/api/customer-documents/${clientId}`, {
        headers: {
          'x-client-id': client.id,
          'x-client-token': client.session_token || ''
        }
      });
      setCustomerDocuments(data);
    } catch (err) {
      console.error("Failed to fetch customer documents:", err);
    }
  };

  const handleDownloadDoc = async (docId: string, fileName: string) => {
    try {
      const doc = customerDocuments.find(d => d.id === docId);
      if (doc && doc.downloadAllowed === false) {
        throw new Error("Download nicht autorisiert. Dieses Dokument wurde vom Administrator noch nicht für den Download freigegeben. Bitte wenden Sie sich an das Team.");
      }

      const adminToken = localStorage.getItem('admin_token');
      const storedClient = localStorage.getItem('client_data');
      const client = storedClient ? JSON.parse(storedClient) : null;
      const cId = client?.id || clientData?.id || '';
      const cToken = client?.session_token || clientData?.session_token || '';

      const headers: Record<string, string> = {
        'x-client-id': cId,
        'x-client-token': cToken
      };

      if (adminToken) {
        headers['Authorization'] = `Bearer ${adminToken}`;
      }

      const queryParams = new URLSearchParams({
        clientId: cId,
        clientToken: cToken
      }).toString();

      const res = await fetch(`/api/customer-documents/download/${docId}?${queryParams}`, {
        headers
      });
      if (!res.ok) {
        let errMsg = "Fehler beim Herunterladen deines Dokuments.";
        if (res.status === 401) {
          errMsg = "Ihre Sitzung ist abgelaufen oder nicht autorisiert. Bitte loggen Sie sich aus dem Portal aus und wieder ein (Abmelden -> Anmelden), um Ihre Sitzung zu aktualisieren.";
        } else {
          try {
            const errData = await res.json();
            if (errData && errData.error) {
              errMsg = errData.error;
            }
          } catch (e) {
            // Fallback if not JSON
          }
        }
        throw new Error(errMsg);
      }
      
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err: any) {
      alert(err.message || "Fehler beim Herunterladen der Datei.");
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!clientData || !e.target.files?.[0]) return;
    
    const file = e.target.files[0];
    
    // Confirmação de envio solicitada pelo usuário
    if (!confirm(`Deseja confirmar o envio do arquivo "${file.name}"?`)) {
      e.target.value = '';
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('clientId', clientData.id.toString());
    formData.append('uploadedBy', 'client');

    setIsUploading(true);
    try {
      const data = await fetchAPI('/api/shared-files/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'undefined' },
        body: formData
      });
      fetchSharedFiles(clientData.id);
      alert('Arquivo enviado com sucesso!');
    } catch (err) {
      console.error(err);
      alert('Erro de conexão ao enviar o arquivo.');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleCustomDocumentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientData) return;
    if (!docFile) {
      alert('Bitte wählen Sie eine Datei aus.');
      return;
    }
    if (!docTitle.trim()) {
      alert('Bitte geben Sie einen Dokumentennamen ein.');
      return;
    }

    const formData = new FormData();
    formData.append('file', docFile);
    formData.append('clientId', clientData.id.toString());
    formData.append('uploadedBy', 'client');
    formData.append('documentTitle', docTitle.trim());
    formData.append('description', docComment.trim());

    setIsUploading(true);
    try {
      await fetchAPI('/api/shared-files/upload', {
        method: 'POST',
        body: formData
      });
      fetchSharedFiles(clientData.id);
      alert('Dokument erfolgreich hochgeladen!');
      setDocTitle('');
      setDocComment('');
      setDocFile(null);
      setIsDocModalOpen(false);
    } catch (err) {
      console.error(err);
      alert('Fehler beim Senden des Dokuments.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    if (!confirm('Datei wirklich löschen?')) return;
    try {
      if (clientData) {
        await fetchAPI(`/api/shared-files/${fileId}`, { method: 'DELETE' });
        fetchSharedFiles(clientData.id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Availability check when date or serviceType changes
  useEffect(() => {
    const fetchAvailability = async () => {
      if (!newAppDate || !newAppServiceType) {
        setAvailableTimeSlots([]);
        setAvailabilityMsg('');
        return;
      }
      setIsLoadingAvailability(true);
      setAvailabilityMsg('');
      try {
        const url = `/api/customer-appointments/availability?date=${newAppDate}&serviceType=${encodeURIComponent(newAppServiceType)}&durationHours=3`;
        const res = await fetchAPI(url);
        if (res.allowed) {
          setAvailableTimeSlots(res.slots || []);
          if ((res.slots || []).length === 0) {
            setAvailabilityMsg('Keine freien Termine für dieses Datum verfügbar.');
          }
        } else {
          setAvailableTimeSlots([]);
          setAvailabilityMsg(res.reason || 'Termine an diesem Tag nicht verfügbar.');
        }
      } catch (err) {
        console.error("Failed to load availability:", err);
        setAvailableTimeSlots([]);
        setAvailabilityMsg('Fehler beim Laden der Verfügbarkeit.');
      } finally {
        setIsLoadingAvailability(false);
      }
    };

    fetchAvailability();
  }, [newAppDate, newAppServiceType]);

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientData) return;
    if (!newAppDate || !newAppTime || !newAppServiceType) {
      setBookingError("Bitte füllen Sie alle erforderlichen Felder aus.");
      return;
    }

    setIsBookingSubmitting(true);
    setBookingError('');
    try {
      const payload = {
        customerId: clientData.id,
        customerName: clientData.name || "Kunde",
        customerEmail: clientData.email || "",
        serviceType: newAppServiceType,
        objectAddress: clientData.address || "",
        date: newAppDate,
        startTime: newAppTime,
        durationHours: 3, // Default calculated duration
        notes: newAppNotes,
        source: "kundenbereich"
      };

      await fetchAPI('/api/customer-appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      // Reset form variables
      setNewAppDate('');
      setNewAppTime('');
      setNewAppServiceType('Unterhaltsreinigung');
      setNewAppNotes('');
      setIsNewAppModalOpen(false);

      // Reload appointments list
      fetchCustomerAppointments(clientData.id);
    } catch (err: any) {
      setBookingError(err.message || 'Buchungsfehler. Bitte versuchen Sie es erneut.');
    } finally {
      setIsBookingSubmitting(false);
    }
  };

  const handleDownloadPDF = async (inv: any) => {
    const doc = new jsPDF();
    
    // Add Logo
    try {
      doc.addImage(COMPANY_INFO.logo, 'PNG', 160, 10, 35, 17);
    } catch (err) {
      console.error("Failed to add logo to PDF:", err);
    }

    // Company Header (Left)
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(settings.company_name || "Criattus Solutions Cleaner GbR", 20, 20);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(settings.company_address || COMPANY_INFO.address, 20, 25);
    doc.text(settings.company_phone || COMPANY_INFO.phone, 20, 29);
    doc.text(settings.company_email || COMPANY_INFO.email, 20, 33);

    // Separator line
    doc.setDrawColor(230);
    doc.line(20, 40, 190, 40);

    // Client Info
    let y = 50;
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.text("Rechnungsempfänger:", 20, y);
    y += 6;
    doc.setFont("helvetica", "normal");
    doc.text(clientData.name || "", 20, y);
    if (clientData.address) {
      y += 5;
      const splitAddress = doc.splitTextToSize(clientData.address, 80);
      doc.text(splitAddress, 20, y);
      y += (splitAddress.length * 4);
    }

    // Invoice Details (Right aligned)
    let rightY = 50;
    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(150, 150, 150);
    doc.text("RECHNUNGSNUMMER", 140, rightY);
    rightY += 7;
    doc.setFontSize(14);
    doc.setTextColor(0, 82, 204); // Brand blue
    doc.text(inv.invoice_number || inv.invoiceNumber || String(inv.id), 140, rightY);
    rightY += 8;
    doc.setFontSize(10);
    doc.setTextColor(0);
    doc.setFont("helvetica", "normal");
    doc.text(`Datum: ${parseLocalDate(inv.date).toLocaleDateString('de-DE')}`, 140, rightY);
    rightY += 5;
    if (inv.due_date) {
      doc.text(`Fällig am: ${parseLocalDate(inv.due_date).toLocaleDateString('de-DE')}`, 140, rightY);
      rightY += 5;
    }

    // Status Badge
    const statusMap: any = {
      'paid': 'BEZAHLT',
      'cancelled': 'STORNIERT',
      'pending': 'OFFEN'
    };
    const statusText = statusMap[inv.status] || inv.status?.toUpperCase() || 'OFFEN';
    
    if (statusText === 'BEZAHLT') doc.setTextColor(0, 128, 0);
    else if (statusText === 'STORNIERT') doc.setTextColor(255, 0, 0);
    else doc.setTextColor(255, 165, 0);
    
    doc.setFont("helvetica", "bold");
    doc.text(statusText, 140, rightY);
    doc.setTextColor(0);
    doc.setFont("helvetica", "normal");

    y = Math.max(y, rightY) + 15;

    // Table
    const parseNum = (val: any) => {
      if (typeof val === 'number') return val;
      if (!val) return 0;
      const parsed = parseFloat(String(val).replace(',', '.'));
      return isNaN(parsed) ? 0 : parsed;
    };

    const items = Array.isArray(inv.items) ? inv.items : (typeof inv.items === 'string' ? JSON.parse(inv.items) : []);
    const tableData = items && items.length > 0 
      ? items.map((item: any) => {
          const quantity = parseNum(item.quantity);
          const unitPrice = parseNum(item.unit_price || item.unitPrice);
          return [
            item.description || item.name || "Service",
            quantity,
            `${unitPrice.toFixed(2)} €`,
            `${(quantity * unitPrice).toFixed(2)} €`
          ];
        })
      : [["Gebäudereinigung Service", "1", `${parseNum(inv.amount).toFixed(2)} €`, `${parseNum(inv.amount).toFixed(2)} €`]];

    autoTable(doc, {
      startY: y,
      head: [['Beschreibung', 'Menge', 'E-Preis', 'Gesamt']],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [0, 51, 102], textColor: 255 },
      styles: { fontSize: 9 },
      margin: { bottom: 35, left: 20, right: 20 },
      columnStyles: {
        1: { halign: 'center' },
        2: { halign: 'right' },
        3: { halign: 'right' }
      }
    });

    y = (doc as any).lastAutoTable.finalY + 10;

    // Totals
    const subtotal = parseNum(inv.subtotal) || parseNum(inv.amount) || 0;
    const discountAmount = parseNum(inv.discount) || 0;
    const rawDiscount = parseNum(inv.raw_discount) || parseNum(inv.discount) || 0;
    const discountType = inv.discount_type || inv.discountType || 'fixed';
    const netAmount = parseNum(inv.net_amount) || (subtotal - discountAmount);
    const vat = parseNum(inv.vat_total) || 0;
    const totalAmount = parseNum(inv.amount) || (netAmount + vat);

    const totalsX = 130;
    doc.setFontSize(9);
    if (y > 250) { doc.addPage(); y = 20; }
    doc.text("Zwischensumme:", totalsX, y);
    doc.text(`${subtotal.toFixed(2)} €`, 190, y, { align: 'right' });
    y += 5;

    if (discountAmount > 0) {
      if (y > 280) { doc.addPage(); y = 20; }
      const discountLabel = discountType === 'percent' ? `Rabatt (${rawDiscount}%):` : `Rabatt:`;
      doc.text(discountLabel, totalsX, y);
      doc.text(`-${discountAmount.toFixed(2)} €`, 190, y, { align: 'right' });
      y += 5;
    }

    if (y > 280) { doc.addPage(); y = 20; }
    doc.text("Nettobetrag:", totalsX, y);
    doc.text(`${netAmount.toFixed(2)} €`, 190, y, { align: 'right' });
    y += 5;

    if (!inv.is_vat_exempt) {
      if (y > 280) { doc.addPage(); y = 20; }
      doc.text("MwSt. (19%):", totalsX, y);
      doc.text(`${vat.toFixed(2)} €`, 190, y, { align: 'right' });
      y += 7;
    }

    if (y > 280) { doc.addPage(); y = 20; }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("Gesamtbetrag:", totalsX, y);
    doc.text(`${totalAmount.toFixed(2)} €`, 190, y, { align: 'right' });
    y += 7;
    doc.setFont("helvetica", "bold");
    doc.text(`Status: ${inv.status === 'paid' ? 'BEZAHLT' : (inv.status === 'cancelled' ? 'STORNIERT' : 'OFFEN')}`, 190, y, { align: 'right' });
    y += 15;

    // VAT Exemption Text
    if (inv.is_vat_exempt) {
      if (y > 260) { doc.addPage(); y = 20; }
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      const vatExemptText = "Gemäß §13b UStG (Steuerschuldnerschaft des Leistungsempfängers) wird keine Umsatzsteuer berechnet. Die Umsatzsteuer ist vom Leistungsempfänger zu tragen.";
      const splitVatText = doc.splitTextToSize(vatExemptText, 170);
      doc.text(splitVatText, 20, y);
      y += (splitVatText.length * 4) + 10;
    }

    // Payment Info
    if (y > 240) { doc.addPage(); y = 20; }
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("Zahlungsinformationen:", 20, y);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    y += 6;
    doc.text(`Bitte überweisen Sie den Betrag innerhalb von 7 Kalendertagen auf folgendes Konto:`, 20, y);
    y += 8;
    
    // Bank details based on payment type
    let bankName = settings.bank_name || "DKB BANK";
    let ownerName = settings.company_name || "Criattus Solutions Cleaner GbR";
    let iban = settings.iban || "DE03 1203 0000 1082 6412 32";
    let bic = settings.bic || "BYLADEM1001";

    const pType = inv.payment_type || inv.paymentType;
    const isPrivate = pType === 'private';

    if (pType === 'klarna') {
      bankName = "Klarna Bank";
      ownerName = "Nicholas Vianello";
      iban = "DE45 1001 0300 2318 5821 58";
      bic = "KLRNDEBE";
    } else if (pType === 'wise') {
      bankName = "Wise";
      ownerName = "Thayara Soares Ferreira";
      iban = "BE47 9674 4135 1780";
      bic = "TRWIBEB1XXX";
    }

    if (isPrivate) {
      ownerName = "Thayara Soares Ferreira";
    }

    const bankStartY = y;

    doc.text(`BANK: ${bankName}`, 20, y);
    y += 5;
    doc.text(`Inhaber: ${ownerName}`, 20, y);
    y += 5;
    doc.text(`IBAN: ${iban}`, 20, y);
    y += 5;
    doc.text(`BIC: ${bic}`, 20, y);
    if (!isPrivate) {
      y += 5;
      doc.text(`Steuernummer: ${settings.tax_number || "161/220/05562"}`, 20, y);
      y += 5;
      doc.text(`USt-IdNr: ${settings.vat_id || "DE460467960"}`, 20, y);
    }

    // EPC SEPA QR-Code generation and drawing
    const hasQRCode = ['wise', 'klarna', 'standard', 'private'].includes(pType || 'standard');
    if (hasQRCode) {
      try {
        const cleanIban = iban.replace(/\s+/g, "");
        const cleanBic = bic ? bic.replace(/\s+/g, "") : "";
        const cleanAmount = totalAmount ? totalAmount.toFixed(2) : "0.00";
        const invNum = inv.invoice_number || inv.invoiceNumber || String(inv.id);
        const clientName = clientData?.name || "Kunde";
        const refText = `Rechnung ${invNum} ${clientName}`.substring(0, 140);

        const qrText = [
          "BCD",
          "002",
          "1",
          "SCT",
          cleanBic,
          ownerName.substring(0, 70),
          cleanIban,
          `EUR${cleanAmount}`,
          "",
          "",
          refText,
          ""
        ].join("\n");

        const qrDataUrl = await QRCode.toDataURL(qrText, { margin: 1, width: 120 });
        doc.addImage(qrDataUrl, 'PNG', 150, bankStartY, 28, 28);

        doc.setFontSize(6);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(100, 116, 139);
        doc.text("EPC QR-Code", 164, bankStartY + 31, { align: 'center' });
      } catch (qrErr) {
        console.error("Failed to generate and draw EPC QR-Code:", qrErr);
      }
    }

    // Restore standard font settings and set y safely below QR code
    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(0);
    y = Math.max(y, bankStartY + 35);
    
    // Notes
    if (inv.notes) {
      y += 12;
      if (y > 240) { doc.addPage(); y = 20; }
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.text("Anmerkungen:", 20, y);
      doc.setFont("helvetica", "normal");
      const splitNotes = doc.splitTextToSize(inv.notes, 170);
      doc.text(splitNotes, 20, y + 6);
      y += (splitNotes.length * 5) + 12;
    }
    
    // Footer
    const addFooter = () => {
      const pageCount = (doc as any).internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150);
        doc.text("Criattus Solutions Cleaner GbR - Schellingstr. 12, 07548 Gera - admincleaner@criattussolution.com", 105, 280, { align: 'center' });
        doc.text("USt-IdNr: DE460467960 | Steuernummer: 161/220/05562 | Tel: +49 176 61366249", 105, 285, { align: 'center' });
        doc.text(`Seite ${i} von ${pageCount}`, 190, 285, { align: 'right' });
      }
    };

    addFooter();
    
    doc.save(`Rechnung_${inv.invoice_number || inv.invoiceNumber || inv.id}.pdf`);
  };

  const handleDownloadAppointmentsPDF = () => {
    if (!customerAppointments || customerAppointments.length === 0) return;

    const doc = new jsPDF();
    
    // Add Logo
    try {
      doc.addImage(COMPANY_INFO.logo, 'PNG', 160, 10, 35, 17);
    } catch (err) {
      console.error("Failed to add logo to PDF:", err);
    }

    // Company Header (Left)
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(settings.company_name || "Criattus Solutions Cleaner GbR", 20, 20);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.text(settings.company_address || COMPANY_INFO.address, 20, 25);
    doc.text(settings.company_phone || COMPANY_INFO.phone, 20, 29);
    doc.text(settings.company_email || COMPANY_INFO.email, 20, 33);

    // Separator line
    doc.setDrawColor(230);
    doc.line(20, 40, 190, 40);

    // Client Info
    let y = 50;
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.text("Kundeninformationen:", 20, y);
    y += 6;
    doc.setFont("helvetica", "normal");
    doc.text(clientData?.name || "", 20, y);
    if (clientData?.address) {
      y += 5;
      const splitAddress = doc.splitTextToSize(clientData.address, 80);
      doc.text(splitAddress, 20, y);
      y += (splitAddress.length * 4);
    }

    // Document Details (Right aligned)
    let rightY = 50;
    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(150, 150, 150);
    doc.text("DOKUMENT", 140, rightY);
    rightY += 7;
    doc.setFontSize(14);
    doc.setTextColor(0, 82, 204); // Brand blue
    doc.text("Einsatzplan", 140, rightY);
    rightY += 8;
    doc.setFontSize(10);
    doc.setTextColor(0);
    doc.setFont("helvetica", "normal");
    doc.text(`Datum: ${new Date().toLocaleDateString('de-DE')}`, 140, rightY);

    y = Math.max(y + 10, rightY + 15);

    // Document Title
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("Übersicht geplanter Reinigungstermine", 20, y);
    y += 10;

    // Table of appointments using autoTable
    const tableHeaders = [["Datum", "Zeit / Dauer", "Leistungsart", "Status", "Hinweis"]];
    const tableData = customerAppointments.map((app: any) => {
      const formattedDate = parseLocalDate(app.date).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
      const duration = `${app.startTime} - ${app.endTime || '--:--'} Uhr (${app.durationHours || 3} Std.)`;
      const service = app.serviceType || 'Unterhaltsreinigung';
      const status = app.status || 'Angefragt';
      const notes = app.notes || '';
      return [formattedDate, duration, service, status, notes];
    });

    autoTable(doc, {
      startY: y,
      head: tableHeaders,
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [0, 82, 204], textColor: [255, 255, 255], fontStyle: 'bold' },
      styles: { fontSize: 9, cellPadding: 4 },
      columnStyles: {
        0: { cellWidth: 25 },
        1: { cellWidth: 45 },
        2: { cellWidth: 40 },
        3: { cellWidth: 25 },
        4: { cellWidth: 'auto' }
      }
    });

    // Footer
    const pageCount = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text("Criattus Solutions Cleaner GbR - Schellingstr. 12, 07548 Gera - admincleaner@criattussolution.com", 105, 280, { align: 'center' });
      doc.text("USt-IdNr: DE460467960 | Steuernummer: 161/220/05562 | Tel: +49 176 61366249", 105, 285, { align: 'center' });
      doc.text(`Seite ${i} von ${pageCount}`, 190, 285, { align: 'right' });
    }

    // Save PDF
    doc.save(`Einsatzplan_${clientData?.name || 'Kunde'}.pdf`);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setClientData(null);
    setDashboardData(null);
    setLogin('');
    setPassword('');
    localStorage.removeItem('client_auth');
    localStorage.removeItem('client_data');
  };

  if (!isLoggedIn) {
    return (
      <div className="bg-brand-light min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }} 
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white rounded-[2rem] sm:rounded-[3rem] shadow-[0_40px_80px_rgba(0,0,0,0.08)] border border-slate-100 p-6 sm:p-10 lg:p-12 relative overflow-hidden"
        >
          <div className="absolute top-6 left-6">
            <button 
              onClick={() => navigate('/')}
              className="w-10 h-10 bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-brand-blue rounded-xl flex items-center justify-center transition-all border border-slate-100 group shadow-sm z-10"
              title="Zurück zur Website"
            >
              <Home size={18} className="group-hover:scale-110 transition-transform" />
            </button>
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50/50 rounded-full blur-3xl -mr-16 -mt-16" />
          {showForgot ? (
            <>
              <div className="text-center mb-10">
                <div className="w-20 h-20 bg-white border border-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-md overflow-hidden p-2">
                  <img src={COMPANY_INFO.logo} alt="Criattus Logo" className="w-full h-full object-contain" />
                </div>
                <h1 className="font-display text-3xl font-bold text-brand-dark mb-2">Passwort vergessen</h1>
                <p className="text-brand-gray text-sm">Geben Sie Ihre E-Mail ein, um einen Link zum Zurücksetzen zu erhalten.</p>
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
                <form onSubmit={handleForgotClient} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-brand-gray uppercase tracking-widest ml-1">E-Mail Adresse</label>
                    <input 
                      type="email" 
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className="w-full bg-slate-50 border-none rounded-xl px-4 py-4 focus:ring-2 focus:ring-brand-blue transition-all"
                      placeholder="ihre@email.de"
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
                <h1 className="font-display text-3xl font-bold text-brand-dark mb-2">
                  Kundenbereich
                </h1>
                <p className="text-brand-gray text-sm">
                  Melden Sie sich an, um Ihre Daten zu verwalten.
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-brand-gray uppercase tracking-widest">Kundennummer oder E-Mail</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                    <input
                      required
                      type="text"
                      value={login}
                      onChange={e => setLogin(e.target.value)}
                      className="w-full bg-slate-50 border-none rounded-xl pl-12 pr-4 py-4 focus:ring-2 focus:ring-brand-blue transition-all"
                      placeholder="KD-Nr. oder E-Mail"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-brand-gray uppercase tracking-widest">Passwort</label>
                    <button type="button" onClick={() => setShowForgot(true)} className="text-[10px] font-bold text-brand-blue hover:underline uppercase tracking-widest">Vergessen?</button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                    <input
                      required
                      type="password"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      className="w-full bg-slate-50 border-none rounded-xl pl-12 pr-4 py-4 focus:ring-2 focus:ring-brand-blue transition-all"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                {error && (
                  <div className="flex items-center gap-2 text-red-500 text-xs font-bold bg-red-50 p-3 rounded-lg">
                    <AlertCircle size={14} />
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-brand-blue text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 disabled:opacity-50"
                >
                  {isLoading ? 'Anmeldung...' : 'Anmelden'}
                </button>
              </form>
            </>
          )}

          <p className="text-center text-xs text-brand-gray mt-8">
            Haben Sie Ihre Zugangsdaten vergessen? 
            <br />
            Bitte kontaktieren Sie unseren Support.
          </p>
        </motion.div>
      </div>
    );
  }

  // Find the next appointment (combining admin appointments and customer appointments)
  const getNextAppointment = () => {
    const list: any[] = [];
    
    // Add admin appointments if any
    if (dashboardData?.appointments && Array.isArray(dashboardData.appointments)) {
      dashboardData.appointments.forEach((app: any) => {
        if (app.status !== 'cancelled' && app.status !== 'Abgelehnt') {
          list.push({
            date: app.date,
            time: app.time || app.startTime || '',
            serviceType: app.package_id || app.serviceType || 'Standby',
            status: app.status
          });
        }
      });
    }
    
    // Add customer appointments if any
    if (customerAppointments && Array.isArray(customerAppointments)) {
      customerAppointments.forEach((app: any) => {
        if (app.status !== 'cancelled' && app.status !== 'Abgelehnt') {
          list.push({
            date: app.date,
            time: app.startTime || '',
            serviceType: app.serviceType || 'Standby',
            status: app.status
          });
        }
      });
    }
    
    if (list.length === 0) return null;
    
    // Sort by date then time (ascending, so soonest is first)
    const todayStr = new Date().toISOString().split('T')[0];
    
    const sorted = list.sort((a, b) => {
      const dateA = a.date || '';
      const dateB = b.date || '';
      if (dateA !== dateB) {
        return dateA.localeCompare(dateB);
      }
      return (a.time || '').localeCompare(b.time || '');
    });
    
    // Filter for future or today
    const futureOrToday = sorted.filter(app => (app.date || '') >= todayStr);
    if (futureOrToday.length > 0) {
      return futureOrToday[0];
    }
    
    // Fallback to the first one in the sorted list if no future ones
    return sorted[0];
  };

  const nextApp = getNextAppointment();

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans select-none overflow-hidden h-screen">
      {/* Unified Client Header */}
      <header className="bg-[#0F172A] text-white border-b border-slate-800 sticky top-0 z-50 shrink-0 w-full select-none">
        {/* Row 1: Brand Logo & Right Actions */}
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
                <span className="text-[9px] text-slate-400 uppercase tracking-widest mt-0.5 font-semibold truncate hidden sm:block">Kundenbereich</span>
              </div>
            </div>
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
              <span className="text-xs hidden md:inline font-bold">Website</span>
            </button>

            {/* Notifications panel */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all relative"
              >
                <Bell size={18} />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-brand-blue rounded-full border-2 border-[#0F172A]"></span>
              </button>

              {showNotifications && (
                <div className="absolute top-full right-0 mt-4 w-80 bg-white rounded-3xl shadow-2xl border border-slate-100 z-50 overflow-hidden text-slate-800">
                  <div className="p-4 border-b border-slate-50 flex justify-between items-center bg-slate-50">
                    <h3 className="font-bold text-slate-900 text-xs">Benachrichtigungen</h3>
                    <button 
                      onClick={() => setShowNotifications(false)}
                      className="text-slate-400 hover:text-slate-600 text-[10px] font-bold uppercase tracking-wider"
                    >
                      Schließen
                    </button>
                  </div>
                  <div className="p-8 text-center text-slate-400">
                    <p className="text-xs font-medium">Keine neuen Benachrichtigungen.</p>
                  </div>
                </div>
              )}
            </div>

            {/* Quick settings gear */}
            <button 
              onClick={() => setActiveTab('profile')}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
              title="Profil & Einstellungen"
            >
              <Settings size={18} />
            </button>

            {/* Profile dropdown */}
            <div className="relative ml-2">
              <button 
                onClick={() => setShowProfileDropdown(!showProfileDropdown)}
                className="flex items-center gap-2 p-1.5 rounded-full hover:bg-slate-800 transition-all text-left focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <div className="w-8 h-8 bg-blue-600 rounded-full border border-slate-700 flex items-center justify-center text-white text-xs font-bold shrink-0">
                  {clientData?.name?.charAt(0).toUpperCase() || 'K'}
                </div>
                <div className="hidden lg:flex flex-col min-w-0 pr-1">
                  <span className="text-xs font-bold text-white truncate max-w-[100px]">{clientData?.name || 'Kunde'}</span>
                  <span className="text-[9px] text-slate-400 truncate max-w-[100px]">ID: {clientData?.id?.slice(0, 8)}</span>
                </div>
              </button>

              {showProfileDropdown && (
                <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 overflow-hidden text-slate-700">
                  <div className="p-4 bg-slate-50 border-b border-slate-100">
                    <p className="text-xs font-bold text-slate-900">{clientData?.name}</p>
                    <p className="text-[10px] text-slate-500 truncate mt-0.5">{clientData?.email}</p>
                  </div>
                  <div className="p-2 space-y-1">
                    <button 
                      onClick={() => {
                        setActiveTab('profile');
                        setShowProfileDropdown(false);
                      }}
                      className="w-full text-left pl-3 py-2 text-xs font-bold hover:bg-slate-50 rounded-xl transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <Settings size={14} /> Profil & Einstellungen
                    </button>
                    <button 
                      onClick={() => {
                        setActiveTab('dashboard');
                        setShowProfileDropdown(false);
                      }}
                      className="w-full text-left pl-3 py-2 text-xs font-bold hover:bg-slate-50 rounded-xl transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <LayoutDashboard size={14} /> Portal Übersicht
                    </button>
                  </div>
                  <div className="p-2 border-t border-slate-100 bg-slate-50">
                    <button 
                      onClick={() => {
                        handleLogout();
                        setShowProfileDropdown(false);
                      }}
                      className="w-full text-left pl-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 rounded-xl transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut size={14} /> Abmelden / Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Row 2: Desktop horizontal menu items */}
        <div className="hidden lg:flex h-12 bg-[#0a1020] px-8 items-center border-t border-slate-800 w-full overflow-x-auto scrollbar-none">
          <nav className="flex items-center gap-2 h-full z-10 py-1">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={16} /> },
              { id: 'invoices', label: 'Meine Rechnungen', icon: <FileText size={16} /> },
              { id: 'appointments', label: 'Geplante Termine', icon: <Calendar size={16} /> },
              { id: 'history', label: 'Reinigungshistorie', icon: <History size={16} /> },
              { id: 'worked_hours', label: 'Geleistete Stunden', icon: <Clock size={16} /> },
              { id: 'documents', label: 'Meine Dokumente', icon: <FileText size={16} /> },
              { id: 'profile', label: 'Benutzerprofil', icon: <Settings size={16} /> },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-extrabold rounded-lg transition-all h-8 cursor-pointer whitespace-nowrap ${
                  activeTab === item.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800'
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      {/* Mobile Drawer Sidebar Navigation */}
      <div 
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#0F172A] transform transition-transform duration-300 ease-in-out lg:hidden ${
          isSidebarOpen ? 'translate-x-0 shadow-2xl shadow-black/50' : '-translate-x-full'
        }`}
      >
        {/* Overlay for mobile */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-brand-dark/40 backdrop-blur-sm lg:hidden z-[-1] transition-opacity duration-300"
            onClick={() => setIsSidebarOpen(false)}
          ></div>
        )}

        <div className="flex flex-col h-full relative">
          <div className="p-8 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-lg overflow-hidden p-1.5">
                <img src={COMPANY_INFO.logo} alt="Criattus Logo" className="w-full h-full object-contain" />
              </div>
              <div className="flex flex-col">
                <span className="font-display font-bold text-white text-lg leading-none">Criattus Cleaner</span>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest mt-1 font-semibold">Kundenbereich</span>
              </div>
            </div>
          </div>

          <div className="px-6 py-6 border-b border-slate-800/50 mb-4 text-center">
             <p className="text-[10px] text-slate-500 uppercase tracking-widest mb-1 font-bold">Willkommen zurück</p>
             <p className="text-white font-bold truncate text-sm">{clientData?.name || 'Kunde'}</p>
          </div>

          {/* Mobile Navigation List */}
          <nav className="flex-1 px-4 space-y-1 overflow-y-auto custom-scrollbar pb-8">
            <div className="px-4 pt-2 pb-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Übersicht</div>
            {[
              { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
              { id: 'invoices', label: 'Meine Rechnungen', icon: <FileText size={20} /> },
              { id: 'appointments', label: 'Geplante Termine', icon: <Calendar size={20} /> },
              { id: 'history', label: 'Reinigungshistorie', icon: <History size={20} /> },
              { id: 'worked_hours', label: 'Geleistete Stunden', icon: <Clock size={20} /> },
              { id: 'documents', label: 'Meine Dokumente', icon: <FileText size={20} /> },
              { id: 'profile', label: 'Benutzerprofil', icon: <Settings size={20} /> },
            ].map((item: any) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id as any);
                    setIsSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all group cursor-pointer ${
                    activeTab === item.id 
                      ? 'bg-blue-600/10 text-brand-blue border border-blue-600/20' 
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span className={`transition-colors ${activeTab === item.id ? 'text-brand-blue' : 'text-slate-500 group-hover:text-slate-300'}`}>
                    {item.icon}
                  </span>
                  {item.label}
                </button>
            ))}
          </nav>

          <div className="p-4 border-t border-slate-800">
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 mb-4">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold uppercase">
                {clientData?.name?.charAt(0) || 'K'}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-sm font-bold text-white truncate">{clientData?.name}</span>
                <span className="text-[10px] text-slate-500 truncate">Kunden-ID: {clientData?.id?.slice(0, 8)}</span>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-2 px-2">
              <button 
                onClick={() => {
                  setActiveTab('profile');
                  setIsSidebarOpen(false);
                }}
                className="flex items-center justify-center gap-2 py-2 rounded-lg text-[10px] font-bold text-slate-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
              >
                <HelpCircle size={14} /> Hilfe
              </button>
              <button 
                onClick={() => {
                  handleLogout();
                  setIsSidebarOpen(false);
                }}
                className="flex items-center justify-center gap-2 py-2 rounded-lg text-[10px] font-bold text-red-400 hover:bg-red-400/10 transition-all cursor-pointer"
              >
                <LogOut size={14} /> Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Content Scrolling Area */}
        <div className="flex-1 overflow-y-auto custom-scrollbar bg-[#F8FAFC]">
          <div className="p-4 sm:p-8 lg:p-12 max-w-[1600px] mx-auto w-full">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center h-64 sm:h-96 gap-4">
                <div className="relative w-12 h-12 sm:w-16 sm:h-16">
                  <div className="absolute inset-0 border-4 border-blue-100 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-brand-blue border-t-transparent rounded-full animate-spin"></div>
                </div>
                <p className="text-xs sm:text-sm font-bold text-slate-400 animate-pulse">Lade Portal Informationen...</p>
              </div>
            ) : (
              <div className="space-y-6 sm:space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-2">
                  <div>
                    <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#0F172A] tracking-tight">
                      {activeTab === 'dashboard' && 'Portal Übersicht'}
                      {activeTab === 'invoices' && 'Meine Rechnungen'}
                      {activeTab === 'appointments' && 'Geplante Einsätze'}
                      {activeTab === 'history' && 'Reinigungshistorie'}
                      {activeTab === 'worked_hours' && 'Geleistete Stunden'}
                      {activeTab === 'documents' && 'Meine Dokumente'}
                      {activeTab === 'profile' && 'Kontoeinstellungen'}
                    </h1>
                    <p className="text-slate-500 mt-1 sm:mt-2 font-medium max-w-2xl text-sm sm:text-lg">
                      {activeTab === 'dashboard' && `Herzlich willkommen im digitalen Kundenbereich von Criattus Cleaner, ${clientData?.name || 'geschätzter Kunde'}.`}
                      {activeTab === 'invoices' && 'Verwalten Sie hier Ihre Zahlungen und laden Sie Rechnungsbelege als PDF herunter.'}
                      {activeTab === 'appointments' && 'Hier finden Sie alle zukünftig geplanten Reinigungstermine für Ihre Objekte.'}
                      {activeTab === 'history' && 'Ein detaillierter Rückblick über alle bereits abgeschlossenen Serviceleistungen.'}
                      {activeTab === 'worked_hours' && 'Übersicht und Detailansicht der geleisteten Arbeitsstunden, Serviceleistungen und Fotonachweise.'}
                      {activeTab === 'documents' && 'Sicherer Datenaustausch und Verwaltung wichtiger Unterlagen.'}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2 sm:gap-4 shrink-0">
                    <button 
                      onClick={() => clientData && fetchDashboard(clientData.id)}
                      className="p-2 sm:p-3 bg-white border border-slate-200 text-slate-500 rounded-xl sm:rounded-2xl hover:bg-slate-50 transition-all shadow-sm cursor-pointer"
                    >
                      <RotateCw size={18} className={isLoading ? 'animate-spin' : ''} />
                    </button>
                    <button className="bg-white border border-slate-200 text-slate-700 px-4 sm:px-6 py-2 sm:py-3 rounded-xl sm:rounded-2xl font-bold text-xs sm:text-sm hover:bg-slate-50 shadow-sm flex items-center gap-2">
                      <HelpCircle size={16} className="sm:size-[18px]" /> Hilfe
                    </button>
                  </div>
                </div>

            {activeTab === 'dashboard' && (
              <>
                {/* Stats Grid - Fixed alignment to be perfectly responsive & uniform */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
                  <div className="bg-white p-6 sm:p-8 lg:p-10 rounded-2xl sm:rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all group overflow-hidden relative flex flex-col justify-between min-h-[160px]">
                    <div className="absolute -right-4 -top-4 w-20 h-20 sm:w-24 sm:h-24 bg-brand-blue/5 rounded-full blur-2xl group-hover:bg-brand-blue/10 transition-colors" />
                    <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-50 text-brand-blue rounded-xl sm:rounded-2xl flex items-center justify-center shadow-inner">
                        <Calendar size={18} className="sm:size-5" />
                      </div>
                      <p className="text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-widest leading-none">
                        Nächster Termin
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xl sm:text-2xl md:text-3xl font-display font-extrabold text-slate-800 tracking-tight">
                        {nextApp 
                          ? parseLocalDate(nextApp.date).toLocaleDateString('de-DE', { day: '2-digit', month: 'short', year: 'numeric' })
                          : 'Kein Termin'}
                      </p>
                      <div className="flex items-center gap-2">
                        <div className={`w-1.5 h-1.5 rounded-full ${nextApp ? 'bg-brand-blue animate-pulse' : 'bg-slate-300'}`} />
                        <p className="text-[10px] md:text-xs text-brand-blue font-bold uppercase tracking-wider">
                          {nextApp ? `${nextApp.serviceType}${nextApp.time ? ` (${nextApp.time} Uhr)` : ''}` : 'Standby'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white p-6 sm:p-8 lg:p-10 rounded-2xl sm:rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all group overflow-hidden relative flex flex-col justify-between min-h-[160px]">
                    <div className="absolute -right-4 -top-4 w-20 h-20 sm:w-24 sm:h-24 bg-amber-400/5 rounded-full blur-2xl group-hover:bg-amber-400/10 transition-colors" />
                    <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-amber-50 text-amber-500 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-inner">
                        <FileText size={18} className="sm:size-5" />
                      </div>
                      <p className="text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-widest leading-none">
                        Zahlungen
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xl sm:text-2xl md:text-3xl font-display font-extrabold text-slate-800 tracking-tight">
                        {dashboardData?.invoices?.filter((i: any) => i.status !== 'paid').length || 0}
                      </p>
                      <div className="flex items-center gap-2">
                        <div className={`w-1.5 h-1.5 rounded-full ${dashboardData?.invoices?.filter((i: any) => i.status !== 'paid').length > 0 ? 'bg-amber-500' : 'bg-green-500'}`} />
                        <p className={`text-[10px] md:text-xs font-bold uppercase tracking-wider ${dashboardData?.invoices?.filter((i: any) => i.status !== 'paid').length > 0 ? 'text-amber-600' : 'text-green-600'}`}>
                          {dashboardData?.invoices?.filter((i: any) => i.status !== 'paid').length > 0 ? 'Offen fällig' : 'Alle bezahlt'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white p-6 sm:p-8 lg:p-10 rounded-2xl sm:rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all group overflow-hidden relative flex flex-col justify-between min-h-[160px]">
                    <div className="absolute -right-4 -top-4 w-20 h-20 sm:w-24 sm:h-24 bg-emerald-400/5 rounded-full blur-2xl group-hover:bg-emerald-400/10 transition-colors" />
                    <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-emerald-50 text-emerald-500 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-inner">
                        <CheckCircle2 size={18} className="sm:size-5" />
                      </div>
                      <p className="text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-widest leading-none">
                        Letzte Reinigung
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xl sm:text-2xl md:text-3xl font-display font-extrabold text-slate-800 tracking-tight">
                        {dashboardData?.reports?.[0] 
                          ? parseLocalDate(dashboardData.reports[0].appointment_date).toLocaleDateString('de-DE')
                          : 'Keine Daten'}
                      </p>
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <p className="text-[10px] md:text-xs text-emerald-600 font-bold uppercase tracking-wider">
                          Einsatz dokumentiert
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Invoices Table */}
                <div className="bg-white rounded-2xl sm:rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
                  <div className="p-6 sm:p-10 border-b border-slate-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-slate-50 rounded-xl sm:rounded-2xl flex items-center justify-center text-slate-400">
                        <History size={18} className="sm:size-5" />
                      </div>
                      <div>
                        <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-800 tracking-tight">
                          Rechnungseingänge
                        </h2>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Letzte 3 Belege</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => setActiveTab('invoices')} 
                      className="group flex items-center gap-2 bg-slate-50 hover:bg-brand-blue hover:text-white px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl transition-all duration-300"
                    >
                      <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest">Ganze Liste</span>
                      <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm min-w-[600px] sm:min-w-0">
                      <thead>
                        <tr className="bg-slate-50/50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          <th className="px-6 sm:px-10 py-4 sm:py-5">Rechnungs-Nr.</th>
                          <th className="px-6 sm:px-10 py-4 sm:py-5 hidden sm:table-cell">Ausstellungsdatum</th>
                          <th className="px-6 sm:px-10 py-4 sm:py-5">Betrag</th>
                          <th className="px-6 sm:px-10 py-4 sm:py-5">Zahlstatus</th>
                          <th className="px-6 sm:px-10 py-4 sm:py-5 text-right">Download</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {dashboardData?.invoices?.slice(0, 3).map((inv: any) => (
                          <tr key={inv.id} className="hover:bg-slate-50/50 transition-colors group text-xs sm:text-sm">
                            <td className="px-6 sm:px-10 py-4 sm:py-6">
                              <span className="font-mono font-bold text-slate-700 bg-slate-100 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[10px] sm:text-xs group-hover:bg-white transition-colors">
                                {inv.invoice_number || `#INV-2026-${inv.id}`}
                              </span>
                            </td>
                            <td className="px-6 sm:px-10 py-4 sm:py-6 text-slate-500 font-medium hidden sm:table-cell">
                              {inv.date ? parseLocalDate(inv.date).toLocaleDateString('de-DE') : '-'}
                            </td>
                            <td className="px-6 sm:px-10 py-4 sm:py-6 font-display font-bold text-slate-800 text-sm sm:text-base">
                              {(inv.amount || 0).toFixed(2)}€
                            </td>
                            <td className="px-6 sm:px-10 py-4 sm:py-6">
                              <span className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-[9px] sm:text-[10px] font-bold uppercase tracking-wider ${
                                inv.status === 'paid' 
                                  ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                                  : 'bg-amber-50 text-amber-600 border border-amber-100'
                              }`}>
                                <div className={`w-1 w-1 sm:w-1.5 sm:h-1.5 rounded-full ${inv.status === 'paid' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
                                {inv.status === 'paid' ? 'Abgeschlossen' : 'Ausstehend'}
                              </span>
                            </td>
                            <td className="px-6 sm:px-10 py-4 sm:py-6 text-right">
                              <button 
                                onClick={() => handleDownloadPDF(inv)}
                                className="w-8 h-8 sm:w-10 sm:h-10 inline-flex items-center justify-center bg-slate-50 text-brand-blue hover:bg-brand-blue hover:text-white rounded-lg sm:rounded-xl transition-all shadow-sm active:scale-95"
                              >
                                <Download size={16} className="sm:size-[18px]" />
                              </button>
                            </td>
                          </tr>
                        ))}
                        {(!dashboardData?.invoices || dashboardData.invoices.length === 0) && (
                          <tr>
                            <td colSpan={5} className="px-10 py-20 text-center">
                              <div className="flex flex-col items-center gap-3">
                                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300">
                                  <FileText size={32} />
                                </div>
                                <p className="text-slate-400 font-medium italic">Bisher wurden keine Rechnungen für Sie erstellt.</p>
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Latest Report Preview */}
                {dashboardData?.reports?.[0] && (
                  <div className="bg-white rounded-2xl sm:rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
                    <div className="p-6 sm:p-10 border-b border-slate-50 flex justify-between items-center bg-white">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-indigo-50 text-indigo-500 rounded-xl sm:rounded-2xl flex items-center justify-center">
                          <History size={18} className="sm:size-5" />
                        </div>
                        <div>
                          <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-800 tracking-tight">
                            Qualitätsprüfung
                          </h2>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Letzter Einsatzbericht</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => setActiveTab('history')} 
                        className="text-brand-blue text-[10px] sm:text-xs font-bold hover:text-blue-700 uppercase tracking-widest transition-colors"
                      >
                        Archiv öffnen
                      </button>
                    </div>
                    <div className="p-6 sm:p-10">
                      <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
                        <div className="flex-1 space-y-6 sm:space-y-8">
                          <div>
                            <h3 className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 sm:mb-6 flex items-center gap-2">
                              <ListChecks size={14} className="text-brand-blue" /> Checkliste
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                              {dashboardData.reports[0].checklist.map((item: any) => (
                                <div key={item.id} className="flex items-center gap-3 p-3 sm:p-4 bg-slate-50/50 rounded-xl sm:rounded-2xl border border-slate-100/50 group hover:bg-white hover:shadow-sm transition-all">
                                  <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-lg flex items-center justify-center shrink-0 ${item.is_completed ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-300"}`}>
                                    <CheckCircle2 size={12} className="sm:size-[14px]" />
                                  </div>
                                  <span className={`text-xs sm:text-sm font-medium ${item.is_completed ? "text-slate-700" : "text-slate-400 decoration-slate-300"}`}>{item.task_name}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                          {dashboardData.reports[0].notes && (
                            <div className="p-5 sm:p-6 bg-blue-50/30 rounded-2xl sm:rounded-3xl border border-blue-100/50 relative overflow-hidden">
                              <div className="absolute top-0 right-0 p-4 opacity-10">
                                <Sparkles size={32} className="sm:size-10 text-brand-blue" />
                              </div>
                              <h4 className="text-[10px] font-extrabold text-brand-blue uppercase tracking-[0.2em] mb-2 sm:mb-3">Notiz vom Team</h4>
                              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed italic">{dashboardData.reports[0].notes}</p>
                            </div>
                          )}
                        </div>
                        <div className="lg:w-80 shrink-0">
                          <h3 className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 sm:mb-6 flex items-center gap-2">
                            <ImageIcon size={14} className="text-brand-blue" /> Visuelle Dokumentation
                          </h3>
                          <div className="grid grid-cols-2 gap-3">
                            {dashboardData.reports[0].gallery.slice(0, 4).map((media: any) => (
                              <div key={media.id} className="relative aspect-square rounded-xl sm:rounded-[1.25rem] overflow-hidden group/img cursor-pointer shadow-sm">
                                {media.media_type === 'video' ? (
                                  <video 
                                    src={media.media_url} 
                                    className="w-full h-full object-cover group-hover/img:scale-110 transition-transform duration-500"
                                  />
                                ) : (
                                  <img 
                                    src={media.media_url} 
                                    alt={media.description} 
                                    className="w-full h-full object-cover group-hover/img:scale-110 transition-transform duration-500"
                                    referrerPolicy="no-referrer"
                                  />
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover/img:opacity-100 transition-opacity duration-300 flex items-end p-2 sm:p-3">
                                  <span className="text-[8px] sm:text-[9px] text-white font-bold uppercase tracking-widest">
                                    {media.comparison_type === 'before' ? 'Vorher' : 'Nachher'}
                                  </span>
                                </div>
                                <div className="absolute top-2 left-2 px-1.5 py-0.5 bg-white/90 backdrop-blur-sm text-[8px] font-extrabold text-slate-800 rounded-lg uppercase tracking-tighter">
                                  {media.comparison_type === 'before' ? 'V' : 'N'}
                                </div>
                              </div>
                            ))}
                          </div>
                          <p className="mt-4 text-[9px] sm:text-[10px] font-bold text-slate-400 text-center uppercase tracking-widest italic">Dokumentiert am {new Date(dashboardData.reports[0].created_at).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {activeTab === 'invoices' && (
              <div className="bg-white rounded-2xl sm:rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="p-6 sm:p-10 border-b border-slate-50 flex items-center justify-between bg-white">
                  <div>
                    <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-800 tracking-tight">Finanzübersicht</h2>
                    <p className="text-xs sm:text-sm text-slate-500 font-medium">Alle Rechnungen und Zahlungsbelege auf einen Blick.</p>
                  </div>
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-amber-50 text-amber-500 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-inner">
                    <FileText size={20} className="sm:size-6" />
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm min-w-[600px] sm:min-w-0">
                    <thead>
                      <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        <th className="px-6 sm:px-10 py-4 sm:py-5">Identifikator</th>
                        <th className="px-6 sm:px-10 py-4 sm:py-5">Ausstellung</th>
                        <th className="px-6 sm:px-10 py-4 sm:py-5">Netto-Betrag</th>
                        <th className="px-6 sm:px-10 py-4 sm:py-5">Status</th>
                        <th className="px-6 sm:px-10 py-4 sm:py-5 text-right">Beleg</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {dashboardData?.invoices.map((inv: any) => (
                        <tr key={inv.id} className="hover:bg-slate-50/50 transition-colors group text-xs sm:text-sm">
                          <td className="px-6 sm:px-10 py-4 sm:py-6">
                            <span className="font-mono font-bold text-slate-700 bg-slate-100 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[10px] sm:text-xs group-hover:bg-white transition-colors">
                              {inv.invoice_number || `#INV-2026-${inv.id}`}
                            </span>
                          </td>
                          <td className="px-6 sm:px-10 py-4 sm:py-6 text-slate-500 font-medium">
                            {parseLocalDate(inv.date).toLocaleDateString('de-DE')}
                          </td>
                          <td className="px-6 sm:px-10 py-4 sm:py-6 font-display font-bold text-slate-800 text-sm sm:text-base">
                            {inv.amount.toFixed(2)}€
                          </td>
                          <td className="px-6 sm:px-10 py-4 sm:py-6">
                            <span className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-[9px] sm:text-[10px] font-bold uppercase tracking-wider ${
                              inv.status === 'paid' 
                                ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                                : 'bg-amber-50 text-amber-600 border border-amber-100'
                            }`}>
                              <div className={`w-1 sm:w-1.5 sm:h-1.5 rounded-full ${inv.status === 'paid' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
                              {inv.status === 'paid' ? 'Bezahlt' : 'Offen'}
                            </span>
                          </td>
                          <td className="px-6 sm:px-10 py-4 sm:py-6 text-right">
                            <button 
                              onClick={() => handleDownloadPDF(inv)}
                              className="group flex items-center gap-1.5 sm:gap-2 bg-slate-50 hover:bg-brand-blue text-brand-blue hover:text-white px-3 sm:px-5 py-2 sm:py-2.5 rounded-lg sm:rounded-xl ml-auto transition-all shadow-sm active:scale-95"
                            >
                              <Download size={12} className="sm:size-[14px]" />
                              <span className="text-[9px] sm:text-[10px] font-bold uppercase">PDF</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'appointments' && (
              <div className="bg-white rounded-2xl sm:rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="p-6 sm:p-10 border-b border-slate-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white">
                  <div>
                    <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-800 tracking-tight">Einsatzplan</h2>
                    <p className="text-xs sm:text-sm text-slate-500 font-medium">Verwalten Sie Ihre geplanten Internen Reinigungstermine.</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    {customerAppointments && customerAppointments.length > 0 && (
                      <button
                        onClick={handleDownloadAppointmentsPDF}
                        className="flex items-center gap-2 bg-slate-50 border border-slate-200 text-slate-700 px-5 py-3 rounded-xl sm:rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-slate-100 transition-all shadow-sm cursor-pointer"
                      >
                        <Download size={14} />
                        <span>PDF herunterladen</span>
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setBookingError('');
                        setIsNewAppModalOpen(true);
                      }}
                      className="flex items-center gap-2 bg-brand-blue text-white px-5 py-3 rounded-xl sm:rounded-2xl text-xs font-bold uppercase tracking-widest hover:bg-blue-700 transition-colors shadow-lg shadow-blue-100 shrink-0 cursor-pointer"
                    >
                      <Plus size={14} />
                      <span>Neuen Termin planen</span>
                    </button>
                  </div>
                </div>
                <div className="p-6 sm:p-10 space-y-4 sm:space-y-6 text-left">
                  {customerAppointments.length > 0 ? (
                    <div className="space-y-4 w-full">
                      {[...customerAppointments].sort((a, b) => {
                        const dateA = new Date(`${a.date}T${a.startTime || '00:00'}`);
                        const dateB = new Date(`${b.date}T${b.startTime || '00:00'}`);
                        return dateB.getTime() - dateA.getTime();
                      }).map((app: any) => (
                        <div key={app.id} className="flex flex-col sm:flex-row items-center justify-between p-6 sm:p-8 bg-slate-50/50 rounded-2xl sm:rounded-[2rem] border border-slate-100 hover:bg-white hover:shadow-md transition-all group overflow-hidden relative text-left w-full">
                          <div className="absolute -right-4 -top-4 w-24 h-24 bg-brand-blue/5 rounded-full blur-2xl group-hover:bg-brand-blue/10 transition-colors" />
                          <div className="flex items-center gap-5 sm:gap-8 z-10 w-full sm:w-auto">
                            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white rounded-xl sm:rounded-2xl flex flex-col items-center justify-center shadow-sm border border-slate-100 shrink-0">
                              <span className="text-[9px] sm:text-[10px] font-bold text-brand-blue uppercase tracking-tighter">
                                {parseLocalDate(app.date).toLocaleString('de-DE', { month: 'short' })}
                              </span>
                              <span className="text-2xl sm:text-3xl font-display font-black text-slate-800 leading-none">
                                {parseLocalDate(app.date).getDate()}
                              </span>
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2 sm:gap-3 mb-1 flex-wrap">
                                <p className="font-display font-bold text-slate-800 text-lg sm:text-xl leading-tight">
                                  {app.serviceType}
                                </p>
                              </div>
                              <div className="flex flex-wrap items-center gap-x-3 sm:gap-x-4 gap-y-1 text-slate-400 font-medium text-xs sm:text-sm">
                                <span className="flex items-center gap-1.5"><Clock size={12} className="sm:size-[14px]" /> {app.startTime} bis {app.endTime || '--:--'} Uhr</span>
                                <span className="flex items-center gap-1.5 text-xs text-slate-400">Termindauer: {app.durationHours || 3} Std. {app.durationInWords ? `(${app.durationInWords})` : ''}</span>
                                
                                {app.status === 'Bestätigt' && (
                                  <span className="flex items-center gap-1.5 text-emerald-600 font-bold uppercase text-[9px] sm:text-[10px] tracking-wider"><CheckCircle2 size={12} className="sm:size-[14px]" /> Bestätigt</span>
                                )}
                                {app.status === 'Angefragt' && (
                                  <span className="flex items-center gap-1.5 text-amber-600 font-bold uppercase text-[9px] sm:text-[10px] tracking-wider"><Clock size={12} className="sm:size-[14px]" /> Angefragt</span>
                                )}
                                {app.status === 'Abgelehnt' && (
                                  <span className="flex items-center gap-1.5 text-rose-600 font-bold uppercase text-[9px] sm:text-[10px] tracking-wider"><X size={12} className="sm:size-[14px]" /> Abgelehnt</span>
                                )}
                                {app.status === 'Erledigt' && (
                                  <span className="flex items-center gap-1.5 text-slate-500 font-bold uppercase text-[9px] sm:text-[10px] tracking-wider"><CheckCircle2 size={12} className="sm:size-[14px]" /> Erledigt</span>
                                )}
                              </div>
                              {app.notes && (
                                <p className="text-slate-500 text-xs mt-2 italic bg-white/70 p-2 rounded-lg border border-slate-100 max-w-xl">
                                  Hinweis: {app.notes}
                                </p>
                              )}
                            </div>
                          </div>
                          
                          {app.status === 'Angefragt' && (
                            <div className="mt-5 sm:mt-0 z-10 flex w-full sm:w-auto gap-3 shrink-0">
                              <button 
                                onClick={async () => {
                                  if (confirm("Möchten Sie diesen Termin wirklich stornieren?")) {
                                    try {
                                      await fetchAPI(`/api/customer-appointments/${app.id}`, { method: 'DELETE' });
                                      if (clientData) fetchCustomerAppointments(clientData.id);
                                    } catch (err) {
                                      console.error(err);
                                    }
                                  }
                                }}
                                className="flex-1 sm:flex-none px-4 py-2 border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-100 hover:bg-red-50/50 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-colors duration-200"
                              >
                                Stornieren
                              </button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-16 sm:py-24 flex flex-col items-center gap-5 sm:gap-6 w-full">
                      <div className="w-20 h-20 sm:w-24 sm:h-24 bg-slate-50 rounded-full flex items-center justify-center text-slate-200">
                        <Calendar size={36} className="sm:size-[48px]" />
                      </div>
                      <div className="space-y-1 px-4">
                        <p className="text-slate-500 font-bold text-lg sm:text-xl">Keine geplanten Termine</p>
                        <p className="text-slate-400 text-xs sm:text-sm max-w-xs mx-auto">Aktuell sind keine internen Einsätze für Ihre Objekte geplant. Benötigen Sie eine Reinigung?</p>
                      </div>
                      <button 
                        onClick={() => {
                          setBookingError('');
                          setIsNewAppModalOpen(true);
                        }}
                        className="bg-brand-blue text-white px-8 py-3.5 sm:px-10 sm:py-4 rounded-xl sm:rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-xl shadow-blue-100 flex items-center gap-2 group text-sm"
                      >
                        <Sparkles className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                        Termin planen
                        <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'history' && (
              <div className="space-y-6 sm:space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 px-2 sm:px-4">
                  <div>
                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight">Reinigungshistorie</h2>
                    <p className="text-xs sm:text-sm text-slate-500 font-medium">Rückblick über Ihre abgeschlossenen Serviceleistungen.</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest bg-slate-100 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl border border-slate-200/50">
                      {dashboardData?.reports.length} Berichte
                    </span>
                  </div>
                </div>

                {dashboardData?.reports.length > 0 ? (
                  <div className="space-y-6 sm:space-y-8">
                    {dashboardData.reports.map((report: any) => (
                      <div key={report.id} className="bg-white rounded-2xl sm:rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden group hover:shadow-md transition-shadow">
                        <div className="p-6 sm:p-10 border-b border-slate-50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 bg-slate-50/30">
                          <div className="flex items-center gap-4 sm:gap-6">
                            <div className="w-14 h-14 sm:w-16 sm:h-16 bg-white rounded-xl sm:rounded-[1.5rem] flex flex-col items-center justify-center shadow-sm border border-slate-100 shrink-0">
                              <span className="text-[9px] sm:text-[10px] font-bold text-slate-400 uppercase">
                                {parseLocalDate(report.appointment_date).toLocaleString('de-DE', { month: 'short' })}
                              </span>
                              <span className="text-xl sm:text-2xl font-display font-black text-slate-800 leading-none">{parseLocalDate(report.appointment_date).getDate()}</span>
                            </div>
                            <div>
                              <p className="text-[9px] sm:text-[10px] font-bold text-brand-blue uppercase tracking-widest mb-1 leading-none">Dokumentierter Einsatz</p>
                              <h3 className="font-display text-xl sm:text-2xl font-extrabold text-slate-800 tracking-tight">
                                {parseLocalDate(report.appointment_date).toLocaleDateString('de-DE', { day: '2-digit', month: 'long', year: 'numeric' })}
                              </h3>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 w-full sm:w-auto">
                            <span className="flex-1 sm:flex-none text-center px-4 py-2 sm:py-2.5 bg-emerald-50 text-emerald-600 rounded-xl text-[9px] sm:text-[10px] font-bold uppercase tracking-widest border border-emerald-100">
                              Abgeschlossen
                            </span>
                          </div>
                        </div>
                        <div className="p-6 sm:p-10">
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12">
                            <div className="space-y-6 sm:space-y-8">
                              <div>
                                <h4 className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 sm:mb-6 flex items-center gap-2">
                                  <ListChecks size={14} className="text-brand-blue" /> Leistungsumfang
                                </h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                  {report.checklist.map((item: any) => (
                                    <div key={item.id} className="flex items-center gap-3 p-3 sm:p-4 bg-slate-50/50 rounded-xl sm:rounded-2xl border border-slate-100/50">
                                      <div className={`w-5 h-5 sm:w-6 sm:h-6 rounded-lg flex items-center justify-center shrink-0 ${item.is_completed ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-300"}`}>
                                        <CheckCircle2 size={12} className="sm:size-[14px]" />
                                      </div>
                                      <span className={`text-xs sm:text-sm font-medium ${item.is_completed ? "text-slate-700" : "text-slate-400 line-through decoration-slate-300"}`}>{item.task_name}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                              {report.notes && (
                                <div className="p-5 sm:p-6 bg-blue-50/30 rounded-2xl sm:rounded-3xl border border-blue-100/50 relative overflow-hidden group/note">
                                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover/note:opacity-10 transition-opacity">
                                    <Sparkles size={32} className="sm:size-[40px] text-brand-blue" />
                                  </div>
                                  <h4 className="text-[10px] font-extrabold text-brand-blue uppercase tracking-[0.2em] mb-2 sm:mb-3">Notiz vom Team</h4>
                                  <p className="text-slate-600 text-xs sm:text-sm leading-relaxed italic">"{report.notes}"</p>
                                </div>
                              )}
                            </div>
                            <div className="space-y-6 sm:space-y-8">
                              <h4 className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 sm:mb-6 flex items-center gap-2">
                                <ImageIcon size={14} className="text-brand-blue" /> Dokumentationsmedien
                              </h4>
                              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                                {report.gallery.map((media: any) => (
                                  <div key={media.id} className="group relative cursor-pointer" onClick={() => setSelectedReport(report)}>
                                    <div className="aspect-video rounded-xl sm:rounded-[1.5rem] overflow-hidden border border-slate-100 shadow-sm group-hover:shadow-md transition-all">
                                      {media.media_type === 'video' ? (
                                        <div className="relative w-full h-full">
                                          <video 
                                            src={media.media_url} 
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                          />
                                          <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                                            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-brand-blue shadow-lg">
                                              <Play size={16} className="sm:size-[20px]" fill="currentColor" />
                                            </div>
                                          </div>
                                        </div>
                                      ) : (
                                        <img 
                                          src={media.media_url} 
                                          alt={media.description} 
                                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                          referrerPolicy="no-referrer"
                                        />
                                      )}
                                    </div>
                                    <div className="absolute top-2 left-2 sm:top-3 sm:left-3 px-1.5 py-0.5 sm:px-2 sm:py-1 bg-white/90 backdrop-blur-sm text-slate-800 text-[8px] sm:text-[9px] font-black rounded-lg uppercase tracking-tight shadow-sm border border-white/50">
                                      {media.comparison_type === 'before' ? 'Vorher' : 'Nachher'}
                                    </div>
                                    {media.description && (
                                      <div className="mt-2 px-1 text-[9px] sm:text-[10px] text-slate-400 font-medium truncate italic">
                                        {media.description}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                              <button 
                                onClick={() => setSelectedReport(report)}
                                className="w-full bg-slate-50 hover:bg-slate-100 text-brand-blue py-3.5 sm:py-4 rounded-xl sm:rounded-2xl text-[10px] sm:text-xs font-bold uppercase tracking-widest transition-all active:scale-[0.98] border border-slate-100"
                              >
                                Gesamten Bericht öffnen
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="bg-white p-16 sm:p-24 rounded-2xl sm:rounded-[3rem] border border-slate-100 shadow-sm text-center flex flex-col items-center gap-5 sm:gap-6">
                    <div className="w-20 h-20 sm:w-24 sm:h-24 bg-slate-50 rounded-full flex items-center justify-center text-slate-200">
                      <History size={36} className="sm:size-[48px]" />
                    </div>
                    <div className="space-y-1 px-4">
                      <p className="text-slate-500 font-bold text-lg sm:text-xl">Noch keine Einsätze</p>
                      <p className="text-slate-400 text-xs sm:text-sm max-w-xs mx-auto">Sobald der erste Service für Sie durchgeführt wurde, finden Sie hier alle Details und Berichte.</p>
                    </div>
                  </div>
                )}
              </div>
            )}
            {activeTab === 'worked_hours' && (
              <ClientWorkedHours clientId={clientData?.id || ''} />
            )}

            {activeTab === 'documents' && (
              <div className="bg-white rounded-2xl sm:rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500 relative">
                {isUploading && (
                  <div className="absolute inset-0 bg-white/90 backdrop-blur-sm z-[60] flex flex-col items-center justify-center animate-in fade-in duration-300">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 border-4 border-brand-blue border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="text-slate-800 font-extrabold text-lg sm:text-xl tracking-tight">Synchronisierung...</p>
                    <p className="text-slate-500 text-xs sm:text-sm font-medium">Ihre Datei wird sicher an unser Team übertragen.</p>
                  </div>
                )}
                
                <div className="p-6 sm:p-10 border-b border-slate-50 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 sm:gap-8 bg-white">
                  <div className="flex flex-col gap-2 w-full md:w-auto">
                    <div className="flex items-center gap-4 sm:gap-6">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-indigo-50 text-indigo-500 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-inner shrink-0">
                        <Upload size={20} className="sm:size-6" />
                      </div>
                      <div>
                        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-slate-800 tracking-tight">Kundenportal Dokumente</h2>
                        <p className="text-xs sm:text-sm text-slate-500 font-medium">Datenaustausch und vertrauliche Kundenunterlagen.</p>
                      </div>
                    </div>
                    {/* Sub navigation for secure document manager */}
                    <div className="flex bg-slate-100/80 p-1.5 rounded-2xl gap-2 mt-4 max-w-full sm:max-w-md border border-slate-200/40 select-none">
                      <button 
                        onClick={() => setDocSubTab('official')}
                        className={`flex-1 sm:flex-none text-center px-4 py-2.5 rounded-xl text-[10px] sm:text-xs font-black transition-all uppercase tracking-wider ${docSubTab === 'official' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50/50'}`}
                      >
                        Vom Team freigegeben ({customerDocuments.length})
                      </button>
                      <button 
                        onClick={() => setDocSubTab('shared')}
                        className={`flex-1 sm:flex-none text-center px-4 py-2.5 rounded-xl text-[10px] sm:text-xs font-black transition-all uppercase tracking-wider ${docSubTab === 'shared' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-500 hover:text-slate-950 hover:bg-slate-50/50'}`}
                      >
                        Von mir geteilt ({sharedFiles.length})
                      </button>
                    </div>
                  </div>

                  {docSubTab === 'shared' && (
                    <button 
                      onClick={() => {
                        setDocTitle('');
                        setDocComment('');
                        setDocFile(null);
                        setIsDocModalOpen(true);
                      }}
                      className="w-full md:w-auto cursor-pointer bg-brand-blue text-white px-6 py-3.5 sm:px-8 sm:py-4 rounded-xl sm:rounded-2xl font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-3 shadow-xl shadow-blue-100 group active:scale-95 text-xs sm:text-sm"
                    >
                      <div className="w-5 h-5 sm:w-6 sm:h-6 bg-white/20 rounded-lg flex items-center justify-center group-hover:bg-white/30 transition-colors">
                        <Plus size={14} className="sm:size-[16px]" />
                      </div>
                      <span className="font-bold uppercase tracking-widest text-white">Datei teilen</span>
                    </button>
                  )}
                </div>

                <div className="p-6 sm:p-10">
                  {docSubTab === 'official' ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 animate-in fade-in duration-300">
                      {customerDocuments.length === 0 ? (
                        <div className="col-span-full py-16 sm:py-24 text-center bg-slate-50/50 rounded-2xl sm:rounded-[3rem] border-2 border-dashed border-slate-100 flex flex-col items-center gap-5 sm:gap-6">
                          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white rounded-full flex items-center justify-center text-slate-200 shadow-sm">
                            <File size={32} className="sm:size-[40px]" />
                          </div>
                          <div className="space-y-1 px-4">
                            <p className="text-slate-500 font-extrabold text-lg sm:text-xl">Keine freigegebenen Dokumente</p>
                            <p className="text-slate-400 text-xs sm:text-sm max-w-xs mx-auto">Vom Verwaltungsteam freigegebene Dokumente, wie Verträge, Rechnungen oder Berichte, werden hier sicher angezeigt.</p>
                          </div>
                        </div>
                      ) : (
                        customerDocuments.map(doc => {
                          const getBadgeColor = (type: string) => {
                            switch(type) {
                              case 'Vertrag': return 'bg-blue-50 text-blue-700 border-blue-100';
                              case 'Rechnung': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
                              case 'Angebot': return 'bg-amber-50 text-amber-700 border-amber-100';
                              case 'Steuerdokument': return 'bg-purple-50 text-purple-700 border-purple-100';
                              case 'Reinigungsplan': return 'bg-teal-50 text-teal-700 border-teal-100';
                              case 'Einsatzbericht': return 'bg-indigo-50 text-indigo-700 border-indigo-100';
                              default: return 'bg-slate-50 text-slate-700 border-slate-100';
                            }
                          };

                          return (
                            <div key={doc.id} className="bg-white border border-slate-105 rounded-2xl sm:rounded-[2rem] p-4 sm:p-5 hover:shadow-xl transition-all group relative overflow-hidden flex flex-col justify-between">
                              <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-bl-full -mr-16 -mt-16 group-hover:bg-brand-blue/5 transition-colors" />
                              
                              <div>
                                <div className="flex justify-between items-start mb-4 relative z-10">
                                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${getBadgeColor(doc.documentType)}`}>
                                    {doc.documentType}
                                  </span>
                                  <span className="text-[10px] font-mono text-slate-400">
                                    {(doc.fileSize || doc.size) ? `${(((doc.fileSize || doc.size) as number) / 1024 / 1024).toFixed(2)} MB` : 'PDF'}
                                  </span>
                                </div>

                                <div className="space-y-2 sm:space-y-3 relative z-10 mb-4">
                                  <div className="space-y-1">
                                    <h4 className="font-display font-black text-slate-800 text-sm sm:text-base leading-snug group-hover:text-brand-blue transition-colors" title={doc.title}>
                                      {doc.title}
                                    </h4>
                                    <p className="text-[9px] text-slate-400 font-mono truncate">
                                      Datei: {doc.fileName}
                                    </p>
                                    {doc.description && (
                                      <p className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100/60 mt-2 italic whitespace-normal leading-relaxed">
                                        {doc.description}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </div>
                              
                              <div className="flex items-center justify-between text-[9px] sm:text-[10px] text-slate-400 font-bold uppercase tracking-widest pt-3 border-t border-slate-50 relative z-10 w-full mt-2">
                                <span className="flex items-center gap-1">
                                  <Calendar size={10} /> {new Date(doc.createdAt).toLocaleDateString()}
                                </span>
                                {doc.downloadAllowed === false ? (
                                  <span className="px-2.5 py-1.5 bg-rose-50 border border-rose-100 text-rose-600 rounded-lg flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-widest select-none">
                                    🔒 Gesperrt
                                  </span>
                                ) : (
                                  <button 
                                    onClick={() => handleDownloadDoc(doc.id, doc.fileName)}
                                    className="px-3.5 py-1.5 bg-brand-blue hover:bg-blue-700 text-white rounded-lg flex items-center gap-1.5 transition-all text-[9px] font-bold uppercase tracking-widest active:scale-95 shadow-md shadow-blue-50"
                                  >
                                    <Download size={10} /> Download
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 animate-in fade-in duration-300">
                      {sharedFiles.length === 0 ? (
                        <div className="col-span-full py-16 sm:py-24 text-center bg-slate-50/50 rounded-2xl sm:rounded-[3rem] border-2 border-dashed border-slate-100 flex flex-col items-center gap-5 sm:gap-6">
                          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-white rounded-full flex items-center justify-center text-slate-200 shadow-sm">
                            <File size={32} className="sm:size-[40px]" />
                          </div>
                          <div className="space-y-1 px-4">
                            <p className="text-slate-500 font-extrabold text-lg sm:text-xl">Keine Dokumente vorhanden</p>
                            <p className="text-slate-400 text-xs sm:text-sm max-w-xs mx-auto">Teilen Sie Fotos oder relevante Dokumente für Ihre Objekte mit uns.</p>
                          </div>
                        </div>
                      ) : (
                        sharedFiles.map(file => (
                          <div key={file.id} className="bg-white border border-slate-100 rounded-2xl sm:rounded-[2rem] p-4 sm:p-5 hover:shadow-xl transition-all group relative overflow-hidden flex flex-col justify-between">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-bl-full -mr-16 -mt-16 group-hover:bg-brand-blue/5 transition-colors" />
                            
                            <div>
                              <div className="aspect-[4/3] bg-slate-50 rounded-xl sm:rounded-2xl mb-4 sm:mb-5 flex items-center justify-center overflow-hidden border border-slate-100/50 group-hover:border-brand-blue/20 transition-all relative">
                                {file.file_type.startsWith('image/') ? (
                                  <img 
                                    src={file.file_path} 
                                    alt={file.file_name} 
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                    referrerPolicy="no-referrer"
                                  />
                                ) : (
                                  <div className="flex flex-col items-center gap-2">
                                    <File size={36} className="sm:size-[48px] text-slate-200" />
                                    <span className="text-[9px] sm:text-[10px] font-black text-slate-300 uppercase tracking-tighter">
                                      {file.file_name.split('.').pop()}
                                    </span>
                                  </div>
                                )}
                                <div className="absolute inset-0 bg-brand-blue/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                              </div>

                              <div className="space-y-2 sm:space-y-3 relative z-10 mb-4">
                                <div className="space-y-1">
                                  <p className="text-[9px] sm:text-[10px] font-black text-brand-blue uppercase tracking-widest leading-none mb-1">
                                    {file.uploaded_by === 'admin' ? 'Vom Team (Firma)' : 'Von Ihnen'}
                                  </p>
                                  <p className="font-display font-bold text-slate-800 text-xs sm:text-sm leading-snug" title={file.document_title || file.file_name}>
                                    {file.document_title || file.file_name}
                                  </p>
                                  {file.document_title && (
                                    <p className="text-[9px] text-slate-400 font-mono truncate">
                                      Datei: {file.file_name}
                                    </p>
                                  )}
                                  {file.description && (
                                    <p className="text-xs text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100/60 mt-2 italic whitespace-normal leading-relaxed">
                                      {file.description}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex items-center justify-between text-[9px] sm:text-[10px] text-slate-400 font-bold uppercase tracking-widest pt-2 border-t border-slate-50 relative z-10 w-full">
                              <span className="flex items-center gap-1"><Calendar size={10} /> {new Date(file.created_at).toLocaleDateString()}</span>
                            </div>
                            
                            <div className="absolute top-3 right-3 sm:top-4 sm:right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 transition-all duration-300 z-20">
                              <a 
                                href={file.file_path} 
                                download 
                                className="w-8 h-8 sm:w-10 sm:h-10 bg-white shadow-xl rounded-lg sm:rounded-xl text-brand-blue hover:bg-brand-blue hover:text-white flex items-center justify-center transition-all border border-slate-100"
                                target="_blank"
                                rel="noreferrer"
                              >
                                <Download size={14} className="sm:size-[18px]" />
                              </a>
                              {file.uploaded_by === 'client' && (
                                <button 
                                  onClick={() => handleDeleteFile(file.id)}
                                  className="w-8 h-8 sm:w-10 sm:h-10 bg-white shadow-xl rounded-lg sm:rounded-xl text-rose-500 hover:bg-rose-500 hover:text-white flex items-center justify-center transition-all border border-slate-100"
                                >
                                  <Trash2 size={14} className="sm:size-[18px]" />
                                </button>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>

                {/* Local Modal for client upload */}
                {isDocModalOpen && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col animate-in zoom-in-95 duration-200">
                      <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                        <div>
                          <h3 className="font-display text-lg sm:text-xl font-bold text-slate-800">Dokument teilen</h3>
                          <p className="text-slate-500 text-xs mt-0.5">Teilen Sie Unterlagen, Bestätigungen oder Fotos direkt mit uns.</p>
                        </div>
                        <button 
                          onClick={() => setIsDocModalOpen(false)}
                          className="p-2 hover:bg-slate-200 rounded-full transition-colors"
                        >
                          <X size={18} />
                        </button>
                      </div>

                      <form onSubmit={handleCustomDocumentSubmit} className="p-6 space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-[10px] uppercase font-bold text-slate-600 tracking-wider">Dokument-Bezeichnung *</label>
                          <input 
                            type="text" 
                            placeholder="z.B. Foto, Nachweis, Notiz, etc." 
                            value={docTitle}
                            onChange={(e) => setDocTitle(e.target.value)}
                            required
                            className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] uppercase font-bold text-slate-600 tracking-wider">Kommentar / Beschreibung (optional)</label>
                          <textarea 
                            placeholder="Nachricht oder Notiz für unser Team..." 
                            rows={3}
                            value={docComment}
                            onChange={(e) => setDocComment(e.target.value)}
                            className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[10px] uppercase font-bold text-slate-600 tracking-wider">Datei auswählen *</label>
                          <div className="border-2 border-dashed border-slate-200 rounded-xl p-4 bg-slate-50 hover:bg-slate-100/50 transition-all flex flex-col items-center justify-center gap-2 relative">
                            {docFile ? (
                              <div className="flex items-center gap-3 text-sm text-slate-800 font-medium w-full justify-between">
                                <div className="flex items-center gap-2">
                                  <File size={20} className="text-brand-blue shrink-0" />
                                  <div className="overflow-hidden">
                                    <p className="truncate max-w-[200px] text-xs font-bold">{docFile.name}</p>
                                    <p className="text-[9px] text-slate-400">{(docFile.size / 1024 / 1024).toFixed(2)} MB</p>
                                  </div>
                                </div>
                                <button 
                                  type="button" 
                                  onClick={() => setDocFile(null)}
                                  className="text-[11px] text-red-500 font-bold hover:underline"
                                >
                                  Löschen
                                </button>
                              </div>
                            ) : (
                              <>
                                <Upload className="text-slate-400" size={20} />
                                <p className="text-[11px] text-slate-500 text-center font-medium">Datei auswählen</p>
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

                        <div className="pt-2 flex gap-3">
                          <button 
                            type="submit"
                            disabled={isUploading}
                            className="flex-1 bg-brand-blue text-white py-3 rounded-xl font-bold hover:bg-blue-700 transition-all text-sm flex items-center justify-center gap-2"
                          >
                            <span>Senden</span>
                          </button>
                          <button 
                            type="button"
                            onClick={() => setIsDocModalOpen(false)}
                            className="flex-1 bg-slate-100 text-slate-600 py-3 rounded-xl font-bold hover:bg-slate-200 transition-all text-center text-sm"
                          >
                            Abbrechen
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            )}
            {activeTab === 'profile' && (
              <div className="space-y-6 sm:space-y-8">
                <div className="bg-white rounded-2xl sm:rounded-[2.5rem] border border-slate-100 shadow-sm p-6 sm:p-10">
                  <h2 className="font-display text-xl sm:text-2xl font-bold mb-6 sm:mb-8 flex items-center gap-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-50 text-brand-blue rounded-xl flex items-center justify-center shadow-inner">
                      <User size={20} className="sm:size-6" />
                    </div>
                    Profil-Informationen
                  </h2>
                  <form onSubmit={async (e) => {
                    e.preventDefault();
                    const formData = new FormData(e.target as HTMLFormElement);
                    try {
                      const data = await fetchAPI('/api/auth/update-profile', {
                        method: 'POST',
                        body: JSON.stringify({
                          id: clientData.id,
                          email: formData.get('email'),
                          name: formData.get('name'),
                          phone: formData.get('phone'),
                          address: formData.get('address'),
                          client_type: formData.get('client_type')
                        })
                      });
                      if (data.success) {
                        alert('Profil erfolgreich aktualisiert!');
                        const updatedClient = { ...clientData, ...data.user, session_token: clientData?.session_token };
                        setClientData(updatedClient);
                        localStorage.setItem('client_data', JSON.stringify(updatedClient));
                      }
                    } catch (err: any) {
                      alert(err.message || 'Fehler beim Aktualisieren des Profils');
                    }
                  }} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Name</label>
                        <input name="name" defaultValue={clientData.name} required className="w-full bg-slate-50 border-slate-100 focus:bg-white focus:ring-2 focus:ring-brand-blue/20 rounded-xl px-4 py-3 sm:py-3.5 text-sm transition-all" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">E-Mail (Login-Alternative)</label>
                        <input name="email" type="email" defaultValue={clientData.email} required className="w-full bg-slate-50 border-slate-100 focus:bg-white focus:ring-2 focus:ring-brand-blue/20 rounded-xl px-4 py-3 sm:py-3.5 text-sm transition-all" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Telefon</label>
                        <input name="phone" defaultValue={clientData.phone} className="w-full bg-slate-50 border-slate-100 focus:bg-white focus:ring-2 focus:ring-brand-blue/20 rounded-xl px-4 py-3 sm:py-3.5 text-sm transition-all" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Adresse</label>
                        <input name="address" defaultValue={clientData.address} className="w-full bg-slate-50 border-slate-100 focus:bg-white focus:ring-2 focus:ring-brand-blue/20 rounded-xl px-4 py-3 sm:py-3.5 text-sm transition-all" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Kundentyp</label>
                        <select name="client_type" defaultValue={clientData.client_type || 'private'} className="w-full bg-slate-50 border-slate-100 focus:bg-white focus:ring-2 focus:ring-brand-blue/20 rounded-xl px-4 py-3 sm:py-3.5 text-sm transition-all">
                          <option value="private">Privatperson</option>
                          <option value="company">Unternehmen / Gewerbe</option>
                        </select>
                      </div>
                    </div>
                    <button type="submit" className="w-full sm:w-auto bg-brand-blue text-white px-8 py-3.5 sm:py-4 rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-[0.98] text-sm">
                      Profil speichern
                    </button>
                  </form>
                </div>

                <div className="bg-white rounded-2xl sm:rounded-[2.5rem] border border-slate-100 shadow-sm p-6 sm:p-10">
                  <h2 className="font-display text-xl sm:text-2xl font-bold mb-6 sm:mb-8 flex items-center gap-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-slate-50 text-slate-600 rounded-xl flex items-center justify-center shadow-inner">
                      <Lock size={20} className="sm:size-6" />
                    </div>
                    Passwort ändern
                  </h2>
                    <form onSubmit={async (e) => {
                      e.preventDefault();
                      const oldPassword = (e.target as any).oldPassword.value;
                      const newPassword = (e.target as any).newPassword.value;
                      try {
                        const data = await fetchAPI('/api/auth/change-password', {
                          method: 'POST',
                          body: JSON.stringify({ type: 'client', id: clientData.id, oldPassword, newPassword })
                        });
                        if (data.success) {
                          alert('Passwort erfolgreich geändert!');
                          (e.target as any).reset();
                        }
                      } catch (err: any) {
                        alert(err.message || 'Fehler beim Ändern des Passworts');
                      }
                    }} className="space-y-5 max-w-md">
                    <div className="space-y-2">
                      <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Aktuelles Passwort</label>
                      <input name="oldPassword" type="password" required className="w-full bg-slate-50 border-slate-100 focus:bg-white focus:ring-2 focus:ring-brand-blue/20 rounded-xl px-4 py-3 sm:py-3.5 text-sm transition-all" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-widest pl-1">Neues Passwort</label>
                      <input name="newPassword" type="password" required className="w-full bg-slate-50 border-slate-100 focus:bg-white focus:ring-2 focus:ring-brand-blue/20 rounded-xl px-4 py-3 sm:py-3.5 text-sm transition-all" />
                    </div>
                    <button type="submit" className="w-full bg-slate-900 text-white px-8 py-3.5 sm:py-4 rounded-xl font-bold hover:bg-black transition-all shadow-lg active:scale-[0.98] text-sm">
                      Passwort aktualisieren
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* Modal for internal scheduling */}
            {isNewAppModalOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
                <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col animate-in zoom-in-95 duration-200">
                  <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <div>
                      <h3 className="font-display text-lg sm:text-xl font-bold text-slate-800">Neuen Reinigungstermin planen</h3>
                      <p className="text-slate-500 text-xs mt-0.5">Wählen Sie das Datum und die gewünschte Uhrzeit aus.</p>
                    </div>
                    <button 
                      type="button"
                      onClick={() => setIsNewAppModalOpen(false)}
                      className="p-2 hover:bg-slate-200 rounded-full transition-colors"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <form onSubmit={handleBookingSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto custom-scrollbar">
                    {bookingError && (
                      <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl flex items-start gap-3">
                        <AlertCircle className="text-rose-500 shrink-0 mt-0.5" size={16} />
                        <p className="text-xs text-rose-600 font-bold">{bookingError}</p>
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-bold text-slate-600 tracking-wider">Service-Art / Reinigungstyp *</label>
                      <select
                        value={newAppServiceType}
                        onChange={(e) => {
                          setNewAppServiceType(e.target.value);
                          setNewAppTime('');
                        }}
                        required
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue"
                      >
                        <option value="Unterhaltsreinigung">Unterhaltsreinigung (Standard)</option>
                        <option value="Grundreinigung">Grundreinigung (Deep Cleaning)</option>
                        <option value="Endreinigung nach Umzug">Endreinigung nach Umzug</option>
                        <option value="Fensterreinigung">Fensterreinigung</option>
                        <option value="Airbnb-Reinigung">Airbnb-Reinigung</option>
                        <option value="Sonderreinigung">Sonderreinigung (Spezialauftrag)</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-bold text-slate-600 tracking-wider">Reinigungsdatum *</label>
                      <input 
                        type="date" 
                        min={new Date().toISOString().split('T')[0]}
                        value={newAppDate}
                        onChange={(e) => {
                          setNewAppDate(e.target.value);
                          setNewAppTime('');
                        }}
                        required
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue opacity-100 placeholder:text-slate-400"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-bold text-slate-600 tracking-wider">Gewünschte Uhrzeit *</label>
                      {isLoadingAvailability ? (
                        <div className="flex items-center gap-2.5 py-3 text-slate-500 text-xs font-bold font-mono">
                          <span className="w-4 h-4 rounded-full border-2 border-slate-300 border-t-brand-blue animate-spin" />
                          Wird geprüft...
                        </div>
                      ) : availabilityMsg ? (
                        <div className={`p-3 rounded-xl border text-xs font-bold leading-normal ${
                          availabilityMsg.includes('Airbnb') 
                            ? 'bg-amber-50 border-amber-100 text-amber-700' 
                            : 'bg-rose-50 border-rose-100 text-rose-600'
                        }`}>
                          {availabilityMsg}
                        </div>
                      ) : !newAppDate ? (
                        <p className="text-xs text-slate-400 font-medium py-1">Bitte wählen Sie zuerst ein Datum aus.</p>
                      ) : availableTimeSlots.length === 0 ? (
                        <p className="text-xs text-slate-500 font-bold py-1">Keine freien Zeiten.</p>
                      ) : (
                        <select
                          value={newAppTime}
                          onChange={(e) => setNewAppTime(e.target.value)}
                          required
                          className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue"
                        >
                          <option value="">-- Startzeit wählen --</option>
                          {availableTimeSlots.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot} Uhr
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase font-bold text-slate-600 tracking-wider">Nachricht / Notiz an das Team (optional)</label>
                      <textarea 
                        placeholder="Optionale Notiz oder spezielle Wünsche für Ihren Einsatz..." 
                        rows={3}
                        value={newAppNotes}
                        onChange={(e) => setNewAppNotes(e.target.value)}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>

                    <div className="pt-2 flex gap-3">
                      <button 
                        type="submit"
                        disabled={isBookingSubmitting || !newAppTime}
                        className={`flex-1 text-white py-3 rounded-xl font-bold transition-all text-sm flex items-center justify-center gap-2 ${
                          isBookingSubmitting || !newAppTime 
                            ? 'bg-slate-300 cursor-not-allowed' 
                            : 'bg-brand-blue hover:bg-blue-700 shadow-lg shadow-blue-100'
                        }`}
                      >
                        <span>Termin anfragen</span>
                      </button>
                      <button 
                        type="button"
                        onClick={() => setIsNewAppModalOpen(false)}
                        className="flex-1 bg-slate-100 text-slate-600 py-3 rounded-xl font-bold hover:bg-slate-200 transition-all text-center text-sm"
                      >
                        Abbrechen
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  </main>
</div>
);
};
