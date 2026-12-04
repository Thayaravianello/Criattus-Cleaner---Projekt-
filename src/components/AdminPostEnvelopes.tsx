import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Mail, Download, Printer, User, Search, MapPin, Building2, Check, Sparkles, RefreshCw, ChevronDown } from 'lucide-react';
import { jsPDF } from 'jspdf';

interface Client {
  id: string;
  name: string;
  email?: string;
  address?: string; // e.g. "Musterstraße 1, 12345 Musterstadt"
  phone?: string;
  companyName?: string;
}

interface AdminPostEnvelopesProps {
  clients: Client[];
  sepaClients?: any[];
  COMPANY_INFO: {
    name: string;
    address: string;
    logo: string;
  };
}

export default function AdminPostEnvelopes({ clients, sepaClients = [], COMPANY_INFO }: AdminPostEnvelopesProps) {
  const [format, setFormat] = useState<'dl' | 'a4'>('dl');
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Click outside listener for dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Sender fields (defaulting to requested values)
  const [senderName, setSenderName] = useState<string>('Thayara Soares Ferreira & Nicholas');
  const [senderStreet, setSenderStreet] = useState<string>('Schellingstr. 12');
  const [senderCity, setSenderCity] = useState<string>('07548 Gera');
  const [includeLogo, setIncludeLogo] = useState<boolean>(true);
  const [logoBase64, setLogoBase64] = useState<string | null>(null);
  const [stampValue, setStampValue] = useState<string>('0,85');

  // Preload logo image to base64 synchronously for jsPDF reliability
  useEffect(() => {
    if (COMPANY_INFO.logo) {
      const img = new Image();
      img.crossOrigin = 'Anonymous';
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          try {
            const dataURL = canvas.toDataURL('image/png');
            setLogoBase64(dataURL);
          } catch (err) {
            console.error('Failed to convert logo to data URL:', err);
          }
        }
      };
      img.onerror = (err) => {
        console.error('Failed to preload logo image:', err);
      };
      img.src = COMPANY_INFO.logo;
    }
  }, [COMPANY_INFO.logo]);

  // Unified clients list containing both general clients and SEPA recipients
  const unifiedClients = React.useMemo(() => {
    const list: any[] = [];
    
    // 1. General clients
    clients.forEach(c => {
      list.push({
        id: `general-${c.id}`,
        name: c.name,
        address: c.address || '',
        source: 'Geral',
        street: '',
        city: ''
      });
    });

    // 2. SEPA clients
    sepaClients.forEach(sc => {
      const addr = `${sc.recipientStreet || ''}, ${sc.recipientZipCity || ''}`.trim();
      list.push({
        id: `sepa-${sc.id}`,
        name: sc.recipientName,
        address: addr,
        source: 'SEPA-Empfänger',
        street: sc.recipientStreet || '',
        city: sc.recipientZipCity || ''
      });
    });

    return list;
  }, [clients, sepaClients]);

  // Recipient fields
  const [recipientName, setRecipientName] = useState<string>('');
  const [recipientStreet, setRecipientStreet] = useState<string>('');
  const [recipientCity, setRecipientCity] = useState<string>('');

  // Auto-fill from selected client
  useEffect(() => {
    if (selectedClientId) {
      const client = unifiedClients.find(c => c.id === selectedClientId);
      if (client) {
        setRecipientName(client.name);
        
        if (client.source === 'SEPA-Empfänger') {
          setRecipientStreet(client.street);
          setRecipientCity(client.city);
        } else {
          // Split address if formatted with comma, newline, or German 5-digit ZIP pattern
          if (client.address) {
            const trimmedAddr = client.address.trim();
            const parts = trimmedAddr.split(',');
            if (parts.length >= 2) {
              setRecipientStreet(parts[0].trim());
              setRecipientCity(parts.slice(1).join(',').trim());
            } else {
              const newlineParts = trimmedAddr.split('\n');
              if (newlineParts.length >= 2) {
                setRecipientStreet(newlineParts[0].trim());
                setRecipientCity(newlineParts.slice(1).join(' ').trim());
              } else {
                // Try to find a 5-digit German ZIP code
                const match = trimmedAddr.match(/(.*?)(\b\d{5}\b\s+.*)/);
                if (match) {
                  setRecipientStreet(match[1].trim());
                  setRecipientCity(match[2].trim());
                } else {
                  setRecipientStreet(trimmedAddr);
                  setRecipientCity('');
                }
              }
            }
          } else {
            setRecipientStreet('');
            setRecipientCity('');
          }
        }
      }
    }
  }, [selectedClientId, unifiedClients]);

  // Filter clients for search
  const filteredClients = unifiedClients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.address && c.address.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const resetForm = () => {
    setSelectedClientId('');
    setRecipientName('');
    setRecipientStreet('');
    setRecipientCity('');
    setSearchTerm('');
    setStampValue('0,85');
  };

  const handleGeneratePDF = async (shouldPrint = false) => {
    if (!recipientName || !recipientStreet) {
      alert('Bitte füllen Sie den Empfänger-Namen und mindestens ein Adressfeld aus.');
      return;
    }

    try {
      // Create jsPDF instance
      // DL Envelope is 220 mm x 110 mm
      // A4 is 210 mm x 297 mm
      const doc = format === 'dl' 
        ? new jsPDF({ orientation: 'landscape', unit: 'mm', format: [220, 110] })
        : new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

      // Add logo helper
      if (includeLogo) {
        try {
          // Use loaded base64 version of the logo if available to avoid relative image path crashes
          const logoToUse = logoBase64 || COMPANY_INFO.logo;
          doc.addImage(logoToUse, 'PNG', format === 'dl' ? 20 : 25, format === 'dl' ? 15 : 24, format === 'dl' ? 25 : 45, format === 'dl' ? 10 : 18);
        } catch (err) {
          console.error("Could not add company logo to PDF:", err);
          // Fallback text banner
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(format === 'dl' ? 10 : 14);
          doc.setTextColor(15, 23, 42); // brand-dark
          doc.text(COMPANY_INFO.name.toUpperCase(), format === 'dl' ? 20 : 25, format === 'dl' ? 22 : 32);
        }
      }

      // 1. SENDER LAYOUT (Top-Left)
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85); // slate-700
      
      if (format === 'dl') {
        doc.setFontSize(8);
        const textStartY = includeLogo ? 29 : 20;
        doc.text(senderName, 20, textStartY);
        doc.text(`${senderStreet}, ${senderCity}`, 20, textStartY + 4);
      } else {
        // A4 Layout
        doc.setFontSize(10);
        const textStartY = includeLogo ? 48 : 25;
        doc.text(senderName, 25, textStartY);
        doc.text(`${senderStreet}, ${senderCity}`, 25, textStartY + 5);
        
        // Add a clean thin divider below sender on A4
        doc.setDrawColor(226, 232, 240); // slate-200
        doc.setLineWidth(0.3);
        doc.line(25, textStartY + 10, 185, textStartY + 10);
      }

      // 2. STAMP PLACEHOLDER (Top-Right)
      doc.setDrawColor(203, 213, 225); // slate-300
      doc.setLineWidth(0.4);
      
      if (format === 'dl') {
        // DL envelope postage stamp box (usually top-right: 15-20 mm square or 15x20)
        doc.rect(180, 15, 20, 25);
        if (stampValue && stampValue.trim() !== '') {
          doc.setFont('helvetica', 'bold');
          // Scale font size down slightly if text is long
          const isLongValue = stampValue.trim().length > 5;
          doc.setFontSize(isLongValue ? 8 : 10);
          doc.setTextColor(51, 65, 85); // slate-700
          doc.text(stampValue.trim(), 190, 29, { align: 'center' });
        } else {
          doc.setFont('helvetica', 'italic');
          doc.setFontSize(7);
          doc.setTextColor(148, 163, 184); // slate-400
          doc.text("Porto /", 190, 25, { align: 'center' });
          doc.text("Briefmarke", 190, 29, { align: 'center' });
        }
      } else {
        // A4 sheet has no stamp box since standard letters are put in envelopes,
        // but let's include it optionally or just leave top-right clean.
        doc.rect(165, 25, 20, 25);
        if (stampValue && stampValue.trim() !== '') {
          doc.setFont('helvetica', 'bold');
          const isLongValue = stampValue.trim().length > 5;
          doc.setFontSize(isLongValue ? 8 : 10);
          doc.setTextColor(51, 65, 85); // slate-700
          doc.text(stampValue.trim(), 175, 39, { align: 'center' });
        } else {
          doc.setFont('helvetica', 'italic');
          doc.setFontSize(7);
          doc.setTextColor(148, 163, 184);
          doc.text("Porto /", 175, 35, { align: 'center' });
          doc.text("Briefmarke", 175, 39, { align: 'center' });
        }
      }

      // 3. RECIPIENT LAYOUT (Bottom-Right)
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42); // slate-900

      if (format === 'dl') {
        doc.setFontSize(10.5);
        // Positioned perfectly at the lower right quadrant, right-justified
        const recX = 200;
        const recY = 75;
        
        doc.text(recipientName, recX, recY, { align: 'right' });
        doc.setFont('helvetica', 'normal');
        doc.text(recipientStreet, recX, recY + 5.5, { align: 'right' });
        doc.text(recipientCity, recX, recY + 11, { align: 'right' });
      } else {
        // A4 Layout - standard position for window envelopes is on the left-side (X: 20-25)
        // However, to follow user layout request of "depois do lado direito embaixo no envelope o endereco e dados do cliente",
        // we put the recipient on the bottom-right quadrant of the A4 layout as well, right-justified.
        doc.setFontSize(12);
        const recX = 185;
        const recY = 230; // placed way lower on page, right-aligned quadrant, right-justified
        
        doc.text(recipientName, recX, recY, { align: 'right' });
        doc.setFont('helvetica', 'normal');
        doc.text(recipientStreet, recX, recY + 7, { align: 'right' });
        doc.text(recipientCity, recX, recY + 14, { align: 'right' });
      }

      // Save or print
      const filename = `Briefumschlag_${recipientName.replace(/\s+/g, '_')}_${format.toUpperCase()}.pdf`;
      if (shouldPrint) {
        // Safe cross-platform and sandboxed printing helper
        // autoPrint adds a directive inside the PDF so when downloaded and/or opened, it initiates browser printing immediately.
        doc.autoPrint();
        doc.save(filename);
        
        // Also try opening in a new tab for direct printing if not blocked by browser sandboxing
        try {
          const blobUrl = doc.output('bloburl');
          window.open(blobUrl, '_blank');
        } catch (e) {
          console.warn("Direct print popup window was blocked, falling back to downloaded file print:", e);
        }
      } else {
        doc.save(filename);
      }

    } catch (err: any) {
      console.error('Error creating envelope PDF:', err);
      alert(`Fehler beim Erstellen der PDF-Datei: ${err.message || 'Unbekannter Fehler'}`);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 text-left" id="envelope-post-section">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Form Column */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white rounded-[2.5rem] p-8 md:p-10 border border-slate-100 shadow-sm">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-blue-50 text-brand-blue rounded-2xl flex items-center justify-center">
                <Mail size={24} />
              </div>
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900">Briefumschlag-Konfigurator</h3>
                <p className="text-slate-400 text-sm mt-0.5">Gestalten Sie Postaufkleber oder Direktdrucke</p>
              </div>
            </div>

            {/* Stage / Select Format */}
            <div className="space-y-6">
              <div>
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-3">
                  Format auswählen
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setFormat('dl')}
                    className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center justify-center text-center gap-2 ${
                      format === 'dl'
                        ? 'border-brand-blue bg-blue-50/50 text-brand-blue font-bold shadow-md shadow-blue-500/5'
                        : 'border-slate-100 bg-slate-50/50 text-slate-500 hover:border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-sm font-semibold">Umschlag DL</span>
                    <span className="text-xxs uppercase tracking-wider text-slate-400 font-medium">10x5 Envelope (220x110 mm)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormat('a4')}
                    className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center justify-center text-center gap-2 ${
                      format === 'a4'
                        ? 'border-brand-blue bg-blue-50/50 text-brand-blue font-bold shadow-md shadow-blue-500/5'
                        : 'border-slate-100 bg-slate-50/50 text-slate-500 hover:border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-sm font-semibold">Briefbogen A4</span>
                    <span className="text-xxs uppercase tracking-wider text-slate-400 font-medium">Standard DIN A4 (210x297 mm)</span>
                  </button>
                </div>
              </div>

              {/* Client Autocomplete Selection */}
              <div ref={dropdownRef} className="relative">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest block mb-2">
                  Bestehenden Kunden auswählen (Empfänger)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400">
                    <Search size={16} />
                  </div>
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value);
                      setIsDropdownOpen(true);
                    }}
                    onFocus={() => setIsDropdownOpen(true)}
                    className="w-full bg-slate-50/50 border border-slate-100 rounded-xl pl-11 pr-20 py-3 text-sm focus:ring-2 focus:ring-brand-blue transition-all text-slate-800 font-medium"
                    placeholder="Kunden suchen oder anklicken..."
                  />
                  <div className="absolute inset-y-0 right-3 flex items-center gap-1.5">
                    {searchTerm && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchTerm('');
                          setIsDropdownOpen(true);
                        }}
                        className="text-slate-400 hover:text-slate-600 text-base font-bold px-1"
                      >
                        ×
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      className="text-slate-400 hover:text-slate-600 px-1 flex items-center justify-center"
                    >
                      <ChevronDown size={16} className={`transform transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                </div>

                {isDropdownOpen && (
                  <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-100 max-h-56 overflow-y-auto shadow-2xl z-50">
                    {(searchTerm ? filteredClients : unifiedClients).length === 0 ? (
                      <p className="p-4 text-xs text-slate-400 text-center">Keine Kunden gefunden</p>
                    ) : (
                      (searchTerm ? filteredClients : unifiedClients).map(c => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setSelectedClientId(c.id);
                            setSearchTerm(''); // Close and clear search text
                            setIsDropdownOpen(false);
                          }}
                          className={`w-full text-left p-3.5 text-xs border-b border-slate-50 hover:bg-blue-50/40 transition-colors flex justify-between items-center ${
                            selectedClientId === c.id ? 'bg-blue-50/30 font-bold text-brand-blue' : 'text-slate-700'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <p className="font-bold truncate text-slate-800">{c.name}</p>
                              <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold shrink-0 uppercase tracking-wider ${
                                c.source === 'SEPA-Empfänger' 
                                  ? 'bg-purple-50 text-purple-700 border border-purple-100' 
                                  : 'bg-blue-50 text-blue-700 border border-blue-100'
                              }`}>
                                {c.source}
                              </span>
                            </div>
                            {c.address && <p className="text-slate-400 text-[10px] mt-0.5 truncate">{c.address}</p>}
                          </div>
                          {selectedClientId === c.id && <Check size={14} className="text-brand-blue shrink-0 ml-2" />}
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              {/* Sender Details */}
              <div className="p-5 bg-slate-50/50 border border-slate-100 rounded-[1.5rem] space-y-4">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Building2 size={14} className="text-brand-blue" /> Absender (Ihre Daten)
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-slate-500">
                    <input
                      type="checkbox"
                      checked={includeLogo}
                      onChange={(e) => setIncludeLogo(e.target.checked)}
                      className="rounded border-slate-300 text-brand-blue focus:ring-brand-blue"
                    />
                    Logo anzeigen
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label className="text-xxs font-bold text-slate-400 uppercase tracking-widest pl-1 mb-1 block">
                      Familiennamen / Eigentümer
                    </label>
                    <input
                      type="text"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-brand-blue"
                      placeholder="Absender Name"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xxs font-bold text-slate-400 uppercase tracking-widest pl-1 mb-1 block">
                        Straße, Hausnr.
                      </label>
                      <input
                        type="text"
                        value={senderStreet}
                        onChange={(e) => setSenderStreet(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-brand-blue"
                        placeholder="Straße, Nr."
                      />
                    </div>
                    <div>
                      <label className="text-xxs font-bold text-slate-400 uppercase tracking-widest pl-1 mb-1 block">
                        PLZ, Ort
                      </label>
                      <input
                        type="text"
                        value={senderCity}
                        onChange={(e) => setSenderCity(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-brand-blue"
                        placeholder="PLZ Ort"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Briefmarke / Porto-Wert */}
              <div className="p-5 bg-slate-50/50 border border-slate-100 rounded-[1.5rem] space-y-4">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Mail size={14} className="text-brand-blue" /> Briefmarke / Porto
                </label>
                <div>
                  <label className="text-xxs font-bold text-slate-400 uppercase tracking-widest pl-1 mb-1 block">
                    Porto-Wert in € (Nummer oder Text)
                  </label>
                  <input
                    type="text"
                    value={stampValue}
                    onChange={(e) => setStampValue(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-brand-blue font-bold text-slate-700"
                    placeholder="Z.B. 0,85 oder PRIO"
                  />
                </div>
              </div>

              {/* Recipient Details */}
              <div className="space-y-4">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5 pl-1">
                  <User size={14} className="text-brand-blue" /> Empfänger (Kunden-Daten)
                </label>

                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label className="text-xxs font-bold text-slate-400 uppercase tracking-widest pl-1 mb-1 block">
                      Name / Firma des Empfängers
                    </label>
                    <input
                      type="text"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-brand-blue"
                      placeholder="Empfängername"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xxs font-bold text-slate-400 uppercase tracking-widest pl-1 mb-1 block">
                      Straße & Hausnummer
                    </label>
                    <input
                      type="text"
                      value={recipientStreet}
                      onChange={(e) => setRecipientStreet(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-brand-blue"
                      placeholder="Musterstraße 45"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xxs font-bold text-slate-400 uppercase tracking-widest pl-1 mb-1 block">
                      PLZ & Ort
                    </label>
                    <input
                      type="text"
                      value={recipientCity}
                      onChange={(e) => setRecipientCity(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200 rounded-lg px-3 py-2 text-xs focus:ring-1 focus:ring-brand-blue"
                      placeholder="12345 Musterstadt"
                    />
                  </div>
                </div>
              </div>

              {/* Downloader Buttons */}
              <div className="flex gap-4 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-700 py-3 rounded-xl font-bold text-sm transition-colors border border-slate-100 flex items-center justify-center gap-2"
                >
                  <RefreshCw size={16} /> Zurücksetzen
                </button>
                <button
                  type="button"
                  onClick={() => handleGeneratePDF(false)}
                  className="flex-1 bg-brand-blue hover:bg-blue-600 text-white py-3 rounded-xl font-bold text-sm transition-colors shadow-lg shadow-blue-500/10 flex items-center justify-center gap-2"
                >
                  <Download size={16} /> PDF laden
                </button>
                <button
                  type="button"
                  onClick={() => handleGeneratePDF(true)}
                  className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-xl font-bold text-sm transition-colors shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-2"
                >
                  <Printer size={16} /> Drucken
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Preview Column */}
        <div className="lg:col-span-6 space-y-4">
          <div className="bg-slate-900 rounded-[2.5rem] p-6 lg:p-10 border border-slate-800 shadow-2xl relative overflow-hidden text-center min-h-[480px] flex flex-col justify-between">
            <div className="space-y-1">
              <span className="bg-slate-800 px-3 py-1 rounded-full text-brand-blue text-xs font-bold tracking-wide uppercase inline-flex items-center gap-1.5 shadow-sm">
                <Sparkles size={12} /> Live Vorschau
              </span>
              <p className="text-slate-400 text-xs font-medium">So sieht Ihr gedruckter Umschlag aus</p>
            </div>

            {/* Layout Box */}
            <div className="flex-1 my-6 flex items-center justify-center">
              {format === 'dl' ? (
                /* DL Envelope layout card */
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="w-full max-w-[440px] aspect-[2.2/1] bg-white rounded-xl shadow-2xl p-4 flex flex-col justify-between border border-slate-200 relative text-left text-slate-800 font-sans"
                >
                  {/* Top stamp dashed */}
                  <div className="absolute top-4 right-4 w-12 h-14 border border-dashed border-slate-300 rounded flex flex-col items-center justify-center text-slate-400 select-none bg-slate-50 p-1 text-center">
                    {stampValue ? (
                      <span className="text-[10px] font-black text-slate-700 tracking-tight break-all leading-tight">{stampValue}</span>
                    ) : (
                      <>
                        <Mail size={14} className="text-slate-300 mb-0.5" />
                        <span className="text-[6px] tracking-wide text-slate-400 leading-none">Brief-</span>
                        <span className="text-[6px] tracking-wide text-slate-400 leading-none">marke</span>
                      </>
                    )}
                  </div>

                  {/* Top Left: Logo + Sender */}
                  <div className="space-y-1.5 max-w-[65%]">
                    {includeLogo && (
                      <div className="w-16 h-6 bg-slate-100 rounded flex items-center justify-center overflow-hidden border border-slate-100">
                        <img 
                          src={COMPANY_INFO.logo} 
                          alt="Logo" 
                          className="h-full object-contain pointer-events-none"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}
                    <div className="text-[7px] md:text-[8px] text-slate-500 leading-tight">
                      <p className="font-semibold text-slate-700">{senderName}</p>
                      <p>{senderStreet}</p>
                      <p>{senderCity}</p>
                    </div>
                  </div>

                  {/* Bottom Right: Recipient */}
                  <div className="absolute bottom-4 right-4 w-[50%] pb-2 pt-2 text-[9px] md:text-[10px] space-y-0.5 text-slate-900 select-none bg-blue-50/20 p-2.5 rounded-lg border border-blue-500/5 text-right">
                    <p className="font-extrabold text-blue-900">{recipientName || 'Empfängername'}</p>
                    <p className="text-slate-700">{recipientStreet || 'Musterstraße 12b'}</p>
                    <p className="text-slate-700 font-medium">{recipientCity || '12345 Musterstadt'}</p>
                  </div>
                </motion.div>
              ) : (
                /* A4 Letter sheet layout card */
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="w-full max-w-[320px] aspect-[1/1.414] bg-white rounded-xl shadow-2xl p-5 flex flex-col justify-between border border-slate-200 relative text-left text-slate-800 font-sans"
                >
                  {/* Top stamp dashed */}
                  <div className="absolute top-5 right-5 w-10 h-12 border border-dashed border-slate-300 rounded flex flex-col items-center justify-center text-slate-400 select-none bg-slate-50 p-1 text-center">
                    {stampValue ? (
                      <span className="text-[9px] font-black text-slate-700 tracking-tight break-all leading-tight">{stampValue}</span>
                    ) : (
                      <>
                        <Mail size={12} className="text-slate-300 mb-0.5" />
                        <span className="text-[5px] tracking-wide text-slate-400 leading-none">Brief-</span>
                        <span className="text-[5px] tracking-wide text-slate-400 leading-none">marke</span>
                      </>
                    )}
                  </div>

                  {/* Top Content: Logo + Sender */}
                  <div className="space-y-3">
                    {includeLogo && (
                      <div className="w-20 h-8 bg-slate-100 rounded flex items-center justify-center overflow-hidden border border-slate-100">
                        <img 
                          src={COMPANY_INFO.logo} 
                          alt="Logo" 
                          className="h-full object-contain pointer-events-none"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}
                    
                    <div className="text-[8px] text-slate-500 leading-relaxed border-b border-slate-100 pb-2">
                      <p className="font-bold text-slate-700">{senderName}</p>
                      <p>{senderStreet}, {senderCity}</p>
                    </div>
                  </div>

                  {/* Middle Area placeholder for standard A4 spacing */}
                  <div className="flex-1 my-4 border border-dashed border-slate-100 rounded flex items-center justify-center bg-slate-50/50">
                    <span className="text-[8px] text-slate-400 italic">Dokumentenbereich</span>
                  </div>

                  {/* Bottom Right: Recipient */}
                  <div className="absolute bottom-5 right-5 w-[60%] text-[9px] space-y-0.5 text-slate-900 bg-blue-50/20 p-3 rounded-lg border border-blue-500/5 text-right">
                    <p className="font-extrabold text-blue-900">{recipientName || 'Empfängername'}</p>
                    <p className="text-slate-700">{recipientStreet || 'Musterstraße 12b'}</p>
                    <p className="text-slate-700 font-medium">{recipientCity || '12345 Musterstadt'}</p>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Hint alert */}
            <div className="p-4 bg-slate-800/40 border border-slate-800 rounded-2xl flex items-start gap-3 text-left">
              <MapPin size={18} className="text-brand-blue shrink-0 mt-0.5" />
              <div className="text-xxs text-slate-400 leading-relaxed">
                <span className="font-bold text-slate-200">Format-Richtlinien:</span> Ideal zum Ausdrucken als Briefumschlag-Etikett oder zum Direktdruck. Die Daten werden perfekt positioniert gelayoutet, sodass sie für die Postsendung direkt herangezogen werden können.
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
