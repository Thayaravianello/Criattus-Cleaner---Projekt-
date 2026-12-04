import React, { useState, useEffect } from 'react';
import { 
  FolderOpen, Plus, Search, Trash2, Edit2, Upload, Calendar, Download, 
  X, AlertTriangle, File, CheckCircle, Loader2, Info
} from 'lucide-react';
import { fetchAPI } from '../lib/api';

interface Client {
  id: string;
  name: string;
  email: string;
  client_number?: string;
  company_name?: string;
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
  "Sonstiges"
];

export default function AdminCustomerDocuments() {
  const [documents, setDocuments] = useState<CustomerDocument[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  
  // Upload Form states
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [docTitle, setDocTitle] = useState('');
  const [docType, setDocType] = useState('Rechnung');
  const [docDesc, setDocDesc] = useState('');
  const [docFile, setDocFile] = useState<File | null>(null);
  const [visibleToCustomer, setVisibleToCustomer] = useState(true);
  const [downloadAllowed, setDownloadAllowed] = useState(true);
  
  // Edit Modal states
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<CustomerDocument | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editType, setEditType] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editVisible, setEditVisible] = useState(true);
  const [editDownloadAllowed, setEditDownloadAllowed] = useState(true);

  // Client Search filter inside Upload Form
  const [clientSearch, setClientSearch] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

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
      console.error("Fehler beim Laden der Admin-Dokumentendaten:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setDocFile(e.target.files[0]);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClientId) {
      alert("Bitte wählen Sie zuerst einen Kunden aus.");
      return;
    }
    if (!docTitle.trim()) {
      alert("Bitte geben Sie einen Titel für das Dokument an.");
      return;
    }
    if (!docFile) {
      alert("Bitte wählen Sie eine Datei aus.");
      return;
    }

    const client = clients.find(c => c.id === selectedClientId);
    if (!client) {
      alert("Ausgewählter Kunde ist ungültig.");
      return;
    }

    setIsUploading(true);
    try {
      // 1. Upload file to R2 / Storage
      const formData = new FormData();
      formData.append('file', docFile);

      const uploadRes = await fetchAPI('/api/customer-documents/upload', {
        method: 'POST',
        body: formData
      });

      if (!uploadRes.success) {
        throw new Error(uploadRes.error || "Fehler beim Hochladen der Datei");
      }

      // 2. Create customer document metadata in DB
      await fetchAPI('/api/customer-documents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: selectedClientId,
          customerName: client.name || "",
          customerEmail: client.email || "",
          companyName: client.company_name || "",
          title: docTitle,
          documentType: docType,
          description: docDesc,
          fileName: uploadRes.fileName || docFile.name,
          fileUrl: uploadRes.fileUrl,
          filePath: uploadRes.filePath || uploadRes.fileUrl,
          mimeType: uploadRes.mimeType || docFile.type,
          size: uploadRes.size || docFile.size,
          visibleToCustomer,
          downloadAllowed
        })
      });

      // Clear states & reload
      setDocTitle('');
      setDocDesc('');
      setDocFile(null);
      setSelectedClientId('');
      setClientSearch('');
      setIsUploadModalOpen(false);
      await loadData();
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Fehler beim Dokument-Upload.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleEditOpen = (doc: CustomerDocument) => {
    setEditingDoc(doc);
    setEditTitle(doc.title);
    setEditType(doc.documentType);
    setEditDesc(doc.description || '');
    setEditVisible(doc.visibleToCustomer ?? true);
    setEditDownloadAllowed(doc.downloadAllowed ?? true);
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoc) return;

    try {
      await fetchAPI(`/api/customer-documents/${editingDoc.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: editTitle,
          documentType: editType,
          description: editDesc,
          visibleToCustomer: editVisible,
          downloadAllowed: editDownloadAllowed
        })
      });

      setIsEditModalOpen(false);
      setEditingDoc(null);
      await loadData();
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Fehler beim Speichern der Änderungen.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Möchten Sie dieses Dokument wirklich unwiderruflich löschen?")) return;

    try {
      await fetchAPI(`/api/customer-documents/${id}`, {
        method: 'DELETE'
      });
      await loadData();
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Fehler beim Löschen des Dokuments.");
    }
  };

  const handleDownload = async (docId: string, fileName: string) => {
    try {
      const res = await fetch(`/api/customer-documents/download/${docId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('admin_token')}`
        }
      });
      if (!res.ok) throw new Error("Fehler beim Herunterladen der Datei.");
      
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

  // Filter local document list
  const filteredDocs = documents.filter(doc => {
    const q = searchQuery.toLowerCase();
    return (
      doc.title.toLowerCase().includes(q) ||
      (doc.description && doc.description.toLowerCase().includes(q)) ||
      doc.customerName.toLowerCase().includes(q) ||
      doc.documentType.toLowerCase().includes(q) ||
      doc.fileName.toLowerCase().includes(q)
    );
  });

  // Filter clients list for searchable upload dropdown
  const filteredDropdownClients = clients.filter(c => {
    const term = clientSearch.toLowerCase();
    return (
      c.name.toLowerCase().includes(term) ||
      (c.client_number && c.client_number.toLowerCase().includes(term)) ||
      (c.company_name && c.company_name.toLowerCase().includes(term))
    );
  });

  const getBadgeColor = (type: string) => {
    switch(type) {
      case 'Vertrag': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Rechnung': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Angebot': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Steuerdokument': return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'Reinigungsplan': return 'bg-teal-50 text-teal-700 border-teal-200';
      case 'Einsatzbericht': return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      default: return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Search block and Call to Action */}
      <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xs p-6 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 size-5" />
          <input 
            type="text"
            placeholder="Nach Dokument, Kunde oder Typ suchen..."
            className="w-full bg-slate-55 border-none rounded-xl py-3 pl-12 pr-4 text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-blue"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
        
        <button 
          onClick={() => setIsUploadModalOpen(true)}
          className="w-full sm:w-auto cursor-pointer bg-brand-blue text-white px-6 py-3.5 rounded-xl font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2 group text-sm active:scale-95 shadow-md shadow-blue-100"
        >
          <Plus size={16} /> Document hochladen
        </button>
      </div>

      {/* Main Files Table */}
      <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden min-h-[300px]">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 className="animate-spin text-brand-blue size-10" />
            <p className="text-slate-500 font-extrabold text-sm uppercase tracking-widest">Laden...</p>
          </div>
        ) : filteredDocs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-6">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mb-4 shadow-inner">
              <FolderOpen size={30} />
            </div>
            <h3 className="text-lg font-black text-slate-800 tracking-tight">Keine Dokumente gefunden</h3>
            <p className="text-slate-400 text-xs sm:text-sm max-w-sm mt-1">Laden Sie offizielle Dokumente hoch, um sie mit Ihren Kunden im Portal zu teilen.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-black tracking-widest text-[#065F5F] uppercase select-none">
                  <th className="py-4.5 px-6">Kunde</th>
                  <th className="py-4.5 px-6">Dokumenttitel / Datei</th>
                  <th className="py-4.5 px-6">Kategorie</th>
                  <th className="py-4.5 px-6">Datum</th>
                  <th className="py-4.5 px-6">Im Kundenportal</th>
                  <th className="py-4.5 px-6">Download-Freigabe</th>
                  <th className="py-4.5 px-6 text-right">Aktionen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 text-slate-700">
                {filteredDocs.map(doc => {
                  const clientObj = clients.find(c => c.id === doc.customerId);
                  return (
                    <tr key={doc.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-6">
                        <div className="space-y-0.5">
                          <p className="font-extrabold text-slate-900 text-sm leading-snug">{doc.customerName}</p>
                          <p className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                            {clientObj?.client_number && `No. ${clientObj.client_number}`}
                            {clientObj?.company_name && ` | ${clientObj.company_name}`}
                          </p>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="space-y-1 max-w-[320px]">
                          <p className="font-bold text-slate-850 text-sm truncate" title={doc.title}>{doc.title}</p>
                          <div className="flex items-center gap-2 text-[10px] text-slate-400 font-medium">
                            <File size={12} className="text-slate-300 shrink-0" />
                            <span className="truncate" title={doc.fileName}>{doc.fileName}</span>
                            {doc.size && <span className="text-slate-300 font-mono">({(doc.size / 1024 / 1024).toFixed(2)} MB)</span>}
                          </div>
                          {doc.description && (
                            <p className="text-[11px] text-slate-400 italic truncate" title={doc.description}>
                              {doc.description}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-2.5 py-1 text-[10px] font-black uppercase tracking-wider rounded-full border ${getBadgeColor(doc.documentType)}`}>
                          {doc.documentType}
                        </span>
                      </td>
                      <td className="py-4 px-6 font-mono text-xs font-semibold text-slate-500">
                        {new Date(doc.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-6">
                        {doc.visibleToCustomer ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100 uppercase tracking-widest select-none">
                            Sichtbar
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-500 bg-slate-50 px-2.5 py-1 rounded-full border border-slate-100 uppercase tracking-widest select-none">
                            Versteckt
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6">
                        {doc.downloadAllowed !== false ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full border border-teal-100 uppercase tracking-widest select-none">
                            Erlaubt
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-100 uppercase tracking-widest select-none">
                            Gesperrt
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => handleDownload(doc.id, doc.fileName)}
                            className="p-2 text-brand-blue hover:bg-indigo-50 rounded-lg transition-all"
                            title="Download"
                          >
                            <Download size={16} />
                          </button>
                          <button 
                            onClick={() => handleEditOpen(doc)}
                            className="p-2 text-amber-500 hover:bg-amber-50 rounded-lg transition-all"
                            title="Bearbeiten"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            onClick={() => handleDelete(doc.id)}
                            className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                            title="Löschen"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Upload Modal Drawer */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900">Kundendokument hochladen</h3>
                <p className="text-slate-500 text-xs mt-0.5">Sicherer Speicherort im Kunden-Dossier.</p>
              </div>
              <button onClick={() => setIsUploadModalOpen(false)} className="p-1.5 hover:bg-slate-100 rounded-full transition-colors">
                <X size={20} className="text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="p-6 space-y-4 flex-1 overflow-y-auto">
              
              {/* Select Client with custom dropdown search */}
              <div className="space-y-1.5 relative">
                <label className="text-[10px] font-black text-[#0a6f6f] uppercase tracking-wider">Empfänger (Kunde)</label>
                
                {/* Search controller box */}
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 size-4" />
                  <input 
                    type="text"
                    placeholder="Empfänger suchen..."
                    className="w-full bg-slate-50 border border-slate-200/60 rounded-xl py-2.5 pl-9 pr-4 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none"
                    value={clientSearch}
                    onFocus={() => setIsDropdownOpen(true)}
                    onChange={e => {
                      setClientSearch(e.target.value);
                      setIsDropdownOpen(true);
                    }}
                  />
                  {selectedClientId && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[9px] font-black uppercase tracking-widest text-[#065F5F] bg-teal-50 px-2 py-0.5 rounded border border-teal-100">
                      Zugeordnet
                    </div>
                  )}
                </div>

                {isDropdownOpen && (
                  <div className="absolute z-60 left-0 right-0 max-h-48 overflow-y-auto bg-white border border-slate-150 rounded-xl shadow-xl mt-1 py-1 divide-y divide-slate-50">
                    {filteredDropdownClients.length === 0 ? (
                      <p className="text-slate-400 text-xxs font-bold p-3 text-center">Keine Kunden übereinstimmend</p>
                    ) : (
                      filteredDropdownClients.map(c => (
                        <button
                          key={c.id}
                          type="button"
                          className="w-full text-left p-2 px-3 text-xs font-bold text-slate-700 hover:bg-indigo-50/55 transition-colors flex items-center justify-between"
                          onClick={() => {
                            setSelectedClientId(c.id);
                            setClientSearch(c.name);
                            setIsDropdownOpen(false);
                          }}
                        >
                          <div>
                            <p className="text-slate-900 font-extrabold">{c.name}</p>
                            <p className="text-[9px] text-slate-400 font-mono">
                              {c.client_number ? `No. ${c.client_number}` : c.email}
                              {c.company_name ? ` (${c.company_name})` : ''}
                            </p>
                          </div>
                          {selectedClientId === c.id && <CheckCircle className="text-brand-blue" size={14} />}
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Title */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-[#0a6f6f] uppercase tracking-wider">Dokumenttitel</label>
                <input 
                  type="text"
                  placeholder="z.B. Reinigungsvertrag 2026, Folgerechnung"
                  className="w-full bg-slate-50 border border-slate-200/60 rounded-xl py-2.5 px-4 text-xs font-semibold text-slate-800 focus:outline-none"
                  value={docTitle}
                  onChange={e => setDocTitle(e.target.value)}
                  required
                />
              </div>

              {/* Document Type select */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-[#0a6f6f] uppercase tracking-wider">Dokumententyp</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-200/60 rounded-xl py-2.5 px-3 text-xs font-semibold text-slate-800 focus:outline-none"
                    value={docType}
                    onChange={e => setDocType(e.target.value)}
                  >
                    {DOCUMENT_TYPES.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2 select-none pt-2 flex flex-col justify-center">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox"
                      className="rounded text-brand-blue focus:ring-brand-blue font-semibold"
                      checked={visibleToCustomer}
                      onChange={e => setVisibleToCustomer(e.target.checked)}
                    />
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">Im Kundenportal anzeigen</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox"
                      className="rounded text-brand-blue focus:ring-brand-blue font-semibold"
                      checked={downloadAllowed}
                      onChange={e => setDownloadAllowed(e.target.checked)}
                    />
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">Download erlauben</span>
                  </label>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-[#0a6f6f] uppercase tracking-wider">Beschreibung (Optional)</label>
                <textarea 
                  rows={2}
                  placeholder="Zusätzliche Kommentare für den Kunden..."
                  className="w-full bg-slate-50 border border-slate-200/60 rounded-xl py-2.5 px-4 text-xs font-semibold text-slate-800 focus:outline-none resize-none"
                  value={docDesc}
                  onChange={e => setDocDesc(e.target.value)}
                />
              </div>

              {/* File input / Drag Area */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-[#0a6f6f] uppercase tracking-wider">Datei auswählen</label>
                <div className="border-2 border-dashed border-slate-200 hover:border-brand-blue transition-all p-4 rounded-2xl flex flex-col items-center justify-center gap-2 bg-slate-50/50 relative">
                  <input 
                    type="file"
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    onChange={handleFileChange}
                    accept=".pdf,.png,.jpg,.jpeg,.doc,.docx"
                  />
                  <Upload size={24} className="text-slate-400" />
                  <p className="text-xs font-extrabold text-slate-600">Datei hochladen</p>
                  <p className="text-[9px] text-slate-400 font-mono">Erlaubte Formate: PDF, JPEG, PNG, DOC (max 200MB)</p>
                  {docFile && (
                    <div className="bg-white border border-slate-100 rounded-lg p-2.5 mt-2 flex items-center gap-2 max-w-xs truncate shadow-sm">
                      <File size={14} className="text-brand-blue" />
                      <span className="text-xxs font-mono font-bold text-slate-705 shrink truncate">{docFile.name}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Submission buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3 bg-white">
                <button 
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-55 transition-colors"
                >
                  Abbrechen
                </button>
                <button 
                  type="submit"
                  disabled={isUploading}
                  className="bg-brand-blue hover:bg-blue-700 disabled:bg-slate-300 text-white px-6 py-2.5 rounded-xl font-bold transition-all text-xs uppercase tracking-widest shadow-md shadow-blue-50 flex items-center gap-2"
                >
                  {isUploading ? (
                    <>
                      <Loader2 size={12} className="animate-spin" /> Synchronisieren...
                    </>
                  ) : (
                    'Jetzt freigeben'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal Drawer */}
      {isEditModalOpen && editingDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900">Dokument bearbeiten</h3>
                <p className="text-slate-500 text-xs mt-0.5">Metadaten steuern & Sichtbarkeit anpassen.</p>
              </div>
              <button onClick={() => setIsEditModalOpen(false)} className="p-1.5 hover:bg-slate-100 rounded-full transition-colors">
                <X size={20} className="text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              
              {/* Title */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-[#065F5F] uppercase tracking-wider">Dokumenttitel</label>
                <input 
                  type="text"
                  className="w-full bg-slate-50 border border-slate-200/60 rounded-xl py-2.5 px-4 text-xs font-semibold text-slate-800 focus:outline-none"
                  value={editTitle}
                  onChange={e => setEditTitle(e.target.value)}
                  required
                />
              </div>

              {/* Document Type */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-[#065F5F] uppercase tracking-wider">Dokumententyp</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-200/60 rounded-xl py-2.5 px-3 text-xs font-semibold text-slate-800 focus:outline-none"
                    value={editType}
                    onChange={e => setEditType(e.target.value)}
                  >
                    {DOCUMENT_TYPES.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2 select-none pt-2 flex flex-col justify-center">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox"
                      className="rounded text-brand-blue focus:ring-brand-blue font-semibold"
                      checked={editVisible}
                      onChange={e => setEditVisible(e.target.checked)}
                    />
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">Im Portal anzeigen</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input 
                      type="checkbox"
                      className="rounded text-brand-blue focus:ring-brand-blue font-semibold"
                      checked={editDownloadAllowed}
                      onChange={e => setEditDownloadAllowed(e.target.checked)}
                    />
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">Download erlauben</span>
                  </label>
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-[#065F5F] uppercase tracking-wider">Beschreibung (Optional)</label>
                <textarea 
                  rows={3}
                  className="w-full bg-slate-55 border border-slate-200/60 rounded-xl py-2.5 px-4 text-xs font-semibold text-slate-800 focus:outline-none resize-none"
                  value={editDesc}
                  onChange={e => setEditDesc(e.target.value)}
                />
              </div>

              <div className="text-xxs font-bold text-slate-400 bg-slate-50 p-3 rounded-xl border border-slate-100/50 flex items-start gap-2 leading-relaxed">
                <Info size={14} className="text-brand-blue shrink-0 mt-0.5" />
                <p>Änderungen der Metadaten werden sofort im Kundenportal reflektiert. Die Originaldatei ({editingDoc.fileName}) bleibt unberührt.</p>
              </div>

              {/* Submit / Cancel buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3 bg-white">
                <button 
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-55 transition-colors"
                >
                  Abbrechen
                </button>
                <button 
                  type="submit"
                  className="bg-brand-blue hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-bold transition-all text-xs uppercase tracking-widest shadow-md shadow-blue-50"
                >
                  Speichern
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
