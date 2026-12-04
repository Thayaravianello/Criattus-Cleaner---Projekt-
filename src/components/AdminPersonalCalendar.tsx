import React, { useState, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, ClipboardList, Plus, Trash2, Edit2, 
  ChevronLeft, ChevronRight, Check, X, Clock, HelpCircle, AlertCircle,
  Download, FileText
} from 'lucide-react';
import { fetchAPI } from '../lib/api';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { COMPANY_INFO } from '../constants';

interface PersonalEvent {
  id?: string;
  date: string;
  title: string;
  notes: string;
  type: 'appointment' | 'note';
  startTime?: string;
  endTime?: string;
  language?: string;
  color?: string; // 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'pink'
  createdAt?: string;
  updatedAt?: string;
  done?: boolean;
}

const LANGUAGES = [
  { code: 'pt', label: 'Português 🇧🇷🇵🇹' },
  { code: 'it', label: 'Italiano 🇮🇹' }
];

const COLORS = [
  { value: 'blue', bg: 'bg-blue-50 border-blue-200 text-blue-700', dot: 'bg-blue-500', hex: '#3b82f6', labelPt: 'Azul', labelIt: 'Blu' },
  { value: 'green', bg: 'bg-emerald-50 border-emerald-200 text-emerald-700', dot: 'bg-emerald-500', hex: '#10b981', labelPt: 'Verde', labelIt: 'Verde' },
  { value: 'red', bg: 'bg-rose-50 border-rose-200 text-rose-700', dot: 'bg-rose-500', hex: '#f43f5e', labelPt: 'Vermelho', labelIt: 'Rosso' },
  { value: 'yellow', bg: 'bg-amber-50 border-amber-200 text-amber-700', dot: 'bg-amber-500', hex: '#f59e0b', labelPt: 'Amarelo', labelIt: 'Giallo' },
  { value: 'purple', bg: 'bg-purple-50 border-purple-200 text-purple-700', dot: 'bg-purple-500', hex: '#a855f7', labelPt: 'Roxo', labelIt: 'Viola' },
  { value: 'pink', bg: 'bg-pink-50 border-pink-200 text-pink-700', dot: 'bg-pink-500', hex: '#ec4899', labelPt: 'Rosa', labelIt: 'Rosa' }
];

const t = {
  pt: {
    title: "Agenda & Calendário Pessoal",
    subtitle: "Controle pessoal de anotações, compromissos e lembretes importantes",
    newEntry: "Novo Item",
    editEntry: "Editar Item",
    appointment: "Compromisso (Termin)",
    note: "Anotação / Lembrete",
    type: "Tipo de Registro",
    date: "Data do Evento",
    startTime: "Hora de Início",
    endTime: "Hora de Fim (Opcional)",
    titleLabel: "Título",
    notes: "Anotações / Descrição",
    save: "Salvar Registro",
    cancel: "Cancelar",
    edit: "Editar",
    delete: "Excluir",
    all: "Todos os Itens",
    color: "Etiqueta Colorida",
    noEntries: "Nenhum compromisso ou nota registrado para este dia.",
    titlePlaceholder: "Ex: Comprar materiais, Reunião importante...",
    confirmDelete: "Deseja realmente excluir este item da sua agenda?",
    weekDays: ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"],
    months: ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"],
    allAgenda: "Sua Agenda Completa",
    today: "Hoje",
    selectedDay: "Selecionado",
    quickAdd: "Adicionar Rápido",
    successSave: "Salvo com sucesso!",
    successDelete: "Excluído com sucesso!",
    exportPdf: "Exportar PDF (PT/IT)",
    exportWeekly: "Exportar Semanal (Esta Semana)",
    exportMonthly: "Exportar Mensal (Este Mês)",
    exportAnnual: "Exportar Anual (Este Ano)",
    exportAll: "Exportar Tudo (Geral)",
    done: "Concluído",
    markDone: "Marcar como feito",
    markUndone: "Marcar como pendente",
  },
  it: {
    title: "Agenda & Calendario Personale",
    subtitle: "Controllo personale di note, impegni e promemoria importanti",
    newEntry: "Nuovo Elemento",
    editEntry: "Modifica Elemento",
    appointment: "Appuntamento (Termin)",
    note: "Nota / Promemoria",
    type: "Tipo di Registrazione",
    date: "Data dell'Evento",
    startTime: "Ora di Inizio",
    endTime: "Ora di Fine (Opzionale)",
    titleLabel: "Titolo",
    notes: "Note / Descrizione",
    save: "Salva Registro",
    cancel: "Annulla",
    edit: "Modifica",
    delete: "Elimina",
    all: "Tutti gli Elementi",
    color: "Etichetta Colorata",
    noEntries: "Nessun appuntamento o nota registrato per questo giorno.",
    titlePlaceholder: "Es: Comprare materiali, Riunione importante...",
    confirmDelete: "Vuoi davvero eliminare questo elemento dalla tua agenda?",
    weekDays: ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"],
    months: ["Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno", "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"],
    allAgenda: "La tua Agenda Completa",
    today: "Oggi",
    selectedDay: "Selezionato",
    quickAdd: "Aggiungi Rapido",
    successSave: "Salvato con successo!",
    successDelete: "Eliminato con successo!",
    exportPdf: "Esporta PDF (PT/IT)",
    exportWeekly: "Esporta Settimanale (Questa Settimana)",
    exportMonthly: "Esporta Mensile (Questo Mese)",
    exportAnnual: "Esporta Annuale (Questo Anno)",
    exportAll: "Esporta Tutto (Generale)",
    done: "Completato",
    markDone: "Segna come fatto",
    markUndone: "Segna come in attesa",
  }
};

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

export default function AdminPersonalCalendar() {
  const [lang, setLang] = useState<'pt' | 'it'>('pt');
  const [events, setEvents] = useState<PersonalEvent[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Calendar Navigation States
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState<string>(formatLocalDate(new Date()));
  
  // Modal / Form States
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isExportDropdownOpen, setIsExportDropdownOpen] = useState(false);
  const [isExportDropdownBottomOpen, setIsExportDropdownBottomOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  
  // Form Fields
  const [formData, setFormData] = useState<Omit<PersonalEvent, 'id'>>({
    date: formatLocalDate(new Date()),
    title: '',
    notes: '',
    type: 'appointment',
    startTime: '10:00',
    endTime: '11:00',
    color: 'blue',
    language: 'pt',
    done: false
  });

  const activeTranslation = t[lang];

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const data = await fetchAPI('/api/admin/personal-agenda');
      if (Array.isArray(data)) {
        setEvents(data);
      }
    } catch (err) {
      console.error("Failed to fetch personal agenda events:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDayClick = (day: Date) => {
    const dateStr = formatLocalDate(day);
    setSelectedDateStr(dateStr);
    setFormData(prev => ({ ...prev, date: dateStr }));
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleOpenCreateModal = () => {
    setFormMode('create');
    setSelectedEventId(null);
    setFormData({
      date: selectedDateStr,
      title: '',
      notes: '',
      type: 'appointment',
      startTime: '10:00',
      endTime: '',
      color: 'blue',
      language: lang,
      done: false
    });
    setIsFormOpen(true);
  };

  const handleOpenEditModal = (event: PersonalEvent) => {
    setFormMode('edit');
    setSelectedEventId(event.id || null);
    setFormData({
      date: event.date,
      title: event.title,
      notes: event.notes || '',
      type: event.type,
      startTime: event.startTime || '10:00',
      endTime: event.endTime || '',
      color: event.color || 'blue',
      language: event.language || lang,
      done: event.done || false
    });
    setIsFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm(activeTranslation.confirmDelete)) {
      try {
        await fetchAPI(`/api/admin/personal-agenda/${id}`, { method: 'DELETE' });
        loadEvents();
      } catch (err) {
        console.error("Failed to delete event:", err);
      }
    }
  };

  const toggleEventDone = async (event: PersonalEvent) => {
    if (!event.id) return;
    try {
      // Optimistically update UI
      setEvents(prev => prev.map(e => e.id === event.id ? { ...e, done: !e.done } : e));

      await fetchAPI(`/api/admin/personal-agenda/${event.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          ...event,
          done: !event.done
        })
      });
      loadEvents();
    } catch (err) {
      console.error("Failed to toggle event status:", err);
      loadEvents();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    try {
      const payload = {
        ...formData,
        language: lang
      };

      if (formMode === 'create') {
        await fetchAPI('/api/admin/personal-agenda', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
      } else if (selectedEventId) {
        await fetchAPI(`/api/admin/personal-agenda/${selectedEventId}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
      }

      setIsFormOpen(false);
      loadEvents();
    } catch (err) {
      console.error("Failed to save event:", err);
    }
  };

  const exportToPDF = (period: 'all' | 'weekly' | 'monthly' | 'annual' = 'all') => {
    try {
      const doc = new jsPDF();
      const brandBlue: [number, number, number] = [0, 119, 255];
      const brandDark: [number, number, number] = [15, 23, 42];
      const brandGray: [number, number, number] = [100, 116, 139];
      const borderGray: [number, number, number] = [226, 232, 240];

      // Filter events by period
      const now = new Date();
      const filteredEvents = events.filter(event => {
        if (!event.date) return false;
        
        // Parse "YYYY-MM-DD"
        const eventDate = new Date(event.date + 'T00:00:00');
        
        switch (period) {
          case 'weekly': {
            const currentDay = now.getDay();
            const distanceToMonday = currentDay === 0 ? -6 : 1 - currentDay;
            const monday = new Date(now);
            monday.setDate(now.getDate() + distanceToMonday);
            monday.setHours(0, 0, 0, 0);
            
            const sunday = new Date(monday);
            sunday.setDate(monday.getDate() + 6);
            sunday.setHours(23, 59, 59, 999);
            
            return eventDate >= monday && eventDate <= sunday;
          }
          case 'monthly': {
            return eventDate.getFullYear() === now.getFullYear() && eventDate.getMonth() === now.getMonth();
          }
          case 'annual': {
            return eventDate.getFullYear() === now.getFullYear();
          }
          case 'all':
          default:
            return true;
        }
      });

      const addFooter = () => {
        const pageCount = (doc as any).internal.getNumberOfPages();
        for (let i = 1; i <= pageCount; i++) {
          doc.setPage(i);
          doc.setFontSize(8);
          doc.setTextColor(180, 180, 180);
          const pageStr = lang === 'pt' ? 'Página' : 'Pagina';
          const ofStr = lang === 'pt' ? 'de' : 'di';
          doc.text(`Soares Ferreira & Vianello GbR | thayarasoares@criattussolution.com | ${pageStr} ${i} ${ofStr} ${pageCount}`, 105, 292, { align: 'center' });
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
      const titleText = lang === 'pt' ? 'RELATÓRIO DA AGENDA PESSOAL' : 'RAPPORTO AGENDA PERSONALE';
      doc.text(titleText, 20, 64);

      doc.setFontSize(9);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);

      let periodLabelPt = 'Todo o período';
      let periodLabelIt = 'Tutto il periodo';
      if (period === 'weekly') {
        periodLabelPt = 'Esta Semana (Semanal)';
        periodLabelIt = 'Questa Settimana';
      } else if (period === 'monthly') {
        periodLabelPt = 'Este Mês (Mensal)';
        periodLabelIt = 'Questo Mese';
      } else if (period === 'annual') {
        periodLabelPt = 'Este Ano (Anual)';
        periodLabelIt = 'Questo Anno';
      }
      doc.text(`Período / Periodo: ${periodLabelPt} / ${periodLabelIt}  |  Registros / Record: ${filteredEvents.length} itens / elementi`, 20, 70);

      const sortedEvents = [...filteredEvents].sort((a, b) => {
        const dateCompare = (a.date || "").localeCompare(b.date || "");
        if (dateCompare !== 0) return dateCompare;
        return (a.startTime || "").localeCompare(b.startTime || "");
      });

      const tableData = sortedEvents.map(e => {
        let formattedDate = '';
        if (e.date) {
          const parts = e.date.split('-');
          if (parts.length === 3) {
            formattedDate = `${parts[2]}/${parts[1]}/${parts[0]}`;
          } else {
            formattedDate = e.date;
          }
        }

        let timeStr = '';
        if (e.type === 'appointment') {
          timeStr = `${e.startTime || ''}`;
          if (e.endTime) {
            timeStr += ` - ${e.endTime}`;
          }
          timeStr += ' Uhr';
        } else {
          timeStr = lang === 'pt' ? 'Anotação / Nota' : 'Anotação / Nota';
        }

        const typeStr = e.type === 'appointment' 
          ? (lang === 'pt' ? 'Compromisso' : 'Appuntamento') 
          : (lang === 'pt' ? 'Anotação' : 'Promemoria');

        const titleStr = (e.title || '') + (e.done ? ` [${lang === 'pt' ? 'CONCLUÍDO' : 'COMPLETATO'}]` : '');
        const notesStr = e.notes || '-';

        return [formattedDate, timeStr, typeStr, titleStr, notesStr];
      });

      const headers = lang === 'pt' 
        ? ['Data', 'Horário', 'Tipo', 'Título', 'Anotações / Descrição']
        : ['Data', 'Orario', 'Tipo', 'Titolo', 'Note / Descrizione'];

      autoTable(doc, {
        startY: 78,
        head: [headers],
        body: tableData,
        theme: 'grid',
        headStyles: {
          fillColor: brandBlue,
          textColor: [255, 255, 255],
          fontSize: 8.5,
          fontStyle: 'bold'
        },
        styles: {
          fontSize: 8,
          textColor: brandDark,
          halign: 'left'
        },
        columnStyles: {
          0: { cellWidth: 22 },
          1: { cellWidth: 28 },
          2: { cellWidth: 32 },
          3: { cellWidth: 40 },
          4: { cellWidth: 'auto' }
        },
        margin: { left: 20, right: 20 }
      });

      addFooter();

      doc.save(`agenda_pessoal_${period}_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (err) {
      console.error("Failed to generate PDF:", err);
      alert("Erro ao exportar o PDF.");
    }
  };

  // Helper to generate the Calendar month grid
  const renderCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDayOfMonth = new Date(year, month, 1);
    // Get day of week (0 = Sun, 1 = Mon...) and adjust so Monday is first (0)
    let startDayOfWeek = firstDayOfMonth.getDay() - 1;
    if (startDayOfWeek < 0) startDayOfWeek = 6; // Sunday is 6

    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const calendarGrid: (Date | null)[] = [];

    // Fill empty cells before start of month
    for (let i = 0; i < startDayOfWeek; i++) {
      calendarGrid.push(null);
    }

    // Fill days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      calendarGrid.push(new Date(year, month, day));
    }

    return calendarGrid;
  };

  const calendarDays = renderCalendarDays();
  const filteredEventsForSelectedDate = events.filter(e => e.date === selectedDateStr);
  const todayStr = formatLocalDate(new Date());

  return (
    <div className="space-y-8 animate-fade-in text-slate-800">
      {/* Upper header section with Language toggling & Export PDF */}
      <div className="bg-white rounded-3xl md:rounded-[2.5rem] border border-slate-100 p-4 sm:p-6 md:p-8 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-3">
            <CalendarIcon className="text-blue-600 size-8" />
            {activeTranslation.title}
          </h1>
          <p className="text-slate-500 text-sm mt-1">{activeTranslation.subtitle}</p>
        </div>

        {/* Translation toggling controls & PDF button */}
        <div className="flex flex-wrap items-center gap-4 self-start md:self-auto">
          {/* Export to PDF Button Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsExportDropdownOpen(!isExportDropdownOpen)}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-extrabold transition-all shadow-md shadow-blue-500/10 cursor-pointer"
              title={activeTranslation.exportPdf}
            >
              <FileText size={14} />
              <span>{activeTranslation.exportPdf}</span>
            </button>
            {isExportDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-100 rounded-2xl shadow-xl z-50 py-2 animate-fade-in divide-y divide-slate-50">
                <div className="px-4 py-2">
                  <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                    {lang === 'pt' ? 'Exportar PDF por Período' : 'Esporta PDF per Periodo'}
                  </p>
                </div>
                <div className="py-1">
                  <button
                    type="button"
                    onClick={() => {
                      exportToPDF('weekly');
                      setIsExportDropdownOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-blue-600 flex items-center gap-2 transition-all cursor-pointer"
                  >
                    📆 {activeTranslation.exportWeekly}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      exportToPDF('monthly');
                      setIsExportDropdownOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-blue-600 flex items-center gap-2 transition-all cursor-pointer"
                  >
                    📅 {activeTranslation.exportMonthly}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      exportToPDF('annual');
                      setIsExportDropdownOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 hover:text-blue-600 flex items-center gap-2 transition-all cursor-pointer"
                  >
                    📊 {activeTranslation.exportAnnual}
                  </button>
                </div>
                <div className="py-1">
                  <button
                    type="button"
                    onClick={() => {
                      exportToPDF('all');
                      setIsExportDropdownOpen(false);
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-bold text-blue-600 hover:bg-blue-50 flex items-center gap-2 transition-all cursor-pointer"
                  >
                    📁 {activeTranslation.exportAll}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLang(l.code as 'pt' | 'it')}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                  lang === l.code 
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/15' 
                    : 'text-slate-600 hover:bg-white'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Calendar Grid Selector */}
        <div className="lg:col-span-5 bg-white rounded-3xl md:rounded-[2.5rem] border border-slate-100 p-4 sm:p-6 shadow-sm">
          {/* Month Navigator */}
          <div className="flex items-center justify-between mb-6">
            <button 
              onClick={handlePrevMonth}
              className="p-2 hover:bg-slate-50 border border-slate-100 rounded-xl transition-colors cursor-pointer text-slate-600"
            >
              <ChevronLeft size={18} />
            </button>
            <h2 className="font-display font-bold text-slate-800 text-base">
              {activeTranslation.months[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h2>
            <button 
              onClick={handleNextMonth}
              className="p-2 hover:bg-slate-50 border border-slate-100 rounded-xl transition-colors cursor-pointer text-slate-600"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          {/* Weekday Titles */}
          <div className="grid grid-cols-7 gap-1 text-center mb-2">
            {activeTranslation.weekDays.map((wd, i) => (
              <div key={i} className="text-[10px] font-bold text-slate-400 uppercase tracking-wider py-1.5">
                {wd}
              </div>
            ))}
          </div>

          {/* Calendar Grid Cells */}
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {calendarDays.map((day, idx) => {
              if (!day) return <div key={`empty-${idx}`} className="aspect-square bg-slate-50/10" />;
              
              const dayStr = formatLocalDate(day);
              const isSelected = dayStr === selectedDateStr;
              const isToday = dayStr === todayStr;
              const dayEvents = events.filter(e => e.date === dayStr);

              return (
                <button
                  key={dayStr}
                  onClick={() => handleDayClick(day)}
                  className={`aspect-square rounded-xl sm:rounded-2xl border flex flex-col items-center justify-between p-1.5 sm:p-2 relative transition-all group cursor-pointer ${
                    isSelected 
                      ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/15'
                      : isToday
                      ? 'bg-blue-50 border-blue-200 text-blue-700 font-black'
                      : 'bg-slate-50/40 hover:bg-slate-50 hover:border-slate-300 border-slate-100 text-slate-700'
                  }`}
                >
                  <span className="text-[10px] sm:text-xs font-bold leading-none">{day.getDate()}</span>
                  
                  {/* Event Dots */}
                  {dayEvents.length > 0 && (
                    <div className="flex gap-0.5 sm:gap-1 justify-center max-w-full overflow-hidden mt-1">
                      {dayEvents.slice(0, 3).map((e, eIdx) => {
                        const colorDef = COLORS.find(c => c.value === e.color) || COLORS[0];
                        return (
                          <span 
                            key={eIdx} 
                            className={`w-1 sm:w-1.5 h-1 sm:h-1.5 rounded-full ${isSelected ? 'bg-white' : colorDef.dot} ${e.done ? 'opacity-40' : ''}`} 
                          />
                        );
                      })}
                      {dayEvents.length > 3 && (
                        <span className={`text-[6px] sm:text-[7px] leading-none ${isSelected ? 'text-white' : 'text-slate-400'} font-bold`}>+</span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex gap-2">
            <button
              onClick={() => handleDayClick(new Date())}
              className="flex-1 py-2.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-600 rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              {activeTranslation.today}
            </button>
            <button
              onClick={handleOpenCreateModal}
              className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/10 cursor-pointer"
            >
              <Plus size={14} strokeWidth={2.5} />
              {activeTranslation.newEntry}
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Details & Entries List */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl md:rounded-[2.5rem] border border-slate-100 p-4 sm:p-6 md:p-8 shadow-sm">
            <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  {selectedDateStr === todayStr 
                    ? activeTranslation.today 
                    : parseLocalDate(selectedDateStr).toLocaleDateString(lang === 'pt' ? 'pt-BR' : 'it-IT', { weekday: 'long', day: 'numeric', month: 'long' })
                  }
                </h2>
                <p className="text-xs text-slate-400 mt-0.5 uppercase tracking-wider font-extrabold text-blue-600">
                  📍 {activeTranslation.selectedDay}
                </p>
              </div>
              <button 
                onClick={handleOpenCreateModal}
                className="px-4 py-2 bg-slate-50 hover:bg-blue-50 text-blue-600 hover:text-blue-700 border border-slate-150 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1 cursor-pointer"
              >
                <Plus size={14} />
                {activeTranslation.quickAdd}
              </button>
            </div>

            {loading ? (
              <div className="py-20 text-center text-slate-400 text-sm">
                Cargando... / Caricamento...
              </div>
            ) : filteredEventsForSelectedDate.length === 0 ? (
              <div className="py-16 text-center text-slate-400 italic text-sm">
                <ClipboardList size={36} className="mx-auto text-slate-200 mb-3" />
                {activeTranslation.noEntries}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredEventsForSelectedDate.map((event) => {
                  const colorDef = COLORS.find(c => c.value === event.color) || COLORS[0];
                  return (
                    <div 
                      key={event.id}
                      className={`p-4 sm:p-5 rounded-2xl border text-left flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all hover:shadow-sm ${colorDef.bg}`}
                    >
                      <div className="flex items-start gap-3 sm:gap-4 flex-1 min-w-0">
                        {/* Interactive Circle Checkbox */}
                        <button
                          type="button"
                          onClick={() => toggleEventDone(event)}
                          className={`w-6 h-6 rounded-full flex items-center justify-center border transition-all cursor-pointer shrink-0 mt-0.5 ${
                            event.done 
                              ? 'bg-emerald-500 border-emerald-500 text-white shadow-md shadow-emerald-500/20' 
                              : 'bg-white hover:bg-slate-50 border-slate-300 text-transparent hover:text-slate-400'
                          }`}
                          title={event.done ? activeTranslation.markUndone : activeTranslation.markDone}
                        >
                          <Check size={12} className="stroke-[3]" />
                        </button>

                        <div className={`w-10 h-10 bg-white rounded-xl flex items-center justify-center border border-slate-100 shadow-xs shrink-0`}>
                          {event.type === 'appointment' ? (
                            <Clock size={18} className="text-blue-600" />
                          ) : (
                            <ClipboardList size={18} className="text-emerald-600" />
                          )}
                        </div>
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`font-bold text-slate-900 text-sm md:text-base ${event.done ? 'line-through text-slate-400' : ''}`}>{event.title}</span>
                            <span className="text-[10px] bg-white border border-slate-150 text-slate-500 px-2 py-0.5 rounded-full font-extrabold uppercase">
                              {event.type === 'appointment' ? activeTranslation.appointment : activeTranslation.note}
                            </span>
                            {event.done && (
                              <span className="text-[10px] bg-emerald-500 border border-emerald-600 text-white px-2 py-0.5 rounded-full font-extrabold uppercase">
                                {lang === 'pt' ? 'Feito ✅' : 'Fatto ✅'}
                              </span>
                            )}
                          </div>
                          
                          {event.type === 'appointment' && (
                            <div className="text-xs text-slate-500 font-bold font-mono flex items-center gap-1.5">
                              ⏱️ {event.startTime} Uhr {event.endTime ? `bis ${event.endTime} Uhr` : ''}
                            </div>
                          )}
                          
                          {event.notes && (
                            <p className="text-xs text-slate-600 bg-white/50 p-2.5 rounded-xl border border-slate-100 max-w-xl break-words">
                              {event.notes}
                            </p>
                          )}
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-2 self-end md:self-auto bg-white/70 p-1 rounded-xl border border-slate-150 shrink-0">
                        <button
                          onClick={() => handleOpenEditModal(event)}
                          className="p-1.5 hover:bg-blue-50 text-blue-600 hover:text-blue-700 rounded-lg transition-colors cursor-pointer"
                          title={activeTranslation.edit}
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(event.id!)}
                          className="p-1.5 hover:bg-rose-50 text-rose-600 hover:text-rose-700 rounded-lg transition-colors cursor-pointer"
                          title={activeTranslation.delete}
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

      {/* Full List Calendar Diary section */}
      <div className="bg-white rounded-3xl md:rounded-[2.5rem] border border-slate-100 p-4 sm:p-6 md:p-8 shadow-sm">
        <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-2">
              <h3 className="font-display text-base font-bold text-slate-900 flex items-center gap-2">
                <ClipboardList size={18} className="text-blue-600" />
                {activeTranslation.allAgenda} ({events.length})
              </h3>
              <div className="relative">
                <button
                  onClick={() => setIsExportDropdownBottomOpen(!isExportDropdownBottomOpen)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-blue-50 text-blue-600 border border-slate-200 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  title={activeTranslation.exportPdf}
                >
                  <Download size={13} />
                  <span>PDF</span>
                </button>
                {isExportDropdownBottomOpen && (
                  <div className="absolute right-0 mt-1 w-56 bg-white border border-slate-100 rounded-xl shadow-lg z-50 py-1 animate-fade-in divide-y divide-slate-50">
                    <button
                      type="button"
                      onClick={() => {
                        exportToPDF('weekly');
                        setIsExportDropdownBottomOpen(false);
                      }}
                      className="w-full text-left px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50 hover:text-blue-600 flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      📆 {lang === 'pt' ? 'Semanal (Esta Semana)' : 'Settimanale (Questa Sett.)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        exportToPDF('monthly');
                        setIsExportDropdownBottomOpen(false);
                      }}
                      className="w-full text-left px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50 hover:text-blue-600 flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      📅 {lang === 'pt' ? 'Mensal (Este Mês)' : 'Mensile (Questo Mese)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        exportToPDF('annual');
                        setIsExportDropdownBottomOpen(false);
                      }}
                      className="w-full text-left px-3 py-1.5 text-[11px] font-bold text-slate-700 hover:bg-slate-50 hover:text-blue-600 flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      📊 {lang === 'pt' ? 'Anual (Este Ano)' : 'Annuale (Questo Anno)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        exportToPDF('all');
                        setIsExportDropdownBottomOpen(false);
                      }}
                      className="w-full text-left px-3 py-1.5 text-[11px] font-bold text-blue-600 hover:bg-blue-50 flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      📁 {lang === 'pt' ? 'Tudo (Geral)' : 'Tutto (Generale)'}
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="max-h-[350px] overflow-y-auto pr-2 space-y-3 custom-scrollbar">
              {events.map((event) => {
                const colorDef = COLORS.find(c => c.value === event.color) || COLORS[0];
                return (
                  <div 
                    key={event.id}
                    onClick={() => {
                      setSelectedDateStr(event.date);
                      const parsed = parseLocalDate(event.date);
                      setCurrentDate(parsed);
                    }}
                    className={`p-4 rounded-2xl border text-left flex items-center justify-between gap-3 cursor-pointer hover:border-blue-300 transition-all ${
                      selectedDateStr === event.date ? 'ring-2 ring-blue-500/10 border-blue-400' : 'bg-slate-50/50 border-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      {/* Interactive Circle Checkbox */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleEventDone(event);
                        }}
                        className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all cursor-pointer shrink-0 ${
                          event.done 
                            ? 'bg-emerald-500 border-emerald-500 text-white' 
                            : 'bg-white hover:bg-slate-100 border-slate-300 text-transparent hover:text-slate-400'
                        }`}
                        title={event.done ? activeTranslation.markUndone : activeTranslation.markDone}
                      >
                        <Check size={10} className="stroke-[3]" />
                      </button>

                      <div className="w-10 h-10 bg-white border border-slate-100 rounded-xl flex flex-col items-center justify-center shadow-xs shrink-0">
                        <span className="text-[8px] font-black uppercase text-blue-600">
                          {parseLocalDate(event.date).toLocaleString(lang === 'pt' ? 'pt' : 'it', { month: 'short' })}
                        </span>
                        <span className="text-base font-black text-slate-800 leading-none">
                          {parseLocalDate(event.date).getDate()}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className={`font-bold text-slate-900 text-sm truncate ${event.done ? 'line-through text-slate-400 font-medium' : ''}`}>{event.title}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className={`w-2 h-2 rounded-full ${colorDef.dot}`} />
                          <span className="text-[10px] text-slate-400 font-medium font-mono">
                            {event.type === 'appointment' ? `${event.startTime} Uhr` : activeTranslation.note}
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(event.id!);
                      }}
                      className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition-all shrink-0 cursor-pointer"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                );
              })}
              {events.length === 0 && (
                <p className="text-slate-400 text-xs italic text-center py-8">Nenhum registro / Nessun registro</p>
              )}
            </div>
          </div>

      {/* MODAL FORM FOR NEW/EDIT ENTRIES */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-2xl w-full max-w-xl overflow-hidden relative">
            <button 
              onClick={() => setIsFormOpen(false)}
              className="absolute right-6 top-6 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-xl transition-all cursor-pointer"
            >
              <X size={18} />
            </button>
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="font-display text-xl font-bold text-slate-900">
                  {formMode === 'create' ? activeTranslation.newEntry : activeTranslation.editEntry}
                </h3>
                <p className="text-slate-400 text-xs mt-0.5">
                  📅 {parseLocalDate(formData.date).toLocaleDateString(lang === 'pt' ? 'pt-BR' : 'it-IT', { dateStyle: 'long' })}
                </p>
              </div>

              {/* Form fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-left">
                {/* Entry Type Selector */}
                <div className="md:col-span-2 space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">{activeTranslation.type}</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, type: 'appointment' }))}
                      className={`py-3 rounded-2xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                        formData.type === 'appointment'
                          ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/10'
                          : 'bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <Clock size={14} />
                      {activeTranslation.appointment}
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, type: 'note' }))}
                      className={`py-3 rounded-2xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                        formData.type === 'note'
                          ? 'bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/10'
                          : 'bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <ClipboardList size={14} />
                      {activeTranslation.note}
                    </button>
                  </div>
                </div>

                {/* Date Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">{activeTranslation.date}</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                    required
                  />
                </div>

                {/* Color Sticker */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">{activeTranslation.color}</label>
                  <div className="flex gap-2 flex-wrap items-center h-[46px] pl-1">
                    {COLORS.map((c) => (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, color: c.value }))}
                        className={`w-6 h-6 rounded-full border transition-all cursor-pointer flex items-center justify-center relative ${c.dot} ${
                          formData.color === c.value ? 'ring-2 ring-offset-2 ring-blue-500 scale-110' : 'hover:scale-105'
                        }`}
                        title={lang === 'pt' ? c.labelPt : c.labelIt}
                      >
                        {formData.color === c.value && (
                          <Check size={12} className="text-white font-extrabold stroke-[3]" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Start & End Times (only for appointment types) */}
                {formData.type === 'appointment' && (
                  <>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">{activeTranslation.startTime}</label>
                      <input
                        type="time"
                        value={formData.startTime}
                        onChange={(e) => setFormData(prev => ({ ...prev, startTime: e.target.value }))}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                        required={formData.type === 'appointment'}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">{activeTranslation.endTime}</label>
                      <input
                        type="time"
                        value={formData.endTime}
                        onChange={(e) => setFormData(prev => ({ ...prev, endTime: e.target.value }))}
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                      />
                    </div>
                  </>
                )}

                {/* Title */}
                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">{activeTranslation.titleLabel}</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    placeholder={activeTranslation.titlePlaceholder}
                    className="w-full px-5 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                    required
                  />
                </div>

                {/* Notes */}
                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block">{activeTranslation.notes}</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                    rows={4}
                    className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                  />
                </div>

                {/* Status Done Switch */}
                <div className="md:col-span-2 bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center justify-between">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block">
                      {lang === 'pt' ? 'Marcar como Concluído' : 'Segna come Completato'}
                    </label>
                    <span className="text-[10px] text-slate-400">
                      {lang === 'pt' ? 'Sinalizar que este compromisso ou nota já foi realizado' : 'Segnala che questo appuntamento o nota è stato completato'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, done: !prev.done }))}
                    className={`w-11 h-6 rounded-full p-0.5 transition-all focus:outline-none cursor-pointer flex items-center shrink-0 ${
                      formData.done ? 'bg-emerald-500 justify-end' : 'bg-slate-200 justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow-md block transition-transform duration-200" />
                  </button>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-6 py-3 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-2xl text-xs font-extrabold transition-all cursor-pointer"
                >
                  {activeTranslation.cancel}
                </button>
                <button
                  type="submit"
                  className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-extrabold transition-all shadow-md shadow-blue-500/10 cursor-pointer"
                >
                  {activeTranslation.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
