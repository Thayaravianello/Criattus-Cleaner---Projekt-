import React, { useState, useEffect, useRef } from 'react';
import { 
  Clock, Plus, Search, Calendar, Edit, Trash2, 
  Eye, FileText, Check, X, Upload, Send, AlertCircle, Info,
  CheckCircle2, DollarSign, Filter, Image as ImageIcon, ChevronDown
} from 'lucide-react';
import { fetchAPI } from '../lib/api';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { COMPANY_INFO } from '../constants';

interface WorkedHour {
  id?: string;
  clientId: string;
  clientName: string;
  serviceType: string;
  serviceDate: string;
  locationName: string;
  address: string;
  quantityUnits: number;
  hoursPerUnit: number;
  totalHours: number;
  hourlyRateNet: number;
  vatRate: number;
  totalNet: number;
  totalVat: number;
  totalGross: number;
  notes: string;
  beforePhotos: string[];
  afterPhotos: string[];
  extraPhotos: string[];
  paymentStatus: string; // 'Aberto' | 'Pago' | 'Pendente' | 'Em revisão'
  createdAt?: string;
  updatedAt?: string;
}

interface MonthlyHourReport {
  id?: string;
  clientId: string;
  clientName: string;
  month: string;
  year: string;
  totalHours: number;
  totalNet: number;
  totalVat: number;
  totalGross: number;
  reportPdfUrl?: string;
  paymentStatus: string;
  sentToClient: boolean;
  createdAt?: string;
}

interface Client {
  id: string;
  name: string;
  email: string;
  client_number: string;
  phone?: string;
  address?: string;
  hourly_rate?: number; // custom per-client rate stored in their document
}

const SERVICE_TYPES = [
  'Airbnb',
  'Casa privada',
  'Apartamento',
  'Escritório',
  'Farmácia',
  'Clínica',
  'Treppenhaus',
  'Gebäudereinigung',
  'Outro serviço'
];

const PAYMENT_STATUSES = [
  { value: 'Aberto', label: 'Offen / Aberto' },
  { value: 'Pago', label: 'Bezahlt / Pago' },
  { value: 'Pendente', label: 'Ausstehend / Pendente' },
  { value: 'Em revisão', label: 'In Prüfung / Em revisão' }
];

const MONTHS = [
  { value: '01', label: 'Januar / Janeiro' },
  { value: '02', label: 'Februar / Fevereiro' },
  { value: '03', label: 'März / Março' },
  { value: '04', label: 'April / Abril' },
  { value: '05', label: 'Mai / Maio' },
  { value: '06', label: 'Juni / Junho' },
  { value: '07', label: 'Juli / Julho' },
  { value: '08', label: 'August / Agosto' },
  { value: '09', label: 'September / Setembro' },
  { value: '10', label: 'Oktober / Outubro' },
  { value: '11', label: 'November / Novembro' },
  { value: '12', label: 'Dezember / Dezembro' }
];

export default function AdminWorkedHours() {
  const [loading, setLoading] = useState(true);
  const [clients, setClients] = useState<Client[]>([]);
  const [workedHours, setWorkedHours] = useState<WorkedHour[]>([]);
  const [reports, setReports] = useState<MonthlyHourReport[]>([]);
  
  // Custom rates mapping
  const [clientRates, setClientRates] = useState<Record<string, number>>({});

  // Filters state
  const [filterClient, setFilterClient] = useState<string>('');
  const [filterMonth, setFilterMonth] = useState<string>('06'); // default June
  const [filterYear, setFilterYear] = useState<string>('2026'); // reference 2026

  // Form states
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [clientId, setClientId] = useState('');
  const [serviceType, setServiceType] = useState('Airbnb');
  const [serviceDate, setServiceDate] = useState('2026-06-10');
  const [locationName, setLocationName] = useState('');
  const [address, setAddress] = useState('');
  const [quantityUnits, setQuantityUnits] = useState(1);
  const [hoursPerUnit, setHoursPerUnit] = useState(3);
  const [manualHours, setManualHours] = useState<string>('');
  const [hourlyRateNet, setHourlyRateNet] = useState(18);
  const [vatRate, setVatRate] = useState(19);
  const [notes, setNotes] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('Aberto');

  // Photo uploads
  const [beforePhotos, setBeforePhotos] = useState<string[]>([]);
  const [afterPhotos, setAfterPhotos] = useState<string[]>([]);
  const [extraPhotos, setExtraPhotos] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState<string | null>(null); // 'before' | 'after' | 'extra'

  // Ref for photo modals or file triggers
  const fileInputBeforeRef = useRef<HTMLInputElement>(null);
  const fileInputAfterRef = useRef<HTMLInputElement>(null);
  const fileInputExtraRef = useRef<HTMLInputElement>(null);

  // Photo viewer modal
  const [viewPhotos, setViewPhotos] = useState<WorkedHour | null>(null);

  // Loading error visual fallback
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  // Custom client rate editor modal/row
  const [editingRateClientId, setEditingRateClientId] = useState<string | null>(null);
  const [tempRate, setTempRate] = useState<number>(18);

  useEffect(() => {
    loadData();
  }, []);

  // Update form hourly rate of client when selected
  useEffect(() => {
    if (clientId) {
      const client = clients.find(c => c.id === clientId);
      if (client) {
        setHourlyRateNet(client.hourly_rate || clientRates[clientId] || 18);
        setAddress(client.address || '');
      }
    }
  }, [clientId, clients, clientRates]);

  const loadData = async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      // Load clients
      const clientsList: Client[] = await fetchAPI('/api/admin/clients');
      setClients(clientsList);

      // Extract custom rates
      const rates: Record<string, number> = {};
      clientsList.forEach(c => {
        if (c.hourly_rate) {
          rates[c.id] = c.hourly_rate;
        }
      });
      setClientRates(rates);

      // Load worked hours
      const workedHoursList = await fetchAPI('/api/admin/worked-hours');
      setWorkedHours(workedHoursList);

      // Load reports
      const reportsList = await fetchAPI('/api/admin/monthly-hours-reports');
      setReports(reportsList);
    } catch (err: any) {
      setErrorMessage('Erro ao carregar dados do banco: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const uploadPhotosHandler = async (e: React.ChangeEvent<HTMLInputElement>, type: 'before' | 'after' | 'extra') => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(type);
    setErrorMessage('');

    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append('photos', files[i]);
    }

    try {
      const response = await fetchAPI('/api/admin/worked-hours/upload-multiple', {
        method: 'POST',
        body: formData,
      });

      if (response && response.urls) {
        if (type === 'before') {
          setBeforePhotos(prev => [...prev, ...response.urls]);
        } else if (type === 'after') {
          setAfterPhotos(prev => [...prev, ...response.urls]);
        } else {
          setExtraPhotos(prev => [...prev, ...response.urls]);
        }
        setSuccessMessage('Fotos enviadas com sucesso!');
        setTimeout(() => setSuccessMessage(''), 3000);
      }
    } catch (err: any) {
      setErrorMessage('Falha ao fazer upload das fotos: ' + err.message);
    } finally {
      setIsUploading(null);
      if (e.target) e.target.value = '';
    }
  };

  const deletePhoto = (index: number, type: 'before' | 'after' | 'extra') => {
    if (type === 'before') {
      setBeforePhotos(prev => prev.filter((_, i) => i !== index));
    } else if (type === 'after') {
      setAfterPhotos(prev => prev.filter((_, i) => i !== index));
    } else {
      setExtraPhotos(prev => prev.filter((_, i) => i !== index));
    }
  };

  const saveWorkedHour = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId) {
      setErrorMessage('Selecione um cliente cadastrado.');
      return;
    }

    setLoading(true);
    setErrorMessage('');
    
    // Auto calculate if manualHours is empty
    const resolvedTotalHours = manualHours !== '' ? Number(manualHours) : (quantityUnits * hoursPerUnit);
    const resolvedTotalNet = resolvedTotalHours * hourlyRateNet;
    const resolvedTotalVat = resolvedTotalNet * (vatRate / 100);
    const resolvedTotalGross = resolvedTotalNet + resolvedTotalVat;

    const selectedClient = clients.find(c => c.id === clientId);

    const payload: WorkedHour = {
      clientId,
      clientName: selectedClient?.name || 'Cliente',
      serviceType,
      serviceDate,
      locationName,
      address,
      quantityUnits: Number(quantityUnits),
      hoursPerUnit: Number(hoursPerUnit),
      totalHours: resolvedTotalHours,
      hourlyRateNet: Number(hourlyRateNet),
      vatRate: Number(vatRate),
      totalNet: Number(resolvedTotalNet.toFixed(2)),
      totalVat: Number(resolvedTotalVat.toFixed(2)),
      totalGross: Number(resolvedTotalGross.toFixed(2)),
      notes,
      beforePhotos,
      afterPhotos,
      extraPhotos,
      paymentStatus,
    };

    try {
      if (editingId) {
        await fetchAPI(`/api/admin/worked-hours/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        setSuccessMessage('Registro de horas atualizado com sucesso!');
      } else {
        await fetchAPI('/api/admin/worked-hours', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setSuccessMessage('Registro de horas salvo com sucesso!');
      }

      // Reset form
      resetForm();
      await loadData();
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      setErrorMessage('Erro ao salvar registro: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (record: WorkedHour) => {
    setEditingId(record.id || null);
    setClientId(record.clientId);
    setServiceType(record.serviceType);
    setServiceDate(record.serviceDate);
    setLocationName(record.locationName || '');
    setAddress(record.address || '');
    setQuantityUnits(record.quantityUnits || 1);
    setHoursPerUnit(record.hoursPerUnit || 3);
    setManualHours(record.totalHours !== (record.quantityUnits * record.hoursPerUnit) ? String(record.totalHours) : '');
    setHourlyRateNet(record.hourlyRateNet || 18);
    setVatRate(record.vatRate || 19);
    setNotes(record.notes || '');
    setPaymentStatus(record.paymentStatus || 'Aberto');
    setBeforePhotos(record.beforePhotos || []);
    setAfterPhotos(record.afterPhotos || []);
    setExtraPhotos(record.extraPhotos || []);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Tem certeza de que deseja excluir este registro de horas?')) return;
    setLoading(true);
    try {
      await fetchAPI(`/api/admin/worked-hours/${id}`, { method: 'DELETE' });
      setSuccessMessage('Registro de horas excluído!');
      await loadData();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage('Erro ao excluir registro: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setClientId('');
    setServiceType('Airbnb');
    setServiceDate('2026-06-10');
    setLocationName('');
    setAddress('');
    setQuantityUnits(1);
    setHoursPerUnit(3);
    setManualHours('');
    setHourlyRateNet(18);
    setVatRate(19);
    setNotes('');
    setPaymentStatus('Aberto');
    setBeforePhotos([]);
    setAfterPhotos([]);
    setExtraPhotos([]);
    setShowForm(false);
  };

  const updateClientRate = async (cid: string) => {
    setLoading(true);
    setErrorMessage('');
    try {
      await fetchAPI(`/api/admin/clients/${cid}`, {
        method: 'PUT',
        body: JSON.stringify({ hourly_rate: tempRate })
      });
      setSuccessMessage('Valor da hora do cliente atualizado com sucesso!');
      setEditingRateClientId(null);
      await loadData();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage('Erro ao salvar valor por hora: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Filter items match
  const filteredWorkedHours = workedHours.filter(h => {
    // Client filter
    if (filterClient && h.clientId !== filterClient) return false;
    
    // Month/Year extract
    if (h.serviceDate) {
      const parts = h.serviceDate.split('-'); // YYYY-MM-DD
      if (parts.length >= 2) {
        const year = parts[0];
        const month = parts[1];
        if (filterMonth && month !== filterMonth) return false;
        if (filterYear && year !== filterYear) return false;
      }
    }
    return true;
  });

  // Calculate totals stats based on filter
  const totalHoursFiltered = filteredWorkedHours.reduce((acc, curr) => acc + curr.totalHours, 0);
  const totalNetFiltered = filteredWorkedHours.reduce((acc, curr) => acc + curr.totalNet, 0);
  const totalVatFiltered = filteredWorkedHours.reduce((acc, curr) => acc + curr.totalVat, 0);
  const totalGrossFiltered = filteredWorkedHours.reduce((acc, curr) => acc + curr.totalGross, 0);

  // Helper functions for quarterly and semi-annual month ranges
  const getQuarterMonths = (month: string): string[] => {
    const m = parseInt(month, 10);
    if (m >= 1 && m <= 3) return ['01', '02', '03'];
    if (m >= 4 && m <= 6) return ['04', '05', '06'];
    if (m >= 7 && m <= 9) return ['07', '08', '09'];
    return ['10', '11', '12'];
  };

  const getSemesterMonths = (month: string): string[] => {
    const m = parseInt(month, 10);
    if (m >= 1 && m <= 6) return ['01', '02', '03', '04', '05', '06'];
    return ['07', '08', '09', '10', '11', '12'];
  };

  // Dynamic statistics relative to today or selected period
  const getActualTodayStr = () => {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const r = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${r}`;
  };

  const getActualHoursThisWeek = () => {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Monday of this week
    const monday = new Date(now.setDate(diff));
    monday.setHours(0, 0, 0, 0);
    
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);

    return workedHours.reduce((acc, curr) => {
      if (curr.serviceDate) {
        const parts = curr.serviceDate.split('-');
        if (parts.length === 3) {
          const itemDate = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
          if (itemDate >= monday && itemDate <= sunday) {
            return acc + curr.totalHours;
          }
        }
      }
      return acc;
    }, 0);
  };

  const currentPrefix = `${filterYear}-${filterMonth}`;

  const stats = {
    hoursToday: workedHours.filter(h => h.serviceDate === getActualTodayStr()).reduce((acc, curr) => acc + curr.totalHours, 0),
    hoursThisWeek: getActualHoursThisWeek(),
    hoursThisMonth: workedHours.filter(h => h.serviceDate && h.serviceDate.startsWith(currentPrefix)).reduce((acc, curr) => acc + curr.totalHours, 0),
    revenueThisMonth: workedHours.filter(h => h.serviceDate && h.serviceDate.startsWith(currentPrefix)).reduce((acc, curr) => acc + curr.totalNet, 0),
    pendingPaymentClients: Array.from(new Set(
      workedHours
        .filter(h => h.serviceDate && h.serviceDate.startsWith(currentPrefix) && h.paymentStatus !== 'Pago')
        .map(h => h.clientId)
    )).length
  };

  // PDF Export logic supporting different period scopes
  const handleExportPDF = (clientObj: Client, isDirectSend = false, reportType: 'mensal' | 'trimestral' | 'semestral' | 'anual' = 'mensal') => {
    // Filter worked hours based on reportType
    const targetHours = workedHours.filter(h => {
      if (h.clientId !== clientObj.id) return false;
      if (!h.serviceDate) return false;
      const parts = h.serviceDate.split('-'); // YYYY-MM-DD
      if (parts.length < 2) return false;
      const year = parts[0];
      const month = parts[1];
      if (year !== filterYear) return false;
      
      if (reportType === 'mensal') {
        return month === filterMonth;
      } else if (reportType === 'trimestral') {
        const qMonths = getQuarterMonths(filterMonth);
        return qMonths.includes(month);
      } else if (reportType === 'semestral') {
        const sMonths = getSemesterMonths(filterMonth);
        return sMonths.includes(month);
      } else if (reportType === 'anual') {
        return true;
      }
      return false;
    });

    if (targetHours.length === 0) {
      alert(`Nenhum serviço registrado neste período (${reportType}) para este cliente.`);
      return;
    }

    try {
      const doc = new jsPDF();
      
      // Theme colors
      const brandBlue = '#0077ff';
      const slateDark = '#0F172A';

      // Title & Header background (subtle corporate structure)
      doc.setFillColor(15, 23, 42); // slateDark
      doc.rect(0, 0, 210, 40, 'F');

      // Brand Logo replacement
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.text(COMPANY_INFO.name, 15, 20);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(190, 200, 215);
      doc.text('Gebäudereinigung & Dienstleistungen | Stundenabrechnungsbericht', 15, 28);

      // Metainfo column right side in white header block
      doc.setFontSize(8);
      doc.setTextColor(255, 255, 255);
      doc.text(`Datum / Data: ${new Date().toLocaleDateString('de-DE')}`, 150, 18);
      
      let refLabel = '';
      if (reportType === 'mensal') {
        refLabel = `${MONTHS.find(m => m.value === filterMonth)?.label.split(' / ')[0]} ${filterYear}`;
      } else if (reportType === 'trimestral') {
        const m = parseInt(filterMonth, 10);
        const q = m <= 3 ? '1. Quartal (Q1)' : m <= 6 ? '2. Quartal (Q2)' : m <= 9 ? '3. Quartal (Q3)' : '4. Quartal (Q4)';
        refLabel = `${q} ${filterYear}`;
      } else if (reportType === 'semestral') {
        const m = parseInt(filterMonth, 10);
        const s = m <= 6 ? '1. Halbjahr (S1)' : '2. Halbjahr (S2)';
        refLabel = `${s} ${filterYear}`;
      } else if (reportType === 'anual') {
        refLabel = `Jahr / Ano ${filterYear}`;
      }

      doc.text(`Referenz / Referência: ${refLabel}`, 150, 24);

      // Main content body
      doc.setTextColor(15, 23, 42);
      
      // Row 1: Company details & Client Info
      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('DIENSTLEISTER / PRESTADOR DE SERVIÇO', 15, 55);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text([
        COMPANY_INFO.name,
        COMPANY_INFO.address,
        `Tel: ${COMPANY_INFO.phone}`,
        `E-Mail: ${COMPANY_INFO.email}`
      ], 15, 62);

      doc.setFontSize(10);
      doc.setFont('helvetica', 'bold');
      doc.text('KUNDE / CLIENTE', 110, 55);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text([
        clientObj.name,
        clientObj.address || 'Keine Adresse registriert',
        `E-Mail: ${clientObj.email}`,
        `Kunden-Nr / Nº Cliente: ${clientObj.client_number || '-'}`
      ], 110, 62);

      // Section label
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 119, 255); // brandBlue
      
      let secLabel = '';
      if (reportType === 'mensal') secLabel = 'Monatlicher Stundenbericht / Relatório de Horas Mensal';
      else if (reportType === 'trimestral') secLabel = 'Quartals-Stundenbericht / Relatório de Horas Trimestral';
      else if (reportType === 'semestral') secLabel = 'Halbjahres-Stundenbericht / Relatório de Horas Semestral';
      else if (reportType === 'anual') secLabel = 'Jährlicher Stundenbericht / Relatório de Horas Anual';

      doc.text(secLabel, 15, 90);

      // Divider line
      doc.setDrawColor(226, 232, 240);
      doc.line(15, 93, 195, 93);

      // Build services table
      const tableData = targetHours.map(h => [
        h.serviceDate.split('-').reverse().join('.'), // DD.MM.YYYY
        h.serviceType,
        h.locationName || '-',
        `${h.quantityUnits}x`,
        `${h.hoursPerUnit}h`,
        `${h.totalHours} Std.`,
        `${h.hourlyRateNet.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}`,
        `${h.totalNet.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}`,
        h.notes || '-'
      ]);

      autoTable(doc, {
        startY: 98,
        head: [['Datum', 'Service', 'Ort/Unité', 'Menge', 'Std/Einheit', 'Volumen', 'Std-Satz', 'Netto', 'Notiz / Obs']],
        body: tableData,
        theme: 'striped',
        headStyles: {
          fillColor: [0, 119, 255],
          textColor: [255, 255, 255],
          fontSize: 8,
          fontStyle: 'bold'
        },
        bodyStyles: {
          fontSize: 8,
          textColor: [50, 65, 85]
        },
        columnStyles: {
          0: { cellWidth: 20 },
          1: { cellWidth: 25 },
          2: { cellWidth: 25 },
          3: { cellWidth: 12 },
          4: { cellWidth: 18 },
          5: { cellWidth: 18 },
          6: { cellWidth: 15 },
          7: { cellWidth: 18 },
          8: { cellWidth: 'auto' }
        },
        margin: { left: 15, right: 15 }
      });

      // Calculate table bottom safely
      const finalY = (doc as any).lastAutoTable.finalY + 15;

      // Calculate totals for specific target hours
      const rTotalHours = targetHours.reduce((acc, curr) => acc + curr.totalHours, 0);
      const rTotalNet = targetHours.reduce((acc, curr) => acc + curr.totalNet, 0);
      const rTotalVat = targetHours.reduce((acc, curr) => acc + curr.totalVat, 0);
      const rTotalGross = targetHours.reduce((acc, curr) => acc + curr.totalGross, 0);

      // Summary totals box right-aligned
      doc.setFillColor(248, 250, 252);
      doc.rect(110, finalY - 5, 85, 45, 'F');
      doc.setDrawColor(226, 232, 240);
      doc.rect(110, finalY - 5, 85, 45, 'S');

      doc.setFontSize(9);
      doc.setTextColor(71, 85, 105);
      doc.setFont('helvetica', 'normal');
      doc.text(`Gesamtstunden / Total Horas:`, 115, finalY + 5);
      doc.setFont('helvetica', 'bold');
      doc.text(`${rTotalHours.toFixed(2)} h`, 175, finalY + 5);

      doc.setFont('helvetica', 'normal');
      doc.text(`Netto-Betrag / Valor Líquido:`, 115, finalY + 13);
      doc.text(`${rTotalNet.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}`, 175, finalY + 13);

      doc.setFont('helvetica', 'normal');
      doc.text(`MwSt. / IVA (19%):`, 115, finalY + 21);
      doc.text(`${rTotalVat.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}`, 175, finalY + 21);

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(`Brutto-Betrag / Valor Bruto:`, 115, finalY + 31);
      doc.text(`${rTotalGross.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}`, 175, finalY + 31);

      // Business stamp fields / Bank info
      doc.setFontSize(7);
      doc.setTextColor(148, 163, 184);
      doc.text(`Bankdaten: ${COMPANY_INFO.bankName} | IBAN: ${COMPANY_INFO.iban} | BIC: ${COMPANY_INFO.bic}`, 15, finalY + 50);

      if (isDirectSend) {
        return doc.output('blob');
      } else {
        const periodName = reportType === 'mensal' ? `${filterMonth}_${filterYear}` : `${reportType}_${filterYear}`;
        doc.save(`Stundenbericht_${clientObj.name}_${periodName}.pdf`);
        setSuccessMessage(`Relatório ${reportType} PDF baixado com sucesso!`);
        setTimeout(() => setSuccessMessage(''), 3000);
      }
    } catch (err: any) {
      setErrorMessage('Erro ao exportar PDF: ' + err.message);
    }
  };

  const handleGenerateAndSubmitReport = async () => {
    if (!filterClient) {
      alert('Selecione o Cliente nos filtros para poder gerar seu relatório mensal.');
      return;
    }
    const clientObj = clients.find(c => c.id === filterClient);
    if (!clientObj) return;

    if (filteredWorkedHours.length === 0) {
      alert('Não há registros de horas neste mês de referência para gerar um relatório.');
      return;
    }

    setLoading(true);
    setErrorMessage('');
    try {
      // 1. Create a record in client monthly_hour_reports
      const payloadReport = {
        clientId: filterClient,
        clientName: clientObj.name,
        month: filterMonth,
        year: filterYear,
        totalHours: totalHoursFiltered,
        totalNet: Number(totalNetFiltered.toFixed(2)),
        totalVat: Number(totalVatFiltered.toFixed(2)),
        totalGross: Number(totalGrossFiltered.toFixed(2)),
        paymentStatus: 'Aberto',
        sentToClient: false
      };

      const result = await fetchAPI('/api/admin/monthly-hours-reports', {
        method: 'POST',
        body: JSON.stringify(payloadReport),
      });

      if (result && result.id) {
        // 2. Generate PDF blob
        const pdfBlob = handleExportPDF(clientObj, true) as Blob;
        if (pdfBlob) {
          const pdfFile = new File([pdfBlob], `Stundenbericht_${clientObj.name}_${filterMonth}_${filterYear}.pdf`, { type: 'application/pdf' });
          const formData = new FormData();
          formData.append('file', pdfFile);

          // 3. Upload PDF blob via the report's upload route
          const uploadResult = await fetch(`/api/admin/monthly-hours-reports/${result.id}/pdf`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${localStorage.getItem('admin_token') || ''}`
            },
            body: formData
          });

          if (uploadResult.ok) {
            setSuccessMessage(`Relatório gerado com sucesso! Salvo no banco de dados e disponível para o cliente.`);
            // Update worked hours payment status to 'Pendente' or match report
            for (let rec of filteredWorkedHours) {
              if (rec.id) {
                await fetchAPI(`/api/admin/worked-hours/${rec.id}`, {
                  method: 'PUT',
                  body: JSON.stringify({ ...rec, paymentStatus: 'Pendente' })
                });
              }
            }
          }
        }
      }
      await loadData();
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      setErrorMessage('Erro ao gerar/salvar relatório mensal: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSendReportToClient = async (reportId: string) => {
    setLoading(true);
    setErrorMessage('');
    try {
      await fetchAPI(`/api/admin/monthly-hours-reports/${reportId}/send`, { method: 'POST' });
      setSuccessMessage('Relatório mensal enviado para o cliente por e-mail e disponibilizado no Portal!');
      await loadData();
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      setErrorMessage('Falha ao enviar relatório: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteReport = async (reportId: string) => {
    if (!window.confirm('Tem certeza de que deseja excluir este relatório mensal compilado?')) return;
    setLoading(true);
    try {
      await fetchAPI(`/api/admin/monthly-hours-reports/${reportId}`, { method: 'DELETE' });
      setSuccessMessage('Relatório mensal apagado com sucesso!');
      await loadData();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage('Erro ao excluir relatório: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="admin_worked_hours_section" className="space-y-6">
      {errorMessage && (
        <div className="bg-red-50 text-red-600 border border-red-200 p-4 rounded-xl flex items-center gap-3">
          <AlertCircle size={20} className="shrink-0" />
          <span className="text-sm font-semibold">{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div className="bg-emerald-50 text-emerald-600 border border-emerald-200 p-4 rounded-xl flex items-center gap-3">
          <CheckCircle2 size={20} className="shrink-0" />
          <span className="text-sm font-semibold">{successMessage}</span>
        </div>
      )}

      {/* Stats Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Hoje</span>
            <h3 className="text-2xl font-extrabold text-slate-800 mt-1">{stats.hoursToday} h</h3>
          </div>
          <div className="bg-amber-50 p-3 rounded-xl text-amber-600">
            <Clock size={20} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Esta Semana</span>
            <h3 className="text-2xl font-extrabold text-slate-800 mt-1">{stats.hoursThisWeek} h</h3>
          </div>
          <div className="bg-blue-50 p-3 rounded-xl text-blue-600">
            <Calendar size={20} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Este Mês</span>
            <h3 className="text-2xl font-extrabold text-slate-800 mt-1">{stats.hoursThisMonth} h</h3>
          </div>
          <div className="bg-emerald-50 p-3 rounded-xl text-emerald-600">
            <Clock size={20} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Líquido do Mês</span>
            <h3 className="text-2xl font-extrabold text-slate-800 mt-1">€ {stats.revenueThisMonth.toFixed(2)}</h3>
          </div>
          <div className="bg-sky-50 p-3 rounded-xl text-sky-600">
            <DollarSign size={20} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Pagamento Aberto</span>
            <h3 className="text-2xl font-extrabold text-slate-800 mt-1">{stats.pendingPaymentClients} Clientes</h3>
          </div>
          <div className="bg-rose-50 p-3 rounded-xl text-rose-600">
            <AlertCircle size={20} />
          </div>
        </div>
      </div>

      {/* Main Grid View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: Register Log Button & Hour configurations / Clients List */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <h2 className="text-xl font-bold font-display text-slate-800">Ações Administrativas</h2>
            <p className="text-xs font-medium text-slate-400">Registre os serviços efetuados no dia para calcular o acumulado de faturamento automaticamente.</p>
            
            <button
              onClick={() => { resetForm(); setShowForm(true); }}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-4 rounded-xl text-sm transition-all shadow-md shadow-blue-600/10"
            >
              <Plus size={18} /> Novo Registro Diário
            </button>
          </div>

          {/* Client custom hourly price list configuration */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold font-display text-slate-800">Preço por Hora / Cliente</h3>
              <Info size={16} className="text-slate-400" />
            </div>
            <p className="text-xs text-slate-400 font-medium">Configure valores especiais por hora para clientes que fecharam contratos diferenciados.</p>
            
            <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
              {clients.map(c => (
                <div key={c.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                  <div className="min-w-0 flex-1 pr-2">
                    <p className="text-xs font-bold text-slate-800 truncate">{c.name}</p>
                    <p className="text-[10px] text-slate-400 font-medium">Preço Atual: {c.hourly_rate || clientRates[c.id] || 18.00} €/h</p>
                  </div>

                  {editingRateClientId === c.id ? (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <input
                        type="number"
                        className="w-16 p-1.5 bg-white border border-slate-300 text-xs font-bold text-slate-800 rounded-lg text-center"
                        value={tempRate}
                        onChange={(e) => setTempRate(Number(e.target.value))}
                      />
                      <button
                        onClick={() => updateClientRate(c.id)}
                        className="p-1 px-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg"
                      >
                        <Check size={12} />
                      </button>
                      <button
                        onClick={() => setEditingRateClientId(null)}
                        className="p-1 px-1.5 bg-slate-200 hover:bg-slate-300 text-slate-600 rounded-lg"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setEditingRateClientId(c.id);
                        setTempRate(c.hourly_rate || clientRates[c.id] || 18);
                      }}
                      className="p-1.5 px-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-600 rounded-lg transition-all shadow-xs shrink-0"
                    >
                      Alterar
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Filters, List and generated Reports list */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Custom filters panel / Header */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h3 className="text-lg font-bold font-display text-slate-800 flex items-center gap-2">
                <Filter size={18} className="text-blue-600" /> Filtros de Visualização & Relatórios
              </h3>
              
              {filterClient && (
                <div id="report_actions_btns" className="flex items-center gap-2 flex-wrap md:flex-nowrap">
                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                    <span className="text-[10px] font-bold text-slate-500 px-2 uppercase">PDF:</span>
                    <button
                      onClick={() => {
                        const c = clients.find(cl => cl.id === filterClient);
                        if (c) handleExportPDF(c, false, 'mensal');
                      }}
                      className="p-1.5 px-3 hover:bg-white text-slate-700 text-xs font-bold rounded-lg transition-all"
                      title="Baixar Relatório Mensal"
                    >
                      Mensal
                    </button>
                    <button
                      onClick={() => {
                        const c = clients.find(cl => cl.id === filterClient);
                        if (c) handleExportPDF(c, false, 'trimestral');
                      }}
                      className="p-1.5 px-3 hover:bg-white text-slate-700 text-xs font-bold rounded-lg transition-all"
                      title="Baixar Relatório Trimestral"
                    >
                      Trimestral
                    </button>
                    <button
                      onClick={() => {
                        const c = clients.find(cl => cl.id === filterClient);
                        if (c) handleExportPDF(c, false, 'semestral');
                      }}
                      className="p-1.5 px-3 hover:bg-white text-slate-700 text-xs font-bold rounded-lg transition-all"
                      title="Baixar Relatório Semestral"
                    >
                      Semestral
                    </button>
                    <button
                      onClick={() => {
                        const c = clients.find(cl => cl.id === filterClient);
                        if (c) handleExportPDF(c, false, 'anual');
                      }}
                      className="p-1.5 px-3 hover:bg-white text-slate-700 text-xs font-bold rounded-lg transition-all"
                      title="Baixar Relatório Anual"
                    >
                      Anual
                    </button>
                  </div>
                  <button
                    onClick={handleGenerateAndSubmitReport}
                    className="flex items-center gap-1.5 p-2 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all font-sans shadow-md shadow-blue-600/10"
                  >
                    <Plus size={14} /> Gerar Relatório Mensal
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Selecione o Cliente</label>
                <select
                  className="w-full p-2.5 bg-slate-50 border border-slate-100 rounded-xl text-xs font-semibold text-slate-800"
                  value={filterClient}
                  onChange={(e) => setFilterClient(e.target.value)}
                >
                  <option value="">Visualizar Todos Clientes</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Mês de Referência</label>
                <select
                  className="w-full p-2.5 bg-slate-50 border border-slate-100 rounded-xl text-xs font-semibold text-slate-800"
                  value={filterMonth}
                  onChange={(e) => setFilterMonth(e.target.value)}
                >
                  {MONTHS.map(m => (
                    <option key={m.value} value={m.value}>{m.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Ano de Referência</label>
                <select
                  className="w-full p-2.5 bg-slate-50 border border-slate-100 rounded-xl text-xs font-semibold text-slate-800"
                  value={filterYear}
                  onChange={(e) => setFilterYear(e.target.value)}
                >
                  <option value="2026">2026</option>
                  <option value="2027">2027</option>
                  <option value="2025">2025</option>
                </select>
              </div>
            </div>

            {/* Filter totals summary */}
            <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Horas no Filtro</span>
                <p className="text-lg font-extrabold text-slate-800">{totalHoursFiltered.toFixed(2)} h</p>
              </div>
              <div>
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Netto</span>
                <p className="text-lg font-extrabold text-slate-800">€ {totalNetFiltered.toFixed(2)}</p>
              </div>
              <div>
                <span className="text-[10px] font-semibold text-slate-400 uppercase">MwSt. (19%)</span>
                <p className="text-lg font-extrabold text-slate-800">€ {totalVatFiltered.toFixed(2)}</p>
              </div>
              <div>
                <span className="text-[10px] font-semibold text-slate-400 uppercase">Brutto</span>
                <p className="text-lg font-extrabold text-blue-600">€ {totalGrossFiltered.toFixed(2)}</p>
              </div>
            </div>
          </div>

          {/* Worked Hours log List */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <h3 className="text-lg font-bold font-display text-slate-800">Histórico de Horas Realizadas</h3>
            
            {filteredWorkedHours.length === 0 ? (
              <div className="p-10 border border-dashed border-slate-200 rounded-2xl text-center space-y-2">
                <Clock className="mx-auto text-slate-300" size={32} />
                <p className="text-xs font-bold text-slate-500">Nenhum registro encontrado para este filtro.</p>
                <p className="text-[10px] text-slate-400">Adicione um novo registro ou use os seletores acima.</p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-100">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                      <th className="p-3 pl-4">Data</th>
                      <th className="p-3">Cliente</th>
                      <th className="p-3">Serviço</th>
                      <th className="p-3">Unidades</th>
                      <th className="p-3">Total s.</th>
                      <th className="p-3 text-right">Preço Total</th>
                      <th className="p-3 text-center">Fotos</th>
                      <th className="p-3 text-right pr-4">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs text-slate-600 font-medium">
                    {filteredWorkedHours.map(h => (
                      <tr key={h.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="p-3 pl-4 font-bold text-slate-800">
                          {h.serviceDate ? h.serviceDate.split('-').reverse().join('.') : '-'}
                        </td>
                        <td className="p-3">{h.clientName}</td>
                        <td className="p-3">
                          <span className="p-1 px-2.5 rounded-lg bg-blue-50 text-blue-600 font-bold text-[10px]">
                            {h.serviceType}
                          </span>
                        </td>
                        <td className="p-3">
                          {h.quantityUnits}x ({h.hoursPerUnit}h)
                        </td>
                        <td className="p-3 font-bold text-slate-800">{h.totalHours} h</td>
                        <td className="p-3 text-right font-extrabold text-slate-800">
                          € {h.totalGross.toFixed(2)}
                        </td>
                        <td className="p-3 text-center">
                          {((h.beforePhotos || []).length > 0 || (h.afterPhotos || []).length > 0 || (h.extraPhotos || []).length > 0) ? (
                            <button
                              onClick={() => setViewPhotos(h)}
                              className="text-blue-600 hover:text-blue-800 font-bold inline-flex items-center gap-1"
                            >
                              <ImageIcon size={14} /> ({(h.beforePhotos || []).length + (h.afterPhotos || []).length + (h.extraPhotos || []).length})
                            </button>
                          ) : (
                            <span className="text-slate-300">-</span>
                          )}
                        </td>
                        <td className="p-3 text-right pr-4">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => handleEdit(h)}
                              className="p-1 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-colors"
                              title="Editar"
                            >
                              <Edit size={14} />
                            </button>
                            <button
                              onClick={() => h.id && handleDelete(h.id)}
                              className="p-1 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                              title="Excluir"
                            >
                              <Trash2 size={14} />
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

          {/* Compiled Reports section */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <h3 className="text-lg font-bold font-display text-slate-800">Relatórios Mensais Salvos</h3>
            
            {reports.length === 0 ? (
              <div className="p-6 border border-dashed border-slate-200 rounded-2xl text-center space-y-1">
                <FileText className="mx-auto text-slate-300" size={24} />
                <p className="text-xs font-medium text-slate-500">Nenhum relatório gerado no sistema.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {reports.map(rep => {
                  const mText = MONTHS.find(m => m.value === rep.month)?.label.split(' / ')[0] || rep.month;
                  return (
                    <div key={rep.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-bold text-slate-800">{rep.clientName}</p>
                          <span className={`p-0.5 px-2 rounded-lg text-[9px] font-bold ${
                            rep.sentToClient ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-gray-100 text-gray-500'
                          }`}>
                            {rep.sentToClient ? 'Enviado / Notificado' : 'Rascunho'}
                          </span>
                        </div>
                        <p className="text-[10px] font-bold text-slate-400 mt-0.5 uppercase tracking-wider">
                          Mês: {mText} {rep.year} — {rep.totalHours} Horas faturadas
                        </p>
                        <p className="text-[10px] font-medium text-blue-600 mt-0.5">
                          Total Bruto: € {rep.totalGross.toFixed(2)} (Net: € {rep.totalNet.toFixed(2)})
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                        {rep.reportPdfUrl && (
                          <a
                            href={rep.reportPdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 p-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1 shadow-xs transition-all"
                            title="Download PDF"
                          >
                            <FileText size={14} /> PDF
                          </a>
                        )}

                        <button
                          onClick={() => rep.id && handleSendReportToClient(rep.id)}
                          className="bg-blue-600 hover:bg-blue-700 text-white p-2 px-3.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 transition-all shadow-sm"
                          title="Enviar para o cliente por e-mail"
                        >
                          <Send size={12} /> {rep.sentToClient ? 'Reenviar' : 'Enviar / Notificar'}
                        </button>

                        <button
                          onClick={() => rep.id && handleDeleteReport(rep.id)}
                          className="bg-white border border-slate-200 hover:border-red-200 hover:bg-red-50 text-slate-400 hover:text-red-600 p-2 rounded-lg"
                          title="Apagar"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Form Dialog Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-slate-100 max-w-2xl w-full p-6 md:p-8 space-y-6 shadow-2xl relative my-8">
            <button
              onClick={resetForm}
              className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X size={20} />
            </button>

            <div>
              <h3 className="text-xl font-bold font-display text-slate-800">
                {editingId ? 'Editar Registro de Horas' : 'Novo Registro de Horas Realizadas'}
              </h3>
              <p className="text-xs font-medium text-slate-400 mt-1">Insira os dados de trabalho diário faturados para o cliente.</p>
            </div>

            <form onSubmit={saveWorkedHour} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Selecione o Cliente *</label>
                  <select
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                    required
                  >
                    <option value="">-- Escolha um Cliente --</option>
                    {clients.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.client_number})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Tipo de Serviço *</label>
                  <select
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    value={serviceType}
                    onChange={(e) => setServiceType(e.target.value)}
                    required
                  >
                    {SERVICE_TYPES.map(st => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Data do Serviço *</label>
                  <input
                    type="date"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    value={serviceDate}
                    onChange={(e) => setServiceDate(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Nome do Local / Endereço</label>
                  <input
                    type="text"
                    placeholder="ex: Apartamento 3A / Schellingstr."
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    value={locationName}
                    onChange={(e) => setLocationName(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Menge / Unid.</label>
                  <input
                    type="number"
                    min="1"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    value={quantityUnits}
                    onChange={(e) => setQuantityUnits(Number(e.target.value))}
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Horas por Unid.</label>
                  <input
                    type="number"
                    min="0.5"
                    step="0.5"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    value={hoursPerUnit}
                    onChange={(e) => setHoursPerUnit(Number(e.target.value))}
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Valor da Hora Netto (€)</label>
                  <input
                    type="number"
                    min="1"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    value={hourlyRateNet}
                    onChange={(e) => setHourlyRateNet(Number(e.target.value))}
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">IVA / MwSt (%)</label>
                  <input
                    type="number"
                    min="0"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-600"
                    value={vatRate}
                    onChange={(e) => setVatRate(Number(e.target.value))}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Horas Total Manual (Opcional)</label>
                <input
                  type="number"
                  placeholder={`Zufall: ${quantityUnits * hoursPerUnit} h calculados`}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-600"
                  value={manualHours}
                  onChange={(e) => setManualHours(e.target.value)}
                />
                <p className="text-[10px] text-slate-400 mt-1">Preencha caso queira sobrescrever o cálculo automático (unidades x horas/unidade).</p>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Status de Faturamento</label>
                <select
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-600"
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value)}
                >
                  {PAYMENT_STATUSES.map(p => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Observações do Serviço</label>
                <textarea
                  rows={2}
                  placeholder="ex: Foram feitas limpeza geral, troca de roupas de cama..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-600"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              {/* Photo uploaders */}
              <div className="space-y-3 pt-2">
                <p className="text-xs font-bold text-slate-500">Documentação Fotográfica (Upload)</p>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  
                  {/* Before Photos */}
                  <div className="p-3 border border-slate-200 rounded-2xl flex flex-col items-center justify-center bg-slate-50/50">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">Vorher / Antes</span>
                    <input
                      ref={fileInputBeforeRef}
                      type="file"
                      multiple
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => uploadPhotosHandler(e, 'before')}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputBeforeRef.current?.click()}
                      disabled={isUploading !== null}
                      className="p-2 bg-white rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold inline-flex items-center gap-1.5 shadow-xs"
                    >
                      <Upload size={14} /> Upload
                    </button>
                    {isUploading === 'before' && <span className="text-[9px] text-slate-400 animate-pulse mt-1">Carregando...</span>}
                    <div className="flex flex-wrap gap-1 mt-2 justify-center">
                      {beforePhotos.map((p, idx) => (
                        <div key={idx} className="relative w-8 h-8 rounded-lg overflow-hidden border border-slate-200">
                          <img src={p} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          <button
                            type="button"
                            onClick={() => deletePhoto(idx, 'before')}
                            className="absolute inset-0 bg-red-600/70 text-white flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
                          >
                            <X size={10} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* After Photos */}
                  <div className="p-3 border border-slate-200 rounded-2xl flex flex-col items-center justify-center bg-slate-50/50">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">Nachher / Depois</span>
                    <input
                      ref={fileInputAfterRef}
                      type="file"
                      multiple
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => uploadPhotosHandler(e, 'after')}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputAfterRef.current?.click()}
                      disabled={isUploading !== null}
                      className="p-2 bg-white rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold inline-flex items-center gap-1.5 shadow-xs"
                    >
                      <Upload size={14} /> Upload
                    </button>
                    {isUploading === 'after' && <span className="text-[9px] text-slate-400 animate-pulse mt-1">Carregando...</span>}
                    <div className="flex flex-wrap gap-1 mt-2 justify-center">
                      {afterPhotos.map((p, idx) => (
                        <div key={idx} className="relative w-8 h-8 rounded-lg overflow-hidden border border-slate-200">
                          <img src={p} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          <button
                            type="button"
                            onClick={() => deletePhoto(idx, 'after')}
                            className="absolute inset-0 bg-red-600/70 text-white flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
                          >
                            <X size={10} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Extra Photos */}
                  <div className="p-3 border border-slate-200 rounded-2xl flex flex-col items-center justify-center bg-slate-50/50">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">Extra / Finalizado</span>
                    <input
                      ref={fileInputExtraRef}
                      type="file"
                      multiple
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => uploadPhotosHandler(e, 'extra')}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputExtraRef.current?.click()}
                      disabled={isUploading !== null}
                      className="p-2 bg-white rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold inline-flex items-center gap-1.5 shadow-xs"
                    >
                      <Upload size={14} /> Upload
                    </button>
                    {isUploading === 'extra' && <span className="text-[9px] text-slate-400 animate-pulse mt-1">Carregando...</span>}
                    <div className="flex flex-wrap gap-1 mt-2 justify-center">
                      {extraPhotos.map((p, idx) => (
                        <div key={idx} className="relative w-8 h-8 rounded-lg overflow-hidden border border-slate-200">
                          <img src={p} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          <button
                            type="button"
                            onClick={() => deletePhoto(idx, 'extra')}
                            className="absolute inset-0 bg-red-600/70 text-white flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
                          >
                            <X size={10} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={resetForm}
                  className="p-3 px-5 border border-slate-200 rounded-xl hover:bg-slate-50 text-xs font-bold text-slate-600 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="p-3 px-6 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-600/10 flex items-center gap-1.5"
                >
                  <Check size={16} /> Salvar Registro
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* View Photos Modal */}
      {viewPhotos && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl border border-slate-100 max-w-3xl w-full p-6 space-y-4 shadow-2xl relative">
            <button
              onClick={() => setViewPhotos(null)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600"
            >
              <X size={20} />
            </button>

            <h3 className="text-lg font-bold font-display text-slate-800">Galerie: {viewPhotos.clientName}</h3>
            <p className="text-xs text-slate-400 uppercase font-bold tracking-wide">
              {viewPhotos.serviceType} do dia {viewPhotos.serviceDate.split('-').reverse().join('.')}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-h-96 overflow-y-auto pr-1">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase border-b border-slate-100 pb-1 mb-2">Vorher / Antes</p>
                {(viewPhotos.beforePhotos || []).length === 0 ? (
                  <p className="text-[10px] text-slate-400">Sem fotos</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {(viewPhotos.beforePhotos || []).map((p, i) => (
                      <a href={p} target="_blank" rel="noreferrer" key={i} className="block rounded-lg overflow-hidden border border-slate-200 bg-slate-100 h-20">
                        <img src={p} className="w-full h-full object-cover hover:scale-105 transition-transform" referrerPolicy="no-referrer" />
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <p className="text-xs font-bold text-slate-500 uppercase border-b border-slate-100 pb-1 mb-2">Nachher / Depois</p>
                {(viewPhotos.afterPhotos || []).length === 0 ? (
                  <p className="text-[10px] text-slate-400">Sem fotos</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {(viewPhotos.afterPhotos || []).map((p, i) => (
                      <a href={p} target="_blank" rel="noreferrer" key={i} className="block rounded-lg overflow-hidden border border-slate-200 bg-slate-100 h-20">
                        <img src={p} className="w-full h-full object-cover hover:scale-105 transition-transform" referrerPolicy="no-referrer" />
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <p className="text-xs font-bold text-slate-500 uppercase border-b border-slate-100 pb-1 mb-2">Extra / Finalizado</p>
                {(viewPhotos.extraPhotos || []).length === 0 ? (
                  <p className="text-[10px] text-slate-400">Sem fotos</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {(viewPhotos.extraPhotos || []).map((p, i) => (
                      <a href={p} target="_blank" rel="noreferrer" key={i} className="block rounded-lg overflow-hidden border border-slate-200 bg-slate-100 h-20">
                        <img src={p} className="w-full h-full object-cover hover:scale-105 transition-transform" referrerPolicy="no-referrer" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
