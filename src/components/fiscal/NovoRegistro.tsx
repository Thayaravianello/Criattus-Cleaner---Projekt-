import React, { useState, useRef } from 'react';
import { 
  Save, X, Calculator, User, Building2, Upload, FileText, CheckCircle2, AlertTriangle, Trash2, Eye, Download, Search, PlusCircle, Sparkles, ChevronRight
} from 'lucide-react';
import { FiscalRecord, Client, LangType } from './fiscalTypes';

interface NovoRegistroProps {
  activeLang: LangType;
  editingRecord: FiscalRecord | null;
  clients: Client[];
  onSave: (record: Omit<FiscalRecord, 'id'>, isEdit: boolean, id?: string) => Promise<void>;
  onCancel: () => void;
  onClientAdded: (client: Omit<Client, 'id'>) => Promise<Client | null>;
}

export default function NovoRegistro({
  activeLang,
  editingRecord,
  clients,
  onSave,
  onCancel,
  onClientAdded
}: NovoRegistroProps) {
  const [formData, setFormData] = useState<Omit<FiscalRecord, 'id'>>({
    date: editingRecord?.date ? editingRecord.date.substring(0, 10) : new Date().toISOString().substring(0, 10),
    client_name: editingRecord?.client_name || '',
    invoice_number: editingRecord?.invoice_number || '',
    description: editingRecord?.description || '',
    brutto: editingRecord?.brutto || 0,
    netto: editingRecord?.netto || 0,
    iva_amount: editingRecord?.iva_amount || 0,
    iva_rate: editingRecord?.iva_rate || '19',
    payment_method: editingRecord?.payment_method || 'transfer',
    status: editingRecord?.status || 'paid',
    notes: editingRecord?.notes || '',
    included_in_report: editingRecord?.included_in_report || false,
    pdfFileUrl: editingRecord?.pdfFileUrl || '',
    pdfFileName: editingRecord?.pdfFileName || '',
    pdfFileSize: editingRecord?.pdfFileSize || 0,
    pdfUploadedAt: editingRecord?.pdfUploadedAt || '',
    client_id: editingRecord?.client_id || '',
    client_address_snapshot: editingRecord?.client_address_snapshot || '',
    client_email_snapshot: editingRecord?.client_email_snapshot || '',
    client_phone_snapshot: editingRecord?.client_phone_snapshot || '',
  });

  const [clientSearch, setClientSearch] = useState<string>(editingRecord?.client_name || '');
  const [showClientDropdown, setShowClientDropdown] = useState(false);
  const [showAddClientForm, setShowAddClientForm] = useState(false);
  const [newClientData, setNewClientData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    tax_id: ''
  });
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const t = {
    PT: {
      title: editingRecord ? "Modificar Registro Fiscal" : "Novo Registro Fiscal",
      subtitle: "Lançamento de fatura/Rechnung para prestação de contas com o Finanzamt",
      generalSection: "INFORMAÇÕES GERAIS",
      valuesSection: "VALORES E CÁLCULOS FISCAIS",
      paymentSection: "STATUS E PAGAMENTO",
      attachmentsSection: "ANEXOS DE COMPROVANTES",
      labelDate: "Data do Lançamento",
      labelInvoiceNum: "Número da Fatura / Rechnung-Nr.",
      labelClient: "Cliente",
      searchClientPlaceholder: "Buscar cliente existente...",
      noClientFound: "Nenhum cliente cadastrado com esse nome.",
      btnNewClient: "Cadastrar Novo Cliente",
      labelDescription: "Descrição do Serviço",
      labelServiceType: "Tipo de Serviço",
      labelNetto: "Valor Líquido (Netto - €)",
      labelIvaRate: "Aliquota de IVA / Umsatzsteuer",
      labelIvaAmount: "Imposto Calculado (IVA - €)",
      labelBrutto: "Valor Total (Brutto - €)",
      labelPaymentMethod: "Método de Liquidação",
      labelStatus: "Status do Documento",
      labelExpectedDate: "Prazo Estimado de Liquidação",
      labelActualDate: "Data Real de Pagamento",
      labelNotes: "Notas Internas Fiscais",
      btnSave: "Salvar Lançamento",
      btnCancel: "Voltar ao Dashboard",
      uploadTitle: "Anexar comprovante de faturamento em PDF",
      uploadHelp: "Arraste o arquivo ou procure no computador. Máximo de 10MB de arquivo único.",
      btnGeneratingPDF: "Gerar Recibo PDF",
      infoVies: "Certifique-se que os dados cadastrais do cliente estejam validados junto ao sistema VIES (União Europeia) para evitar multas em transações B2B.",
      reverseChargeAlert: "Atenção: Sob o regime de Reverse Charge (§13b UStG - Engenharia/Serviços de Prédios), o imposto é de responsabilidade do destinatário. O IVA é lançado como 0,00 € nesta guia.",
      fieldRequired: "Este campo é obrigatório",
      saving: "Salvando...",
      uploadSuccess: "Upload concluído!",
      uploading: "Fazendo upload..."
    },
    DE: {
      title: editingRecord ? "Steuereintrag bearbeiten" : "Neuer Steuereintrag",
      subtitle: "Erfassung von Rechnungen für die Finanzamt-Abrechnung",
      generalSection: "ALLGEMEINE DATEN",
      valuesSection: "BETRÄGE & STEUERBERECHNUNGEN",
      paymentSection: "STATUS & BEZAHLUNG",
      attachmentsSection: "BELEGE & ANHÄNGE (PDF)",
      labelDate: "Belegdatum / Leistungsdatum",
      labelInvoiceNum: "Rechnungsnummer",
      labelClient: "Kunde",
      searchClientPlaceholder: "Bestehenden Kunden suchen...",
      noClientFound: "Kein Kunde mit diesem Namen gefunden.",
      btnNewClient: "Neuen Kunden anlegen",
      labelDescription: "Leistungsbeschreibung",
      labelServiceType: "Dienstleistungsart",
      labelNetto: "Nettobetrag (Netto - €)",
      labelIvaRate: "Steuersatz (USt / MwSt)",
      labelIvaAmount: "Berechnete Steuer (USt - €)",
      labelBrutto: "Bruttobetrag (Brutto - €)",
      labelPaymentMethod: "Zahlungsart",
      labelStatus: "Rechnungsstatus",
      labelExpectedDate: "Erwartetes Zahlungsdatum",
      labelActualDate: "Tatsächliches Zahlungsdatum",
      labelNotes: "Steuerliche Anmerkungen",
      btnSave: "Eintrag speichern",
      btnCancel: "Zurück zum Dashboard",
      uploadTitle: "PDF-Rechnung oder Beleg anhängen",
      uploadHelp: "Datei hierher ziehen oder auf Ihrem PC suchen. Maximal 10MB.",
      btnGeneratingPDF: "Beleg als PDF generieren",
      infoVies: "Bitte achten Sie darauf, dass die Kundendaten für B2B-Umsätze in der VIES-Datenbank verifiziert sind, um Sanktionen zu vermeiden.",
      reverseChargeAlert: "Hinweis: Bei Reverse Charge (§13b UStG) geht die Steuerschuld auf den Leistungsempfänger über. Umsatzsteuer wird mit 0,00 € ausgewiesen.",
      fieldRequired: "Dieses Feld ist erforderlich",
      saving: "Wird gespeichert...",
      uploadSuccess: "Upload abgeschlossen!",
      uploading: "Wird hochgeladen..."
    },
    IT: {
      title: editingRecord ? "Modifica Registro Fiscale" : "Nuovo Registro Fiscale",
      subtitle: "Registrazione fattura/Rechnung per la rendicontazione al Finanzamt",
      generalSection: "INFORMAZIONI GENERALI",
      valuesSection: "VALORI E CALCOLO IMPOSTE",
      paymentSection: "STATO E PAGAMENTO",
      attachmentsSection: "ALLEGATI PDF / RICEVUTE",
      labelDate: "Data di Registrazione",
      labelInvoiceNum: "Numero Fattura",
      labelClient: "Cliente",
      searchClientPlaceholder: "Cerca cliente esistente...",
      noClientFound: "Nessun cliente registrato con questo nome.",
      btnNewClient: "Crea Nuovo Cliente",
      labelDescription: "Descrizione Servizio",
      labelServiceType: "Tipo di Servizio",
      labelNetto: "Valore Netto (€)",
      labelIvaRate: "Aliquota IVA (USt)",
      labelIvaAmount: "Imposta Calcolata (IVA - €)",
      labelBrutto: "Valore Lordo (Brutto - €)",
      labelPaymentMethod: "Metodo di Pagamento",
      labelStatus: "Stato della Fattura",
      labelExpectedDate: "Termine Stimato di Pagamento",
      labelActualDate: "Data di Pagamento Reale",
      labelNotes: "Note Fiscali Interne",
      btnSave: "Salva Registrazione",
      btnCancel: "Torna alla Dashboard",
      uploadTitle: "Allega fattura o ricevuta in PDF",
      uploadHelp: "Trascina il file oppure cercalo sul computer. Dimensione massima 10MB.",
      btnGeneratingPDF: "Genera Ricevuta PDF",
      infoVies: "Assicurarsi che i dati fiscali del cliente siano verificati tramite il portale VIES per le operazioni intracomunitarie.",
      reverseChargeAlert: "Avviso: Con il regime Reverse-Charge (§13b UStG), l'imposta è dovuta dal destinatario. L'IVA viene impostata a 0,00 €.",
      fieldRequired: "Questo campo è obbligatorio",
      saving: "Salvataggio...",
      uploadSuccess: "Caricamento riuscito!",
      uploading: "Caricamento in corso..."
    }
  }[activeLang];

  const handleValueChange = (field: 'netto' | 'brutto', val: number, currentRate: FiscalRecord['iva_rate'] = formData.iva_rate) => {
    let netto = formData.netto;
    let brutto = formData.brutto;
    let iva_amount = formData.iva_amount;

    if (currentRate === '13b' || currentRate === 'exempt' || currentRate === '0') {
      netto = val;
      brutto = val;
      iva_amount = 0;
    } else {
      const pct = currentRate === '19' ? 0.19 : 0.07;
      if (field === 'netto') {
        netto = val;
        brutto = Number((val * (1 + pct)).toFixed(2));
        iva_amount = Number((brutto - netto).toFixed(2));
      } else {
        brutto = val;
        netto = Number((val / (1 + pct)).toFixed(2));
        iva_amount = Number((brutto - netto).toFixed(2));
      }
    }

    setFormData(prev => ({
      ...prev,
      netto,
      brutto,
      iva_amount,
      iva_rate: currentRate
    }));
  };

  const handleRateChange = (rate: FiscalRecord['iva_rate']) => {
    handleValueChange('netto', formData.netto, rate);
  };

  const selectClient = (c: Client) => {
    setFormData(prev => ({
      ...prev,
      client_name: c.name,
      client_id: c.id,
      client_address_snapshot: c.address || '',
      client_email_snapshot: c.email || '',
      client_phone_snapshot: c.phone || '',
    }));
    setClientSearch(c.name);
    setShowClientDropdown(false);
  };

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientData.name) return;
    const added = await onClientAdded({
      name: newClientData.name,
      email: newClientData.email,
      phone: newClientData.phone,
      address: newClientData.address,
      tax_id: newClientData.tax_id,
      client_type: 'company'
    });
    if (added) {
      selectClient(added);
      setShowAddClientForm(false);
      setNewClientData({ name: '', email: '', phone: '', address: '', tax_id: '' });
    }
  };

  const handleFileUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert(activeLang === 'PT' ? "Arquivo muito grande (máximo 10MB)" : "Datei zu groß (max 10MB)");
      return;
    }

    if (file.type !== 'application/pdf') {
      alert(activeLang === 'PT' ? "Apenas arquivos PDF são permitidos" : "Nur PDF-Dateien erlaubt");
      return;
    }

    setIsUploading(true);
    try {
      const upData = new FormData();
      upData.append('file', file);

      const response = await fetch('/api/admin/fiscal-records/upload-pdf', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('admin_token') || 'criattus_admin_placeholder_token'}`
        },
        body: upData
      });

      if (response.ok) {
        const json = await response.json();
        setFormData(prev => ({
          ...prev,
          pdfFileUrl: json.pdfFileUrl,
          pdfFileName: json.pdfFileName,
          pdfFileSize: json.pdfFileSize,
          pdfUploadedAt: json.pdfUploadedAt
        }));
      } else {
        alert("Upload failed");
      }
    } catch (err) {
      console.error(err);
      alert("Error uploading file");
    } finally {
      setIsUploading(false);
    }
  };

  const handleRemoveFile = () => {
    setFormData(prev => ({
      ...prev,
      pdfFileUrl: '',
      pdfFileName: '',
      pdfFileSize: 0,
      pdfUploadedAt: ''
    }));
  };

  const executeSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.client_name) {
      alert(activeLang === 'PT' ? "Por favor informe o cliente" : "Bitte Kunde angeben");
      return;
    }
    if (!formData.invoice_number) {
      alert(activeLang === 'PT' ? "Por favor informe número da fatura" : "Bitte Rechnungsnummer angeben");
      return;
    }
    await onSave(formData, !!editingRecord, editingRecord?.id);
  };

  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(clientSearch.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Upper header action layout */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-100 shadow-xs">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <Sparkles className="text-brand-blue" size={24} />
            {t.title}
          </h1>
          <p className="text-xs text-slate-400 mt-1 font-medium">{t.subtitle}</p>
        </div>
        <div className="flex gap-2">
          <button 
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 bg-slate-100 font-bold text-xs text-slate-700 hover:bg-slate-200 transition-all rounded-xl"
          >
            {t.btnCancel}
          </button>
          <button 
            type="button" 
            onClick={executeSave}
            className="px-6 py-2.5 bg-slate-950 text-white font-bold text-xs hover:bg-slate-850 transition-all shadow-md rounded-xl flex items-center gap-1.5"
          >
            <Save size={14} />
            <span>{t.btnSave}</span>
          </button>
        </div>
      </div>

      <form onSubmit={executeSave} className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
        {/* Left column (Informations + values) */}
        <div className="space-y-6">
          
          {/* Section 1: Informações Gerais */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-6 space-y-5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-3 flex items-center gap-2">
              <User size={16} className="text-brand-blue" />
              {t.generalSection}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-600 block">{t.labelDate}*</label>
                <input 
                  type="date" 
                  required
                  value={formData.date}
                  onChange={e => setFormData(prev => ({ ...prev, date: e.target.value }))}
                  className="w-full text-xs font-medium border border-slate-200 px-3 py-2.5 rounded-xl text-slate-700 bg-white shadow-xs focus:ring-1 focus:ring-slate-950 focus:border-slate-950 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-600 block">{t.labelInvoiceNum}*</label>
                <input 
                  type="text" 
                  required
                  placeholder="RE-2026-0001"
                  value={formData.invoice_number}
                  onChange={e => setFormData(prev => ({ ...prev, invoice_number: e.target.value }))}
                  className="w-full text-xs font-medium border border-slate-200 px-3 py-2.5 rounded-xl text-slate-700 bg-white placeholder:text-slate-350 shadow-xs focus:ring-1 focus:ring-slate-950 focus:outline-none"
                />
              </div>
            </div>

            {/* General Client Selection Dropdown Wrapper */}
            <div className="space-y-1.5 relative">
              <label className="text-xs font-bold text-slate-600 block">{t.labelClient}*</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <input 
                    type="text" 
                    placeholder={t.searchClientPlaceholder}
                    value={clientSearch}
                    onChange={e => {
                      setClientSearch(e.target.value);
                      setShowClientDropdown(true);
                      setFormData(prev => ({ ...prev, client_name: e.target.value }));
                    }}
                    onFocus={() => setShowClientDropdown(true)}
                    className="w-full text-xs font-medium border border-slate-200 pl-9 pr-3 py-2.5 rounded-xl text-slate-700 bg-white placeholder:text-slate-350 focus:ring-1 focus:ring-slate-950 focus:outline-none"
                  />
                  <Search className="absolute left-3 top-2.5 text-slate-350" size={16} />
                </div>
                
                <button 
                  type="button"
                  onClick={() => setShowAddClientForm(!showAddClientForm)}
                  className="px-3 bg-indigo-50 text-indigo-700 rounded-xl hover:bg-indigo-100 transition-all flex items-center gap-1 text-xs font-bold"
                >
                  <PlusCircle size={14} />
                  <span className="hidden sm:inline">{t.btnNewClient}</span>
                </button>
              </div>

              {/* Clients Suggestion Search panel */}
              {showClientDropdown && clientSearch.length > 0 && (
                <div className="absolute top-16 left-0 right-0 max-h-48 overflow-y-auto bg-white border border-slate-100 rounded-xl shadow-lg z-30 p-1 divide-y divide-slate-50">
                  {filteredClients.map(c => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => selectClient(c)}
                      className="w-full text-left px-3 py-2.5 hover:bg-slate-50 transition-all rounded-lg flex items-center justify-between group"
                    >
                      <div>
                        <p className="text-xs font-bold text-slate-800 group-hover:text-slate-950">{c.name}</p>
                        <p className="text-[10px] text-slate-400 font-medium">{c.email || 'N/A'}</p>
                      </div>
                      <ChevronRight size={14} className="text-slate-350" />
                    </button>
                  ))}
                  {filteredClients.length === 0 && (
                    <div className="p-3 text-center text-xs text-slate-400 font-semibold">{t.noClientFound}</div>
                  )}
                </div>
              )}
            </div>

            {/* Quick Add Client Inline Form */}
            {showAddClientForm && (
              <div className="bg-slate-50 rounded-2xl p-4 border border-dashed border-slate-200 mt-3 space-y-3">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <span className="text-xs font-bold text-slate-700">{t.btnNewClient}</span>
                  <button type="button" onClick={() => setShowAddClientForm(false)} className="text-slate-400 hover:text-slate-600"><X size={14} /></button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input 
                    type="text" 
                    placeholder="Nome da Empresa / Cliente" 
                    value={newClientData.name}
                    onChange={e => setNewClientData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full text-xs border border-slate-200 px-3 py-2 rounded-lg bg-white outline-none"
                  />
                  <input 
                    type="email" 
                    placeholder="E-mail" 
                    value={newClientData.email}
                    onChange={e => setNewClientData(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full text-xs border border-slate-200 px-3 py-2 rounded-lg bg-white"
                  />
                  <input 
                    type="text" 
                    placeholder="Telefone" 
                    value={newClientData.phone}
                    onChange={e => setNewClientData(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full text-xs border border-slate-200 px-3 py-2 rounded-lg bg-white"
                  />
                  <input 
                    type="text" 
                    placeholder="Reg. Coletivo / St-Nr / Tax-ID" 
                    value={newClientData.tax_id}
                    onChange={e => setNewClientData(prev => ({ ...prev, tax_id: e.target.value }))}
                    className="w-full text-xs border border-slate-200 px-3 py-2 rounded-lg bg-white"
                  />
                  <input 
                    type="text" 
                    placeholder="Endereço Completo" 
                    value={newClientData.address}
                    onChange={e => setNewClientData(prev => ({ ...prev, address: e.target.value }))}
                    className="w-full text-xs border border-slate-200 px-3 py-2 rounded-lg bg-white sm:col-span-2"
                  />
                </div>
                <button 
                  type="button" 
                  onClick={handleAddClient}
                  className="w-full py-2 bg-indigo-600 text-white font-bold text-xs rounded-lg hover:bg-indigo-700 transition"
                >
                  Confirmar Cadastro
                </button>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 block">{t.labelDescription}</label>
              <textarea 
                rows={3}
                placeholder="Ex. Gebäudereinigung de acordo com o plano do mês de novembro..."
                value={formData.description}
                onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="w-full text-xs font-medium border border-slate-200 px-3 py-2 rounded-xl text-slate-700 bg-white placeholder:text-slate-350 focus:outline-none"
              />
            </div>
          </div>

          {/* Section 2: Valores e Impostos */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-6 space-y-5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-3 flex items-center gap-2">
              <Calculator size={16} className="text-emerald-500" />
              {t.valuesSection}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-600 block">{t.labelNetto}</label>
                <input 
                  type="number" 
                  step="0.01"
                  value={formData.netto || ''}
                  onChange={e => handleValueChange('netto', parseFloat(e.target.value) || 0)}
                  className="w-full text-xs font-mono font-bold border border-slate-200 px-3 py-2.5 rounded-xl text-slate-800 bg-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-600 block">{t.labelIvaRate}</label>
                <select 
                  value={formData.iva_rate}
                  onChange={e => handleRateChange(e.target.value as any)}
                  className="w-full text-xs font-semibold border border-slate-200 px-3 py-2.5 rounded-xl text-slate-700 bg-white"
                >
                  <option value="19">19% Standard USt.</option>
                  <option value="7">7% Ermäßigte USt.</option>
                  <option value="0">0% Steuerfrei</option>
                  <option value="13b">§13b Reverse Charge (0%)</option>
                  <option value="exempt">Sonstige Steuerbefreit (Exempt)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-600 block">{t.labelIvaAmount}</label>
                <input 
                  type="text" 
                  readOnly 
                  value={`${formData.iva_amount.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`}
                  className="w-full text-xs font-mono font-bold border border-slate-100 px-3 py-2.5 rounded-xl text-slate-500 bg-slate-50/50 outline-none select-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-indigo-900 block">{t.labelBrutto}*</label>
                <input 
                  type="number" 
                  step="0.01"
                  value={formData.brutto || ''}
                  onChange={e => handleValueChange('brutto', parseFloat(e.target.value) || 0)}
                  className="w-full text-xs font-mono font-bold border border-slate-350 px-3 py-2.5 rounded-xl text-indigo-950 bg-indigo-50/20"
                />
              </div>
            </div>

            {/* §13b reverse charge alert panel */}
            {formData.iva_rate === '13b' && (
              <div className="bg-amber-50 rounded-2xl border border-amber-100 p-4 text-xs font-semibold text-amber-800 flex items-start gap-2">
                <AlertTriangle className="text-amber-500 shrink-0 mt-0.5" size={16} />
                <p>{t.reverseChargeAlert}</p>
              </div>
            )}
          </div>
        </div>

        {/* Right column (Status, payment, attachments) */}
        <div className="space-y-6">
          
          {/* Section 3: Status e Pagamento */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-6 space-y-5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-3 flex items-center gap-2">
              <CheckCircle2 size={16} className="text-[#34D399]" />
              {t.paymentSection}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-600 block">{t.labelPaymentMethod}</label>
                <select
                  value={formData.payment_method}
                  onChange={e => setFormData(prev => ({ ...prev, payment_method: e.target.value as any }))}
                  className="w-full text-xs font-semibold border border-slate-200 px-3 py-2.5 rounded-xl text-slate-700 bg-white"
                >
                  <option value="transfer">{activeLang === 'PT' ? 'Transferência Bancária' : activeLang === 'DE' ? 'Überweisung' : 'Bonifico'}</option>
                  <option value="cash">{activeLang === 'PT' ? 'Dinheiro' : activeLang === 'DE' ? 'Barzahlung' : 'Contanti'}</option>
                  <option value="card">{activeLang === 'PT' ? 'Cartão' : activeLang === 'DE' ? 'Direktkarte' : 'Carta'}</option>
                  <option value="paypal">PayPal</option>
                  <option value="other">{activeLang === 'PT' ? 'Outro' : activeLang === 'DE' ? 'Sonstige' : 'Altro'}</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-600 block">{t.labelStatus}</label>
                <select
                  value={formData.status}
                  onChange={e => setFormData(prev => ({ ...prev, status: e.target.value as any }))}
                  className="w-full text-xs font-semibold border border-slate-200 px-3 py-2.5 rounded-xl text-slate-700 bg-white"
                >
                  <option value="paid">{activeLang === 'PT' ? 'Confirmado / Pago' : activeLang === 'DE' ? 'Bezahlt' : 'Pagato'}</option>
                  <option value="pending">{activeLang === 'PT' ? 'Aberto / Pendente' : activeLang === 'DE' ? 'Offen' : 'In Sospeso'}</option>
                  <option value="partial">{activeLang === 'PT' ? 'Parcialmente Pago' : activeLang === 'DE' ? 'Teilweise bezahlt' : 'Parziale'}</option>
                  <option value="cancelled">{activeLang === 'PT' ? 'Storno / Cancelado' : activeLang === 'DE' ? 'Storniert' : 'Annullato'}</option>
                  <option value="expected">{activeLang === 'PT' ? 'Previsto / Projeção' : activeLang === 'DE' ? 'Prognostiziert' : 'Previsto'}</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-600 block">{t.labelNotes}</label>
              <textarea 
                rows={2}
                placeholder="Detalhes sobre a liquidação da nota..."
                value={formData.notes}
                onChange={e => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                className="w-full text-xs font-medium border border-slate-200 px-3 py-2 rounded-xl text-slate-700 bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Section 4: Anexos PDF */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-xs p-6 space-y-5">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-3 flex items-center gap-2">
              <Upload size={16} className="text-indigo-500" />
              {t.attachmentsSection}
            </h3>

            {/* Hidden Input File */}
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              accept=".pdf" 
              className="hidden" 
            />

            {!formData.pdfFileUrl ? (
              <div 
                onClick={handleFileUploadClick}
                className="border-2 border-dashed border-slate-200 hover:border-indigo-400 transition-all rounded-2xl p-6 text-center cursor-pointer group space-y-3"
              >
                <div className="w-12 h-12 bg-slate-50 text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 rounded-xl flex items-center justify-center mx-auto transition-all shadow-inner">
                  <Upload size={20} />
                </div>
                <div>
                  <p className="text-xs font-black text-slate-800 group-hover:text-indigo-950 transition-colors">{t.uploadTitle}</p>
                  <p className="text-[10px] text-slate-400 mt-1 font-semibold">{t.uploadHelp}</p>
                </div>
                {isUploading && (
                  <div className="text-xs font-bold text-indigo-600 flex items-center justify-center gap-1">
                    <div className="animate-spin w-3.5 h-3.5 border-2 border-indigo-600 border-t-transparent rounded-full" />
                    <span>{t.uploading}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex items-center justify-between gap-3 font-semibold">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center shrink-0">
                    <FileText size={20} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-black text-slate-800 truncate max-w-[180px] sm:max-w-xs">{formData.pdfFileName}</p>
                    <p className="text-[10px] text-slate-400 font-bold mt-0.5">{formatSize(formData.pdfFileSize || 0)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <a 
                    href={formData.pdfFileUrl} 
                    target="_blank" 
                    rel="noreferrer"
                    className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-white rounded-lg transition"
                    title="View file"
                  >
                    <Eye size={16} />
                  </a>
                  <button 
                    type="button" 
                    onClick={handleRemoveFile}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                    title="Remove file"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* VIES alert info card inside mock folder */}
            <div className="bg-indigo-50 text-indigo-950 p-4 border border-indigo-100/35 rounded-2xl flex gap-2.5 text-xs font-semibold leading-relaxed">
              <Info size={16} className="text-indigo-600 shrink-0 mt-0.5" />
              <p>{t.infoVies}</p>
            </div>
          </div>
        </div>

      </form>
    </div>
  );
}

const Info = ({ size, className }: { size: number; className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 16v-4" />
    <path d="M12 8h.01" />
  </svg>
);
