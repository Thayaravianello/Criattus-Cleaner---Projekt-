import React, { useState, useEffect } from 'react';
import { 
  Folder, FolderOpen, Search, ArrowLeft, Download, Printer, 
  FileText, Users, Check, X, Eye, Edit, AlertCircle, 
  Trash2, Upload, Loader2, Link, Layers, FileCode, CheckCircle2,
  Lock, Globe, Smartphone, Mail, HelpCircle, FileCheck2
} from 'lucide-react';
import { fetchAPI } from '../lib/api';

interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  client_type?: string;
  company_name?: string;
  client_number?: string;
}

interface CustomerDocument {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  title: string;
  documentType: string;
  description?: string;
  fileName: string;
  fileUrl: string;
  filePath?: string;
  mimeType?: string;
  size?: number;
  visibleToCustomer: boolean;
  downloadAllowed?: boolean;
  createdAt: string;
}

const DOCUMENT_TYPES = [
  "Vertrag",
  "Rechnung",
  "Angebot",
  "Steuerdokument",
  "Reinigungsplan",
  "Einsatzbericht",
  "Photo",
  "Sonstiges"
];

const TRANSLATIONS = {
  PT: {
    section_title: "Pastas de Clientes",
    section_subtitle: "Organização e visualização de todos os HashNum e documentos por cliente",
    search_clients: "Buscar clientes por nome, e-mail...",
    search_docs: "Buscar por HashNum ou título...",
    filter_doc_type: "Tipo do Documento",
    filter_client_type: "Tipo de Cliente",
    all: "Todos",
    all_types: "Todos os tipos",
    private: "Privado",
    business: "Empresa",
    unlinked_folder: "Sem cliente vinculado",
    unlinked_desc: "Documentos que não puderam ser associados automaticamente",
    open_folder: "Abrir Pasta",
    view_profile: "Ver Perfil",
    total_docs: "documento(s)",
    back_to_folders: "Voltar para as pastas",
    created_at: "Criado em",
    visibility: "Visível ao cliente",
    download_auth: "Download permitido",
    actions: "Ações",
    yes: "Sim",
    no: "Não",
    edit_title: "Editar Documento",
    doc_title: "Título do Documento",
    doc_category: "Categoria",
    save_changes: "Salvar Alterações",
    cancel: "Cancelar",
    delete_confirm: "Tem certeza de que deseja deletar este documento?",
    download_err: "Erro ao baixar o arquivo.",
    upload_success: "Documento enviado com sucesso!",
    uploading: "Enviando arquivo...",
    upload_new: "Enviar Novo Documento para esta pasta",
    select_file: "Selecionar arquivo",
    link_client_manual: "Vincular a um cliente manualmente",
    select_client: "Selecione o Cliente",
    link_btn: "Vincular Documento",
    folder_of: "Pasta de",
    unlinked_sub: "Estes arquivos estão órfãos no sistema. Associe-os abaixo.",
    no_files: "Nenhum arquivo encontrado nesta pasta.",
    type_vertrag: "Contrato",
    type_rechnung: "Rechnung / Fatura",
    type_angebot: "Angebot / Proposta",
    type_steuer: "Impostos",
    type_plan: "Plano de Limpeza",
    type_report: "Relatório de Serviço",
    type_other: "Outro",
    sync_old_docs: "Sincronizar documentos antigos",
    sync_success: "Sincronização concluída com sucesso!",
    sync_loading: "Sincronizando..."
  },
  DE: {
    section_title: "Kundenordner",
    section_subtitle: "Organisation und Anzeige aller HashNum-Nummern und Dokumente nach Kunde",
    search_clients: "Suchen nach Name, E-Mail...",
    search_docs: "Suchen nach Hash-ID oder Titel...",
    filter_doc_type: "Dokumenttyp",
    filter_client_type: "Kundentyp",
    all: "Alle",
    all_types: "Alle Typen",
    private: "Privat",
    business: "Gewerbe",
    unlinked_folder: "Ohne verknüpften Kunden",
    unlinked_desc: "Dokumente, die keiner Person zugeordnet werden konnten",
    open_folder: "Ordner öffnen",
    view_profile: "Profil anzeigen",
    total_docs: "Dokument(e)",
    back_to_folders: "Zurück zu den Ordnern",
    created_at: "Erstellt am",
    visibility: "Sichtbar für Kunde",
    download_auth: "Download erlaubt",
    actions: "Aktionen",
    yes: "Ja",
    no: "Nein",
    edit_title: "Dokument bearbeiten",
    doc_title: "Dokumententitel",
    doc_category: "Kategorie",
    save_changes: "Änderungen speichern",
    cancel: "Abbrechen",
    delete_confirm: "Möchten Sie dieses Dokument wirklich löschen?",
    download_err: "Fehler beim Herunterladen der Datei.",
    upload_success: "Dokument erfolgreich hochgeladen!",
    uploading: "Datei wird hochgeladen...",
    upload_new: "Neues Dokument in diesen Ordner hochladen",
    select_file: "Datei auswählen",
    link_client_manual: "Manuell einem Kunden zuweisen",
    select_client: "Kunde auswählen",
    link_btn: "Dokument zuweisen",
    folder_of: "Ordner von",
    unlinked_sub: "Diese Dateien sind im System verwaist. Weisen Sie sie unten zu.",
    no_files: "Keine Dateien in diesem Ordner gefunden.",
    type_vertrag: "Vertrag",
    type_rechnung: "Rechnung",
    type_angebot: "Angebot",
    type_steuer: "Steuerdokument",
    type_plan: "Reinigungsplan",
    type_report: "Einsatzbericht",
    type_other: "Sonstiges",
    sync_old_docs: "Alte Dokumente synchronisieren",
    sync_success: "Synchronisierung erfolgreich abgeschlossen!",
    sync_loading: "Wird synchronisiert..."
  },
  IT: {
    section_title: "Cartelle Clienti",
    section_subtitle: "Organizzazione e visualizzazione di tutti i HashNum e documenti per cliente",
    search_clients: "Cerca clienti per nome, e-mail...",
    search_docs: "Cerca per Hash-ID o titolo...",
    filter_doc_type: "Tipo di Documento",
    filter_client_type: "Tipo di Cliente",
    all: "Tutti",
    all_types: "Tutti i tipi",
    private: "Privato",
    business: "Azienda",
    unlinked_folder: "Nessun cliente associato",
    unlinked_desc: "Documenti che non è stato possibile associare automaticamente",
    open_folder: "Apri Cartella",
    view_profile: "Vedi Profilo",
    total_docs: "documento/i",
    back_to_folders: "Torna alle cartelle",
    created_at: "Creato il",
    visibility: "Visibile al cliente",
    download_auth: "Download consentito",
    actions: "Azioni",
    yes: "Sì",
    no: "No",
    edit_title: "Modifica Documento",
    doc_title: "Titolo del Documento",
    doc_category: "Categoria",
    save_changes: "Salva Modifiche",
    cancel: "Annulla",
    delete_confirm: "Sei sicuro di voler eliminare questo documento?",
    download_err: "Errore durante il download del file.",
    upload_success: "Documento caricato con successo!",
    uploading: "Caricamento in corso...",
    upload_new: "Carica Nuovo Documento in questa cartella",
    select_file: "Seleziona file",
    link_client_manual: "Collega a un cliente manualmente",
    select_client: "Seleziona il Cliente",
    link_btn: "Collega Documento",
    folder_of: "Cartella di",
    unlinked_sub: "Questi file non sono associati nel sistema. Collegali qui sotto.",
    no_files: "Nessun file trovato in questa cartella.",
    type_vertrag: "Contratto",
    type_rechnung: "Rechnung / Fattura",
    type_angebot: "Angebot / Proposta",
    type_steuer: "Documento Fiscale",
    type_plan: "Piano di Pulizia",
    type_report: "Rapporto di Servizio",
    type_other: "Altro",
    sync_old_docs: "Sincronizza documenti vecchi",
    sync_success: "Sincronizzazione completata con successo!",
    sync_loading: "Sincronizzazione in corso..."
  }
};

export default function AdminClientFolders() {
  const [lang, setLang] = useState<'PT' | 'DE' | 'IT'>('DE');
  const t = TRANSLATIONS[lang];

  // Raw data from endpoints
  const [clients, setClients] = useState<Client[]>([]);
  const [documents, setDocuments] = useState<CustomerDocument[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  // States for folder navigation
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null); // 'unlinked' or client.id

  // Search & Filters
  const [clientSearch, setClientSearch] = useState('');
  const [clientTypeFilter, setClientTypeFilter] = useState('all');
  const [docSearch, setDocSearch] = useState('');
  const [docTypeFilter, setDocTypeFilter] = useState('all');

  // Manual Upload parameters
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState('Rechnung');
  const [newDesc, setNewDesc] = useState('');
  const [newFile, setNewFile] = useState<File | null>(null);
  const [newVisible, setNewVisible] = useState(true);
  const [newDownloadAllowed, setNewDownloadAllowed] = useState(true);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setNewFile(e.target.files[0]);
    }
  };

  // Edit Modal
  const [editingDoc, setEditingDoc] = useState<CustomerDocument | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editType, setEditType] = useState('');
  const [editVisible, setEditVisible] = useState(true);
  const [editDownloadAllowed, setEditDownloadAllowed] = useState(true);

  // Re-linking state (for orphans)
  const [linkingDocId, setLinkingDocId] = useState<string | null>(null);
  const [targetClientId, setTargetClientId] = useState('');

  // Loaded once on mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const docsData = await fetchAPI('/api/customer-documents');
      setDocuments(docsData || []);

      const clientsData = await fetchAPI('/api/admin/clients');
      setClients(clientsData || []);
    } catch (err) {
      console.error("Error loading Admin folder data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Maps documents to either a client.id or to the 'unlinked' category
  const getCategorizedDocuments = () => {
    const map: { [clientId: string]: CustomerDocument[] } = {};
    const unlinked: CustomerDocument[] = [];

    documents.forEach(doc => {
      // 1. Try exact matches on customerId
      let match = clients.find(c => c.id === doc.customerId);
      
      // 2. Fallback Layer 2: Match by trimmed case-insensitive email
      if (!match && doc.customerEmail) {
        const emailLower = doc.customerEmail.trim().toLowerCase();
        match = clients.find(c => c.email && c.email.trim().toLowerCase() === emailLower);
      }
      
      // Fallback Layer 3: Match by case-insensitive name with substring fallbacks (to support "Nicholas" mapping to "Nicholas Vianello")
      if (!match && doc.customerName) {
        const docNameLower = doc.customerName.trim().toLowerCase();
        // Exact match first
        match = clients.find(c => c.name && c.name.trim().toLowerCase() === docNameLower);
        
        // Substring fallback (either client name contains doc name, or vice versa)
        if (!match && docNameLower.length >= 3) {
          match = clients.find(c => {
            if (!c.name) return false;
            const cn = c.name.trim().toLowerCase();
            return cn.includes(docNameLower) || docNameLower.includes(cn);
          });
        }
      }

      // Fallback Layer 4: Match by company name
      if (!match && doc.companyName) {
        const compLower = doc.companyName.trim().toLowerCase();
        // Exact match first
        match = clients.find(c => c.company_name && c.company_name.trim().toLowerCase() === compLower);
        
        // Substring fallback
        if (!match && compLower.length >= 3) {
          match = clients.find(c => {
            if (!c.company_name) return false;
            const cc = c.company_name.trim().toLowerCase();
            return cc.includes(compLower) || compLower.includes(cc);
          });
        }
      }

      const categoryId = match ? match.id : 'unlinked';

      if (categoryId === 'unlinked') {
        unlinked.push(doc);
      } else {
        if (!map[categoryId]) {
          map[categoryId] = [];
        }
        map[categoryId].push(doc);
      }
    });

    return { map, unlinked };
  };

  const { map: folderMap, unlinked: unlinkedDocs } = getCategorizedDocuments();

  // Action: Download file
  const handleDownloadFile = async (docId: string, fileName: string) => {
    try {
      const res = await fetch(`/api/customer-documents/download/${docId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
        }
      });
      if (!res.ok) throw new Error(t.download_err);
      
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
      alert(err.message || t.download_err);
    }
  };

  // Action: Print file
  const handlePrintFile = (fileUrl: string) => {
    const printWindow = window.open(fileUrl, '_blank');
    if (printWindow) {
      printWindow.onload = () => {
        printWindow.print();
      };
    } else {
      // Fallback
      window.open(fileUrl, '_blank');
    }
  };

  // Action: Delete document (from the DB)
  const handleDeleteDoc = async (id: string) => {
    if (!window.confirm(t.delete_confirm)) return;
    try {
      await fetchAPI(`/api/customer-documents/${id}`, {
        method: 'DELETE'
      });
      // reload
      loadData();
    } catch (err: any) {
      alert(err.message || "Failed to delete");
    }
  };

  // Action: Manual upload within a client folder
  const handleDirectUploadDoc = async (e: React.FormEvent, client: Client) => {
    e.preventDefault();
    if (!newFile || !newTitle) {
      alert("Please choose a file and set a title");
      return;
    }

    setUploadingDoc(true);
    try {
      // 1. Upload the file
      const formData = new FormData();
      formData.append('file', newFile);
      
      const uploadRes = await fetchAPI('/api/customer-documents/upload', {
        method: 'POST',
        body: formData,
        headers: {} // Need empty for multipart
      });

      const fileUrlResult = uploadRes?.fileUrl || uploadRes?.url;
      if (!uploadRes || !fileUrlResult) {
        throw new Error("File upload failed, missing response URL");
      }

      // 2. Save document record in DB
      await fetchAPI('/api/customer-documents', {
        method: 'POST',
        body: JSON.stringify({
          customerId: client.id,
          customerName: client.name,
          customerEmail: client.email,
          companyName: client.company_name || "",
          title: newTitle,
          documentType: newType,
          description: newDesc,
          fileName: newFile.name,
          fileUrl: fileUrlResult,
          filePath: uploadRes.filePath || fileUrlResult,
          mimeType: newFile.type,
          size: newFile.size,
          visibleToCustomer: newVisible,
          downloadAllowed: newDownloadAllowed
        })
      });

      // Clear state and refresh
      setNewFile(null);
      setNewTitle('');
      setNewDesc('');
      alert(t.upload_success);
      loadData();
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Error uploading document");
    } finally {
      setUploadingDoc(false);
    }
  };

  // Action: Synchronize historical/external generated documents
  const handleSyncOldDocuments = async () => {
    setIsSyncing(true);
    try {
      const res = await fetchAPI('/api/admin/sync-old-documents', {
        method: 'POST'
      });
      if (res && res.success) {
        alert(t.sync_success || "Alte Dokumente erfolgreich synchronisiert!");
        loadData();
      } else {
        alert(res?.error || "Error during synchronization");
      }
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Error syncing documents");
    } finally {
      setIsSyncing(false);
    }
  };

  // Action: Manual linking of an unlinked document
  const handleLinkDocumentToClient = async (docId: string, clientId: string) => {
    if (!clientId) return;
    const target = clients.find(c => c.id === clientId);
    if (!target) return;

    try {
      await fetchAPI(`/api/customer-documents/${docId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          customerId: target.id,
          customerName: target.name,
          customerEmail: target.email,
          companyName: target.company_name || ""
        })
      });
      setLinkingDocId(null);
      setTargetClientId('');
      loadData();
    } catch (err: any) {
      alert("Failed to link document: " + err.message);
    }
  };

  // Action: Edit metadata
  const handleOpenEditModal = (doc: CustomerDocument) => {
    setEditingDoc(doc);
    setEditTitle(doc.title);
    setEditType(doc.documentType);
    setEditVisible(doc.visibleToCustomer);
    setEditDownloadAllowed(doc.downloadAllowed ?? true);
  };

  const handleUpdateMetadata = async () => {
    if (!editingDoc) return;
    try {
      await fetchAPI(`/api/customer-documents/${editingDoc.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          title: editTitle,
          documentType: editType,
          visibleToCustomer: editVisible,
          downloadAllowed: editDownloadAllowed
        })
      });
      setEditingDoc(null);
      loadData();
    } catch (err: any) {
      alert("Error: " + err.message);
    }
  };

  // Translation of documentType on Badge layout
  const getDocTypeTranslation = (typeStr: string) => {
    switch (typeStr.toLowerCase()) {
      case 'vertrag': return t.type_vertrag;
      case 'rechnung': return t.type_rechnung;
      case 'angebot': return t.type_angebot;
      case 'steuerdokument': return t.type_steuer;
      case 'reinigungsplan': return t.type_plan;
      case 'einsatzbericht': return t.type_report;
      default: return typeStr || t.type_other;
    }
  };

  // Match badge styling depending on the type of document
  const getBadgeColor = (typeStr: string) => {
    switch (typeStr.toLowerCase()) {
      case 'vertrag':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'rechnung':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'angebot':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'steuerdokument':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'reinigungsplan':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'einsatzbericht':
        return 'bg-teal-50 text-teal-700 border-teal-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const currentOpenFolderClient = clients.find(c => c.id === selectedFolder);
  const currentOpenFolderDocs = selectedFolder === 'unlinked' 
    ? unlinkedDocs 
    : (selectedFolder ? (folderMap[selectedFolder] || []) : []);

  // Filter inside the folder view (search and document type select)
  const filteredFolderDocs = currentOpenFolderDocs.filter(d => {
    if (docTypeFilter !== 'all' && d.documentType !== docTypeFilter) return false;
    
    const query = docSearch.toLowerCase().trim();
    if (!query) return true;

    return (
      d.title.toLowerCase().includes(query) ||
      (d.description && d.description.toLowerCase().includes(query)) ||
      d.id.toLowerCase().includes(query) ||
      d.fileName.toLowerCase().includes(query)
    );
  });

  // Filter client folders in root view
  const filteredClients = clients.filter(c => {
    // Client type filter
    if (clientTypeFilter !== 'all') {
      const type = c.client_type || 'privat';
      if (clientTypeFilter === 'private' && type.toLowerCase() !== 'privat' && type.toLowerCase() !== 'private') return false;
      if (clientTypeFilter === 'business' && type.toLowerCase() !== 'gewerbe' && type.toLowerCase() !== 'business' && type.toLowerCase() !== 'empresa') return false;
    }

    const query = clientSearch.toLowerCase().trim();
    if (!query) return true;

    return (
      c.name.toLowerCase().includes(query) ||
      c.email.toLowerCase().includes(query) ||
      (c.company_name && c.company_name.toLowerCase().includes(query)) ||
      (c.client_number && c.client_number.toLowerCase().includes(query))
    );
  });

  return (
    <div className="w-full bg-slate-50 min-h-screen">
      {/* Subheader Toolbar & Language Select */}
      <div className="bg-white border-b border-slate-100 px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-slate-800 text-xl tracking-tight flex items-center gap-2">
            <FolderOpen className="text-rose-500" size={24} />
            {t.section_title}
          </h2>
          <p className="text-slate-500 text-xs mt-1">
            {t.section_subtitle}
          </p>
        </div>

        {/* Action Controls & Flags */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-2xl border border-slate-200">
            <button 
              onClick={() => setLang('DE')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${lang === 'DE' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Deutsch
            </button>
            <button 
              onClick={() => setLang('PT')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${lang === 'PT' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Português
            </button>
            <button 
              onClick={() => setLang('IT')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${lang === 'IT' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Italiano
            </button>
          </div>
          
          {/* Manual document sync button */}
          <button 
            onClick={handleSyncOldDocuments}
            disabled={isSyncing}
            className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition-all border shadow-sm ${
              isSyncing 
                ? 'bg-amber-50 text-amber-500 border-amber-200 cursor-not-allowed' 
                : 'bg-indigo-50 hover:bg-indigo-100 border-indigo-200 hover:border-indigo-300 text-indigo-700 transition-colors'
            }`}
          >
            {isSyncing ? (
              <>
                <Loader2 size={14} className="animate-spin text-amber-500" />
                <span>{t.sync_loading || 'Sincronizando...'}</span>
              </>
            ) : (
              <>
                <FileCheck2 size={14} className="text-indigo-600" />
                <span>{t.sync_old_docs || 'Sincronizar antigos'}</span>
              </>
            )}
          </button>

          <button 
            onClick={loadData}
            className="p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-500 hover:text-slate-800 rounded-xl transition-all"
          >
            <svg className={`h-4 w-4 ${isLoading ? 'animate-spin text-rose-500' : ''}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </button>
        </div>
      </div>

      {isLoading && (
        <div className="p-12 text-center text-slate-500 text-xs font-medium flex items-center justify-center gap-2">
          <Loader2 className="animate-spin text-rose-500" size={16} />
          Laden der Daten...
        </div>
      )}

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        
        {/* VIEW 1: Grid of Client Folders */}
        {!selectedFolder && !isLoading && (
          <div>
            {/* Filter controls */}
            <div className="bg-white p-4.5 rounded-3xl border border-slate-100 shadow-xs flex flex-col md:flex-row gap-4 mb-8">
              <div className="relative flex-1">
                <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                  type="text" 
                  placeholder={t.search_clients}
                  value={clientSearch}
                  onChange={(e) => setClientSearch(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 pl-11 pr-4 py-2.5 rounded-2xl text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-rose-500/10 focus:border-rose-500 transition-all"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {/* Client Type Filter */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                    {t.filter_client_type}:
                  </span>
                  <select
                    value={clientTypeFilter}
                    onChange={(e) => setClientTypeFilter(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2.5 text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-rose-500/10 focus:border-rose-500 cursor-pointer"
                  >
                    <option value="all">{t.all}</option>
                    <option value="private">{t.private}</option>
                    <option value="business">{t.business}</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Folders Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              
              {/* SPECIAL: Orphan Document folder (Sem cliente) */}
              {unlinkedDocs.length > 0 && (
                <div 
                  onClick={() => setSelectedFolder('unlinked')}
                  className="group bg-rose-50/50 hover:bg-rose-50 border-2 border-dashed border-rose-200 hover:border-rose-300 rounded-3xl p-6 transition-all duration-300 cursor-pointer relative shadow-sm hover:shadow-md flex flex-col justify-between"
                >
                  <div>
                    {/* Folder Icon with badges */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="text-rose-500 transition-transform group-hover:scale-115 duration-300">
                        <FolderOpen size={48} strokeWidth={1.5} />
                      </div>
                      <span className="bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs rounded-full px-3 py-1">
                        {unlinkedDocs.length}
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-rose-800 text-base group-hover:text-rose-900 line-clamp-1">
                      {t.unlinked_folder}
                    </h3>
                    <p className="text-slate-500 text-xs mt-1.5 line-clamp-2 leading-relaxed">
                      {t.unlinked_desc}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-rose-100 flex items-center justify-between">
                    <span className="text-xs font-black uppercase text-rose-700 tracking-wider flex items-center gap-1.5">
                      <AlertCircle size={14} />
                      Zuweisung nötig
                    </span>
                    <ArrowLeft size={16} className="text-rose-500 rotate-180 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              )}

              {/* Standard dynamic folders of clients */}
              {filteredClients.map(client => {
                const clientDocs = folderMap[client.id] || [];
                const clientType = client.client_type || 'Privat';

                return (
                  <div 
                    key={client.id}
                    onClick={() => setSelectedFolder(client.id)}
                    className="group bg-white hover:bg-slate-50/50 border border-slate-200/80 rounded-3xl p-6 transition-all duration-300 cursor-pointer relative shadow-xs hover:shadow-md hover:border-slate-300 flex flex-col justify-between h-[210px]"
                  >
                    <div>
                      {/* folder icon and docs summary */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="text-sky-500 transition-transform group-hover:scale-115 duration-300">
                          <Folder size={48} strokeWidth={1.5} className="group-hover:hidden" />
                          <FolderOpen size={48} strokeWidth={1.5} className="hidden group-hover:block text-slate-800" />
                        </div>
                        <span className="bg-slate-100 text-slate-700 font-bold text-xs rounded-full px-2.5 py-0.5 border border-slate-200">
                          {clientDocs.length}
                        </span>
                      </div>

                      <h3 className="font-display font-bold text-slate-800 text-base leading-none tracking-tight group-hover:text-slate-900 truncate">
                        {client.name}
                      </h3>
                      <p className="text-slate-400 text-[10px] uppercase font-bold tracking-widest mt-1.5">
                        {client.company_name || clientType}
                      </p>
                      
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100/80 flex items-center justify-between text-xs text-slate-500">
                      <div className="min-w-0">
                        <span className="block truncate text-[11px] font-medium text-slate-400">{client.email}</span>
                      </div>
                      <ArrowLeft size={14} className="text-slate-400 rotate-180 transform group-hover:translate-x-1 group-hover:text-slate-700 transition-all shrink-0" />
                    </div>
                  </div>
                );
              })}

            </div>
          </div>
        )}


        {/* VIEW 2: Inside a Client's folder */}
        {selectedFolder && (
          <div className="space-y-8">
            
            {/* Header / Back navigation */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <button 
                onClick={() => {
                  setSelectedFolder(null);
                  setDocSearch('');
                  setDocTypeFilter('all');
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-800 font-semibold text-xs rounded-2xl shadow-xs transition-all shrink-0"
              >
                <ArrowLeft size={16} />
                {t.back_to_folders}
              </button>

              <div className="text-right sm:text-right flex flex-col">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
                  {t.folder_of}
                </span>
                <span className="font-display font-extrabold text-slate-800 text-xl tracking-tight">
                  {selectedFolder === 'unlinked' ? t.unlinked_folder : currentOpenFolderClient?.name}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Sidebar: client information details */}
              <div className="lg:col-span-4 space-y-6">
                
                {/* Profile detail card */}
                <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-xs relative overflow-hidden">
                  <div className="absolute right-0 top-0 h-16 w-16 bg-radial-gradient from-rose-500/5 to-transparent rounded-full -mr-4 -mt-4" />
                  
                  <h3 className="font-display font-bold text-slate-800 text-md pb-4 border-b border-slate-100 flex items-center gap-2">
                    <Users size={18} className="text-rose-500" />
                    Kundenprofil
                  </h3>

                  {selectedFolder === 'unlinked' ? (
                    <div className="pt-4 space-y-4">
                      <p className="text-xs text-rose-500 font-medium leading-relaxed">
                        {t.unlinked_sub}
                      </p>
                      <div className="bg-rose-50/50 p-4 rounded-2xl border border-rose-100 flex gap-2 items-start text-xs text-rose-700">
                        <AlertCircle className="shrink-0 mt-0.5" size={16} />
                        <span>Manuelle Verknüpfung der Dokumente wird unten ermöglicht, indem das Symbol aufgerufen wird.</span>
                      </div>
                    </div>
                  ) : (
                    <div className="pt-4 space-y-4 text-xs font-semibold">
                      <div className="grid grid-cols-3 gap-1">
                        <span className="text-slate-400">Telefon:</span>
                        <span className="col-span-2 text-slate-700">{currentOpenFolderClient?.phone || '-'}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        <span className="text-slate-400">E-Mail:</span>
                        <span className="col-span-2 text-slate-700 break-all">{currentOpenFolderClient?.email}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        <span className="text-slate-400">Adresse:</span>
                        <span className="col-span-2 text-slate-700 leading-relaxed font-normal">{currentOpenFolderClient?.address || '-'}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        <span className="text-slate-400">Steuer-ID:</span>
                        <span className="col-span-2 text-slate-700 font-mono">{currentOpenFolderClient?.tax_id || '-'}</span>
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        <span className="text-slate-400">Kundentyp:</span>
                        <span className="col-span-2">
                          <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md font-bold text-[10px] uppercase">
                            {currentOpenFolderClient?.client_type || 'Privat'}
                          </span>
                        </span>
                      </div>
                      {currentOpenFolderClient?.company_name && (
                        <div className="grid grid-cols-3 gap-1">
                          <span className="text-slate-400">Firma:</span>
                          <span className="col-span-2 text-slate-700">{currentOpenFolderClient?.company_name}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Direct Upload form - only when user has client selected */}
                {selectedFolder !== 'unlinked' && currentOpenFolderClient && (
                  <form 
                    onSubmit={(e) => handleDirectUploadDoc(e, currentOpenFolderClient)}
                    className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xs space-y-4"
                  >
                    <h3 className="font-display font-bold text-slate-800 text-md flex items-center gap-2">
                      <Upload size={18} className="text-rose-500" />
                      {t.upload_new}
                    </h3>

                    <div className="space-y-3.5">
                      <div>
                        <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider mb-1.5">
                          {t.doc_title} *
                        </label>
                        <input 
                          type="text" 
                          required
                          value={newTitle}
                          onChange={(e) => setNewTitle(e.target.value)}
                          placeholder="z.B. Reinigungsvertrag_2026.pdf"
                          className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-2xl text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-rose-500/10 focus:border-rose-500 transition-all"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider mb-1.5">
                            {t.doc_category} *
                          </label>
                          <select 
                            value={newType}
                            onChange={(e) => setNewType(e.target.value)}
                            className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-2xl text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-rose-500/10 focus:border-rose-500 cursor-pointer"
                          >
                            {DOCUMENT_TYPES.map(type => (
                              <option key={type} value={type}>{type}</option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider mb-1.5">
                            {t.select_file} *
                          </label>
                          <input 
                            type="file" 
                            required
                            onChange={handleFileChange}
                            className="w-full text-xs text-slate-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-[10px] file:font-black file:uppercase file:bg-slate-100 file:text-slate-800 hover:file:bg-slate-200 cursor-pointer"
                          />
                        </div>
                      </div>

                      {/* Toggles */}
                      <div className="pt-2 flex flex-col gap-2">
                        <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-600">
                          <input 
                            type="checkbox" 
                            checked={newVisible}
                            onChange={(e) => setNewVisible(e.target.checked)}
                            className="rounded text-rose-500 focus:ring-rose-500 h-4 w-4"
                          />
                          <span>{t.visibility}</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-600">
                          <input 
                            type="checkbox" 
                            checked={newDownloadAllowed}
                            onChange={(e) => setNewDownloadAllowed(e.target.checked)}
                            className="rounded text-rose-500 focus:ring-rose-500 h-4 w-4"
                          />
                          <span>{t.download_auth}</span>
                        </label>
                      </div>

                      <button 
                        type="submit"
                        disabled={uploadingDoc}
                        className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-md shadow-slate-900/10 disabled:opacity-50"
                      >
                        {uploadingDoc ? (
                          <>
                            <Loader2 className="animate-spin" size={14} />
                            {t.uploading}
                          </>
                        ) : (
                          <>
                            <Upload size={14} />
                            Hochladen
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}

              </div>

              {/* Main files grid list of client documents */}
              <div className="lg:col-span-8 space-y-6">
                
                {/* Filter / Search inside files list */}
                <div className="bg-white p-4.5 rounded-3xl border border-slate-100 flex flex-col sm:flex-row gap-4 items-center">
                  <div className="relative flex-1 w-full">
                    <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder={t.search_docs}
                      value={docSearch}
                      onChange={(e) => setDocSearch(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 pl-11 pr-4 py-2.5 rounded-2xl text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-rose-500/10 focus:border-rose-500"
                    />
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-end">
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                      {t.filter_doc_type}:
                    </span>
                    <select
                      value={docTypeFilter}
                      onChange={(e) => setDocTypeFilter(e.target.value)}
                      className="bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
                    >
                      <option value="all">{t.all}</option>
                      {DOCUMENT_TYPES.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Table Files display card */}
                <div className="bg-white rounded-3xl border border-slate-100 shadow-xs overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left">
                      <thead>
                        <tr className="border-b border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400/80 bg-slate-50/50">
                          <th className="py-4.5 px-6">Hash ID / Titel</th>
                          <th className="py-4.5 px-6">Typ</th>
                          <th className="py-4.5 px-6">{t.created_at}</th>
                          <th className="py-4.5 px-6">Zustand</th>
                          <th className="py-4.5 px-6 text-right">Aktionen</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100/70 text-xs font-semibold text-slate-700">
                        {filteredFolderDocs.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="py-12 px-6 text-center text-slate-400 font-medium">
                              {t.no_files}
                            </td>
                          </tr>
                        ) : (
                          filteredFolderDocs.map((doc) => (
                            <tr key={doc.id} className="hover:bg-slate-50/40 transition-colors">
                              
                              <td className="py-4.5 px-6">
                                <div className="flex items-start gap-2.5 max-w-[280px]">
                                  <FileText className="text-slate-400 shrink-0 mt-0.5" size={16} />
                                  <div className="min-w-0">
                                    <span className="block font-bold text-slate-800 truncate" title={doc.title}>
                                      {doc.title}
                                    </span>
                                    <span className="block font-mono text-[9px] text-slate-400 truncate mt-0.5" title={doc.id}>
                                      ID: {doc.id.substring(0, 8)}...
                                    </span>
                                  </div>
                                </div>
                              </td>

                              <td className="py-4.5 px-6">
                                <span className={`px-2.5 py-1 text-[9px] font-black uppercase tracking-wider rounded-full border ${getBadgeColor(doc.documentType)}`}>
                                  {getDocTypeTranslation(doc.documentType)}
                                </span>
                              </td>

                              <td className="py-4.5 px-6 text-slate-500 font-normal">
                                {doc.createdAt ? new Date(doc.createdAt).toLocaleDateString() : '-'}
                              </td>

                              <td className="py-4.5 px-6">
                                <div className="flex flex-col gap-1">
                                  {/* Visible Customer Toggle Indicator */}
                                  <span className={`inline-flex items-center gap-1 text-[10px] ${doc.visibleToCustomer ? 'text-emerald-600' : 'text-slate-400'}`}>
                                    <span className={`w-1 w-1 h-1 h-1 rounded-full ${doc.visibleToCustomer ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                                    Portal: {doc.visibleToCustomer ? t.yes : t.no}
                                  </span>
                                  {/* Download permission Indicator */}
                                  <span className={`inline-flex items-center gap-1 text-[10px] ${doc.downloadAllowed !== false ? 'text-blue-600' : 'text-slate-400'}`}>
                                    <span className={`w-1 w-1 h-1 h-1 rounded-full ${doc.downloadAllowed !== false ? 'bg-blue-500' : 'bg-slate-300'}`} />
                                    Download: {doc.downloadAllowed !== false ? t.yes : t.no}
                                  </span>
                                </div>
                              </td>

                              <td className="py-4.5 px-6 text-right">
                                <div className="flex items-center justify-end gap-2.5">
                                  
                                  {/* If unlinked, allow manually assigning */}
                                  {selectedFolder === 'unlinked' && (
                                    <button 
                                      onClick={() => setLinkingDocId(doc.id)}
                                      title={t.link_client_manual}
                                      className="p-1.5 hover:bg-rose-50 text-rose-500 rounded-lg hover:text-rose-700 transition-all border border-rose-100 hover:border-rose-200"
                                    >
                                      <Link size={14} />
                                    </button>
                                  )}

                                  <button
                                    onClick={() => window.open(doc.fileUrl, '_blank')}
                                    title="Vorschau / Offline-Link"
                                    className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded-lg transition-all"
                                  >
                                    <Eye size={14} />
                                  </button>

                                  <button
                                    onClick={() => handleDownloadFile(doc.id, doc.fileName)}
                                    title="Herunterladen"
                                    className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded-lg transition-all"
                                  >
                                    <Download size={14} />
                                  </button>

                                  <button
                                    onClick={() => handlePrintFile(doc.fileUrl)}
                                    title="Drucken"
                                    className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded-lg transition-all"
                                  >
                                    <Printer size={14} />
                                  </button>

                                  <button
                                    onClick={() => handleOpenEditModal(doc)}
                                    title="Bearbeiten"
                                    className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-slate-800 rounded-lg transition-all"
                                  >
                                    <Edit size={14} />
                                  </button>

                                  <button
                                    onClick={() => handleDeleteDoc(doc.id)}
                                    title="Löschen"
                                    className="p-1.5 hover:bg-rose-50 text-rose-500 hover:text-rose-700 rounded-lg transition-all"
                                  >
                                    <Trash2 size={14} />
                                  </button>

                                </div>
                              </td>

                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>

            </div>

          </div>
        )}

      </div>


      {/* MODAL: Re-linking Unlinked Documents */}
      {linkingDocId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl border border-slate-100 p-6 max-w-md w-full shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-display font-bold text-slate-800 text-base">
                {t.link_client_manual}
              </h3>
              <button 
                onClick={() => {
                  setLinkingDocId(null);
                  setTargetClientId('');
                }}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 pt-1">
              <div className="text-xs text-slate-500 leading-relaxed font-semibold">
                Wählen Sie unten den korrekten Kunden aus, um dieses Dokument direkt zuzuweisen. Nach dem Verknüpfen erscheint es automatisch in dessen Ordner.
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider mb-1.5">
                  {t.select_client}
                </label>
                <select
                  value={targetClientId}
                  onChange={(e) => setTargetClientId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-3.5 py-3 rounded-2xl text-xs font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-rose-500/10 focus:border-rose-500 cursor-pointer"
                >
                  <option value="">-- Kunden wählen --</option>
                  {clients.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.company_name || c.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-3 pt-3">
                <button 
                  onClick={() => {
                    setLinkingDocId(null);
                    setTargetClientId('');
                  }}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-2xl font-bold text-xs text-center transition-all"
                >
                  {t.cancel}
                </button>
                <button 
                  onClick={() => handleLinkDocumentToClient(linkingDocId, targetClientId)}
                  disabled={!targetClientId}
                  className="flex-1 bg-slate-900 hover:bg-slate-800 text-white py-3 rounded-2xl font-bold text-xs text-center transition-all disabled:opacity-50"
                >
                  {t.link_btn}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}


      {/* MODAL: Edit Document Metadata */}
      {editingDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-display font-medium text-slate-800 text-base">
                {t.edit_title}
              </h3>
              <button 
                onClick={() => setEditingDoc(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 pt-1">
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider mb-1.5">
                  {t.doc_title}
                </label>
                <input 
                  type="text" 
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-2xl text-xs font-semibold text-slate-700 outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-black uppercase text-slate-400 tracking-wider mb-1.5">
                  {t.doc_category}
                </label>
                <select 
                  value={editType}
                  onChange={(e) => setEditType(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 px-3 py-2.5 rounded-2xl text-xs font-semibold text-slate-700 outline-none cursor-pointer"
                >
                  {DOCUMENT_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              {/* Toggles */}
              <div className="pt-2 flex flex-col gap-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-600">
                  <input 
                    type="checkbox" 
                    checked={editVisible}
                    onChange={(e) => setEditVisible(e.target.checked)}
                    className="rounded text-rose-500 focus:ring-rose-500 h-4 w-4"
                  />
                  <span>{t.visibility}</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-600">
                  <input 
                    type="checkbox" 
                    checked={editDownloadAllowed}
                    onChange={(e) => setEditDownloadAllowed(e.target.checked)}
                    className="rounded text-rose-500 focus:ring-rose-500 h-4 w-4"
                  />
                  <span>{t.download_auth}</span>
                </label>
              </div>

              <div className="flex items-center gap-3 pt-3">
                <button 
                  onClick={() => setEditingDoc(null)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-2xl font-bold text-xs transition-all"
                >
                  {t.cancel}
                </button>
                <button 
                  onClick={handleUpdateMetadata}
                  className="flex-1 bg-rose-500 hover:bg-rose-600 text-white py-3 rounded-2xl font-bold text-xs transition-all shadow-md shadow-rose-500/10"
                >
                  {t.save_changes}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
