import React, { useState, useEffect, useRef } from 'react';
import { 
  Gift, 
  Plus, 
  Search, 
  Filter, 
  Calendar, 
  Trash2, 
  Edit, 
  Eye, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  Download, 
  Printer, 
  Home, 
  Building, 
  Briefcase, 
  Stethoscope, 
  BadgePercent, 
  Share2, 
  Copy, 
  Check,
  RefreshCw,
  FileText,
  Clock,
  ArrowRight,
  Send,
  Sparkles,
  Mail
} from 'lucide-react';
import { api } from '../lib/api';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface Voucher {
  id?: string;
  voucherCode: string;
  voucherType: '1 Stunde Reinigung kostenlos' | '10% Rabatt im ersten Monat';
  referrerName: string;
  referrerEmail: string;
  referrerPhone: string;
  referredCustomerName: string;
  cleaningType: string;
  voucherStatus: 'aktiv' | 'noch_nicht_aktiviert' | 'benutzt' | 'abgelaufen' | 'storniert';
  validUntil: string;
  notes: string;
  created_at?: string;

  // New precise client-specific fields
  kundenname?: string;
  kundenEmail?: string;
  kundenTelefon?: string;
  firmenname?: string;
  kundentyp?: string;
  adresse?: string;
  customerId?: string | null;
  isGeneralVoucher?: boolean;
}

const CLEANING_TYPES = [
  'Private Haushaltsreinigung',
  'Airbnb-Reinigung',
  'Ferienwohnung-Reinigung',
  'Büroreinigung',
  'Praxisreinigung',
  'Apothekenreinigung',
  'Grundreinigung',
  'Einmalige Reinigung',
  'Hausverwaltung',
  'Mehrfamilienhaus',
  'Wohnanlage',
  'Regelmäßige Treppenhausreinigung'
];

const KUNDEN_TYPEN = [
  'Privatkunde',
  'Airbnb-Gastgeber',
  'Ferienwohnung',
  'Büro',
  'Praxis',
  'Apotheke',
  'Hausverwaltung',
  'Mehrfamilienhaus',
  'Regelmäßige Treppenhausreinigung',
  'Sonstiges'
];

const FORMAT_CONFIGS: Record<string, {
  className: string;
  width: string;
  height: string;
  padding: string;
  gap: string;
  titleSize: string;
  descriptionSize: string;
  logoContainerSize: string;
  logoIconSize: number;
  logoTextSize: string;
  badgePadding: string;
  badgeText: string;
  iconGridSize: string;
  iconLabelSize: string;
  iconSectionVisible: boolean;
  stepsVisible: boolean;
  stepsGridCols: string;
  stepsGap: string;
  codeBoxPadding: string;
  codeTextSize: string;
  codeLabelSize: string;
  kundendatenPadding: string;
  kundendatenGap: string;
  disclaimerSize: string;
  footerPadding: string;
  showExtendedKundendaten: boolean;
  headerPadding: string;
  contentGap: string;
  iconGridCols: string;
  stepsTextSize: string;
  iconsPadding: string;
}> = {
  A4: {
    className: 'gutschein-format-a4',
    width: '595px',
    height: '842px',
    padding: 'p-8',
    gap: 'space-y-4',
    titleSize: 'text-3xl font-extrabold',
    descriptionSize: 'text-xs text-slate-300 max-w-md',
    logoContainerSize: 'w-10 h-10',
    logoIconSize: 20,
    logoTextSize: 'text-base font-bold',
    badgePadding: 'px-3 py-1.5',
    badgeText: 'text-[10px] font-bold uppercase tracking-widest',
    iconGridSize: 'text-blue-500 mb-1 w-5 h-5',
    iconLabelSize: 'text-[9px] scale-95 block truncate w-full',
    iconSectionVisible: true,
    stepsVisible: true,
    stepsGridCols: 'grid-cols-2',
    stepsGap: 'gap-3',
    codeBoxPadding: 'px-6 py-4',
    codeTextSize: 'text-xl tracking-widest font-black',
    codeLabelSize: 'text-[9px] uppercase tracking-widest font-bold text-slate-400',
    kundendatenPadding: 'bg-white/5 border border-white/10 rounded-2xl p-4 w-full text-left mt-1',
    kundendatenGap: 'grid-cols-2 gap-2 text-xs',
    disclaimerSize: 'text-[9px] text-slate-500 text-center max-w-sm',
    footerPadding: 'p-6 bg-slate-950 border-t border-white/5',
    showExtendedKundendaten: true,
    headerPadding: 'p-6',
    contentGap: 'gap-4',
    iconGridCols: 'grid-cols-7',
    stepsTextSize: 'text-xs',
    iconsPadding: 'py-2'
  },
  A5: {
    className: 'gutschein-format-a5',
    width: '420px',
    height: '595px',
    padding: 'p-4',
    gap: 'space-y-1.5',
    titleSize: 'text-lg font-extrabold',
    descriptionSize: 'text-[9px] text-slate-300 max-w-xs leading-normal',
    logoContainerSize: 'w-7 h-7',
    logoIconSize: 14,
    logoTextSize: 'text-xs font-bold',
    badgePadding: 'px-2 py-0.5',
    badgeText: 'text-[7px] font-bold uppercase tracking-widest',
    iconGridSize: 'text-blue-500 mb-0.5 w-3.5 h-3.5',
    iconLabelSize: 'text-[8px] scale-90 block truncate w-full',
    iconSectionVisible: true,
    stepsVisible: true,
    stepsGridCols: 'grid-cols-2',
    stepsGap: 'gap-1.5',
    codeBoxPadding: 'px-4 py-2',
    codeTextSize: 'text-sm tracking-widest font-black',
    codeLabelSize: 'text-[8px] uppercase tracking-widest font-semibold text-slate-400',
    kundendatenPadding: 'bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 w-full text-left mt-0.5',
    kundendatenGap: 'grid-cols-2 gap-x-2 gap-y-0.5 text-[8px]',
    disclaimerSize: 'text-[8px] text-slate-500 text-center max-w-xs leading-none mt-0.5',
    footerPadding: 'p-3 bg-slate-950 border-t border-white/5',
    showExtendedKundendaten: false,
    headerPadding: 'py-2.5 px-4',
    contentGap: 'gap-2',
    iconGridCols: 'grid-cols-4',
    stepsTextSize: 'text-[9px]',
    iconsPadding: 'py-1'
  },
  instagram: {
    className: 'gutschein-format-instagram-post',
    width: '600px',
    height: '600px',
    padding: 'p-6',
    gap: 'space-y-3',
    titleSize: 'text-2xl font-extrabold',
    descriptionSize: 'text-xs text-slate-300 max-w-sm',
    logoContainerSize: 'w-8 h-8',
    logoIconSize: 16,
    logoTextSize: 'text-sm font-bold',
    badgePadding: 'px-2.5 py-1',
    badgeText: 'text-[9px] font-bold uppercase tracking-widest',
    iconGridSize: 'text-blue-500 mb-1 w-4 h-4',
    iconLabelSize: 'text-[8px] scale-95 block truncate w-full',
    iconSectionVisible: true,
    stepsVisible: false,
    stepsGridCols: 'grid-cols-1',
    stepsGap: 'gap-1',
    codeBoxPadding: 'px-6 py-3',
    codeTextSize: 'text-lg tracking-widest font-bold',
    codeLabelSize: 'text-[8px] uppercase tracking-widest font-semibold text-slate-400',
    kundendatenPadding: 'bg-white/5 border border-white/10 rounded-xl p-3 w-full text-left mt-1',
    kundendatenGap: 'grid-cols-2 gap-1.5 text-[9px]',
    disclaimerSize: 'text-[8px] text-slate-500 text-center max-w-xs',
    footerPadding: 'p-4 bg-slate-950 border-t border-white/5',
    showExtendedKundendaten: false,
    headerPadding: 'py-4 px-6',
    contentGap: 'gap-3',
    iconGridCols: 'grid-cols-4',
    stepsTextSize: 'text-[9px]',
    iconsPadding: 'py-1.5'
  },
  story: {
    className: 'gutschein-format-instagram-story',
    width: '360px',
    height: '640px',
    padding: 'p-5',
    gap: 'space-y-5',
    titleSize: 'text-xl font-extrabold',
    descriptionSize: 'text-[11px] text-slate-300 max-w-xs',
    logoContainerSize: 'w-8 h-8',
    logoIconSize: 16,
    logoTextSize: 'text-sm font-bold',
    badgePadding: 'px-2.5 py-1',
    badgeText: 'text-[8px] font-bold uppercase tracking-widest',
    iconGridSize: 'text-blue-500 mb-1 w-4 h-4',
    iconLabelSize: 'text-[8px] scale-90 block truncate w-full',
    iconSectionVisible: true,
    stepsVisible: false,
    stepsGridCols: 'grid-cols-1',
    stepsGap: 'gap-1',
    codeBoxPadding: 'px-4 py-3',
    codeTextSize: 'text-base tracking-widest font-bold',
    codeLabelSize: 'text-[8px] uppercase tracking-widest font-semibold text-slate-400',
    kundendatenPadding: 'bg-white/5 border border-white/10 rounded-xl p-3 w-full text-left mt-1',
    kundendatenGap: 'grid-cols-2 gap-1 text-[9px]',
    disclaimerSize: 'text-[8px] text-slate-500 text-center max-w-xs leading-none',
    footerPadding: 'p-4 bg-slate-950 border-t border-white/5',
    showExtendedKundendaten: false,
    headerPadding: 'py-4 px-5',
    contentGap: 'gap-4',
    iconGridCols: 'grid-cols-4',
    stepsTextSize: 'text-[9px]',
    iconsPadding: 'py-1.5'
  },
  whatsapp: {
    className: 'gutschein-format-whatsapp',
    width: '432px',
    height: '540px',
    padding: 'p-4',
    gap: 'space-y-2.5',
    titleSize: 'text-xl font-extrabold',
    descriptionSize: 'text-[11px] text-slate-300 max-w-sm leading-snug',
    logoContainerSize: 'w-7 h-7',
    logoIconSize: 14,
    logoTextSize: 'text-xs font-bold',
    badgePadding: 'px-2 py-0.5',
    badgeText: 'text-[8px] font-bold uppercase tracking-widest',
    iconGridSize: 'text-blue-500 mb-0.5 w-4 h-4',
    iconLabelSize: 'text-[8px] scale-90 block truncate w-full',
    iconSectionVisible: true,
    stepsVisible: false,
    stepsGridCols: 'grid-cols-1',
    stepsGap: 'gap-1',
    codeBoxPadding: 'px-4 py-2.5',
    codeTextSize: 'text-base tracking-widest font-bold',
    codeLabelSize: 'text-[8px] uppercase tracking-widest font-semibold text-slate-400',
    kundendatenPadding: 'bg-white/5 border border-white/10 rounded-xl p-3 w-full text-left mt-0.5',
    kundendatenGap: 'grid-cols-2 gap-1 text-[9px]',
    disclaimerSize: 'text-[8px] text-slate-500 text-center max-w-xs leading-none',
    footerPadding: 'p-3 bg-slate-950 border-t border-white/5',
    showExtendedKundendaten: false,
    headerPadding: 'py-3 px-5',
    contentGap: 'gap-2.5',
    iconGridCols: 'grid-cols-4',
    stepsTextSize: 'text-[9px]',
    iconsPadding: 'py-1'
  },
  PDF: {
    className: 'gutschein-format-a4',
    width: '595px',
    height: '842px',
    padding: 'p-8',
    gap: 'space-y-4',
    titleSize: 'text-3xl font-extrabold',
    descriptionSize: 'text-xs text-slate-300 max-w-md',
    logoContainerSize: 'w-10 h-10',
    logoIconSize: 20,
    logoTextSize: 'text-base font-bold',
    badgePadding: 'px-3 py-1.5',
    badgeText: 'text-[10px] font-bold uppercase tracking-widest',
    iconGridSize: 'text-blue-500 mb-1 w-5 h-5',
    iconLabelSize: 'text-[9px] scale-95 block truncate w-full',
    iconSectionVisible: true,
    stepsVisible: true,
    stepsGridCols: 'grid-cols-2',
    stepsGap: 'gap-3',
    codeBoxPadding: 'px-5 py-4',
    codeTextSize: 'text-xl tracking-widest font-black',
    codeLabelSize: 'text-[9px] uppercase tracking-widest font-bold text-slate-400',
    kundendatenPadding: 'bg-white/5 border border-white/10 rounded-2xl p-4 w-full text-left mt-1',
    kundendatenGap: 'grid-cols-2 gap-2 text-xs',
    disclaimerSize: 'text-[9px] text-slate-500 text-center max-w-sm',
    footerPadding: 'p-6 bg-slate-950 border-t border-white/5',
    showExtendedKundendaten: true,
    headerPadding: 'p-6',
    contentGap: 'gap-4',
    iconGridCols: 'grid-cols-7',
    stepsTextSize: 'text-xs',
    iconsPadding: 'py-2'
  }
};

const FLYER_TEMPLATES = [
  {
    id: 'premium-classic',
    name: 'Premium Classic',
    category: 'Premium',
    orientation: 'horizontal',
    description: 'Das elegante, bewährte Originaldesign im Criattus-Stil.',
    colorTheme: 'bg-radial from-[#46B8FF]/20 to-transparent',
    bgColor: 'linear-gradient(135deg, #FFFFFF 0%, #EAF4FF 50%, #FFFFFF 100%)',
    tags: ['Premium', 'Original']
  },
  {
    id: 'light-vertical-rabatt',
    name: 'Light Vertical Rabatt',
    category: 'Vertical',
    orientation: 'vertical',
    description: 'Hell, modern und fokussiert auf 10% Neukunden-Rabatt.',
    colorTheme: 'bg-gradient-to-br from-[#EAF4FF] to-[#FFFFFF]',
    bgColor: 'linear-gradient(135deg, #FFFFFF 0%, #E8F1FF 100%)',
    tags: ['Vertical', 'Light', 'Rabatt', 'Clean']
  },
  {
    id: 'minimal-vertical-cta',
    name: 'Minimal Vertical CTA',
    category: 'Vertical',
    orientation: 'vertical',
    description: 'Sehr clean, fokussiert mit prominentem Gutschein-Code.',
    colorTheme: 'bg-white',
    bgColor: '#FFFFFF',
    tags: ['Vertical', 'Minimal', 'CTA', 'Coupon']
  },
  {
    id: 'split-gutschein-privat',
    name: 'Split Gutschein Privat',
    category: 'Horizontal',
    orientation: 'horizontal',
    description: 'Zweispaltiges Premium-Design, ideal für Privatkunden.',
    colorTheme: 'bg-gradient-to-r from-[#213F6A] to-white',
    bgColor: 'linear-gradient(90deg, #1E314D 0%, #FFFFFF 100%)',
    tags: ['Horizontal', 'Split', 'Premium', 'Privatkunde']
  },
  {
    id: 'treuebonus-loyalty',
    name: 'Treuebonus Loyalty',
    category: 'Loyalty',
    orientation: 'vertical',
    description: 'Fidelitäts-Programm: Jede 10. Reinigung kostenlos.',
    colorTheme: 'bg-gradient-to-br from-[#1F1335] to-[#4A357A]',
    bgColor: 'linear-gradient(135deg, #1A0D2E 0%, #3B2A5F 100%)',
    tags: ['Loyalty', 'Vertical', 'Treuebonus']
  },
  {
    id: 'business-horizontal-office',
    name: 'Business Horizontal Office',
    category: 'Business',
    orientation: 'horizontal',
    description: 'Edel und hochprofessionell für Büros und Geschäftskunden.',
    colorTheme: 'bg-gradient-to-br from-[#1A1A1A] to-[#2E2E2E]',
    bgColor: 'linear-gradient(135deg, #101010 0%, #252525 100%)',
    tags: ['Business', 'Horizontal', 'Premium', 'Corporativo']
  },
  {
    id: 'saisonaktion-horizontal',
    name: 'Saisonaktion Horizontal',
    category: 'Seasonal',
    orientation: 'horizontal',
    description: 'Fröhlich und frisch für Frühjahrsputz & Sonderaktionen.',
    colorTheme: 'bg-gradient-to-r from-[#E6F3FF] to-[#E6FFF2]',
    bgColor: 'linear-gradient(135deg, #E6F3FF 0%, #E6FFF2 100%)',
    tags: ['Seasonal', 'Horizontal', 'Spezial']
  },
  {
    id: 'orange-promo-fenster',
    name: 'Orange Promo Fenster',
    category: 'Coupon',
    orientation: 'horizontal',
    description: 'Aufmerksamkeitsstark in Orange, ideal für Fensterreinigung.',
    colorTheme: 'bg-gradient-to-br from-[#FFF5F0] to-[#FFE3D1]',
    bgColor: 'linear-gradient(135deg, #FFFFFF 0%, #FFF3EC 100%)',
    tags: ['Coupon', 'Horizontal', 'Orange', 'Blitzangebot']
  },
  {
    id: 'premium-light-editorial',
    name: 'Premium Light Editorial',
    category: 'Premium',
    orientation: 'vertical',
    description: 'Redaktioneller, feiner Look für Premium-Aktionen.',
    colorTheme: 'bg-[#FDFDFD]',
    bgColor: 'linear-gradient(180deg, #FCFCFC 0%, #F5F5F7 100%)',
    tags: ['Premium', 'Vertical', 'Light', 'Editorial']
  },
  {
    id: 'cosmic-gold-elegant',
    name: 'Cosmic Gold Elegant',
    category: 'Premium',
    orientation: 'horizontal',
    description: 'Exklusiver, dunkler Look mit goldenen Akzenten für Premium-Reinigung.',
    colorTheme: 'bg-gradient-to-br from-[#0c1624] to-[#1e2d42]',
    bgColor: 'linear-gradient(135deg, #090e17 0%, #172233 100%)',
    tags: ['Premium', 'Luxury', 'Dark', 'Gold']
  },
  {
    id: 'eco-green-harmony',
    name: 'Eco Green Harmony',
    category: 'Eco',
    orientation: 'vertical',
    description: 'Nachhaltiges, naturverbundenes Design in Salbeigrün und Creme.',
    colorTheme: 'bg-[#f4efe8]',
    bgColor: 'linear-gradient(135deg, #f7f3ec 0%, #e6dfd1 100%)',
    tags: ['Eco', 'Clean', 'Vertical', 'Modern']
  }
];

export default function AdminVouchers() {
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [clientSearch, setClientSearch] = useState('');
  const [editClientSearch, setEditClientSearch] = useState('');
  const [showCreateClientDropdown, setShowCreateClientDropdown] = useState(false);
  const [showEditClientDropdown, setShowEditClientDropdown] = useState(false);
  const [saveToClients, setSaveToClients] = useState(false);
  const [modalError, setModalError] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modals & Forms State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState<Voucher | null>(null);
  
  // Custom states for copying codes
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Form inputs
  const [formData, setFormData] = useState<Partial<Voucher>>({
    voucherType: '1 Stunde Reinigung kostenlos',
    referrerName: '',
    referrerEmail: '',
    referrerPhone: '',
    referredCustomerName: '',
    cleaningType: 'Private Haushaltsreinigung',
    voucherCode: '',
    voucherStatus: 'noch_nicht_aktiviert',
    validUntil: '',
    notes: '',
    kundenname: '',
    kundenEmail: '',
    kundenTelefon: '',
    firmenname: '',
    kundentyp: 'Privatkunde',
    adresse: '',
    customerId: null
  });

  // Filters State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterService, setFilterService] = useState<string>('all');
  const [filterDate, setFilterDate] = useState<string>('');

  // Flyer Generator State
  const [flyerType, setFlyerType] = useState<'kostenlos' | 'rabatt' | 'empfehlung'>('kostenlos');
  const [flyerFormat, setFlyerFormat] = useState<'A4' | 'A5' | 'instagram' | 'story' | 'whatsapp' | 'PDF'>('A4');
  const [selectedVoucherCode, setSelectedVoucherCode] = useState<string>('');
  const [customFlyerText, setCustomFlyerText] = useState<string>('');
  const [generatedFlyer, setGeneratedFlyer] = useState<boolean>(false);
  const [isSendMenuOpen, setIsSendMenuOpen] = useState<boolean>(false);

  // New Design-Templates states
  const [selectedTemplate, setSelectedTemplate] = useState<string>('premium-classic');
  const [templateFilterCategory, setTemplateFilterCategory] = useState<string>('all');
  const [templateSearchQuery, setTemplateSearchQuery] = useState<string>('');
  const [showOnlyFittingTemplates, setShowOnlyFittingTemplates] = useState<boolean>(false);
  const [templatesViewLayout, setTemplatesViewLayout] = useState<'grid' | 'list'>('grid');
  const [customTemplates, setCustomTemplates] = useState<any[]>([]);

  const flyerRef = useRef<HTMLDivElement>(null);
  const previewFlyerRef = useRef<HTMLDivElement>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const [previewScale, setPreviewScale] = useState(1);

  useEffect(() => {
    fetchVouchers();
    fetchClients();
  }, []);

  useEffect(() => {
    const updateScale = () => {
      const parent = previewContainerRef.current;
      if (!parent) return;
      const parentWidth = parent.clientWidth - 32; // safe padding allowance
      const cfg = FORMAT_CONFIGS[flyerFormat] || FORMAT_CONFIGS.A4;
      const naturalWidth = parseInt(cfg.width) || 595;
      
      if (parentWidth < naturalWidth) {
        setPreviewScale(parentWidth / naturalWidth);
      } else {
        setPreviewScale(1);
      }
    };

    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, [flyerFormat, generatedFlyer]);

  const fetchClients = async () => {
    try {
      const data = await api.getAdminClients();
      setClients(data || []);
    } catch (err) {
      console.error('Failed to load clients:', err);
    }
  };

  const fetchVouchers = async () => {
    try {
      setLoading(true);
      const data = await api.getAdminReferrals();
      // Format vouchers correctly
      const formatted: Voucher[] = (data || []).map((item: any) => ({
        id: item.id,
        voucherCode: item.voucherCode || '',
        voucherType: item.voucherType || (item.voucherBenefit === '10_rabatt' ? '10% Rabatt im ersten Monat' : '1 Stunde Reinigung kostenlos'),
        referrerName: item.referrerName || item.kundenname || '',
        referrerEmail: item.referrerEmail || item.referrerContact || item.kundenEmail || '',
        referrerPhone: item.referrerPhone || item.kundenTelefon || '',
        referredCustomerName: item.referredCustomerName || item.firmenname || '',
        cleaningType: item.cleaningType || item.kundentyp || 'Private Haushaltsreinigung',
        voucherStatus: item.voucherStatus || 'noch_nicht_aktiviert',
        validUntil: item.validUntil || '',
        notes: item.notes || '',
        created_at: item.created_at || new Date().toISOString(),
        kundenname: item.kundenname || item.referrerName || '',
        kundenEmail: item.kundenEmail || item.referrerEmail || item.referrerContact || '',
        kundenTelefon: item.kundenTelefon || item.referrerPhone || '',
        firmenname: item.firmenname || item.referredCustomerName || '',
        kundentyp: item.kundentyp || item.cleaningType || 'Privatkunde',
        adresse: item.adresse || '',
        customerId: item.customerId || null
      }));
      setVouchers(formatted);
      setError('');
    } catch (err) {
      console.error('Failed to load vouchers:', err);
      setError('Fehler beim Laden der Gutscheine. Bitte versuchen Sie es erneut.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  // Helper code generator
  const generateCode = () => {
    const year = new Date().getFullYear();
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `GESCHENK-${year}-${code}`;
  };

  const initCreateForm = () => {
    const freshCode = generateCode();
    // Add default expiration of 3 months
    const date = new Date();
    date.setMonth(date.getMonth() + 3);
    const dateString = date.toISOString().split('T')[0];

    setClientSearch('');
    setModalError('');
    setSaveToClients(false);
    setFormData({
      voucherType: '1 Stunde Reinigung kostenlos',
      referrerName: '',
      referrerEmail: '',
      referrerPhone: '',
      referredCustomerName: '',
      cleaningType: 'Private Haushaltsreinigung',
      voucherCode: freshCode,
      voucherStatus: 'noch_nicht_aktiviert',
      validUntil: dateString,
      notes: '',
      kundenname: '',
      kundenEmail: '',
      kundenTelefon: '',
      firmenname: '',
      kundentyp: 'Privatkunde',
      adresse: '',
      customerId: null,
      isGeneralVoucher: false
    });
    setIsCreateModalOpen(true);
  };

  const regenerateFormCode = () => {
    setFormData(prev => ({
      ...prev,
      voucherCode: generateCode()
    }));
  };

  const handleCreateVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');
    if (!formData.voucherCode) return;

    const isGeneral = !!formData.isGeneralVoucher;
    const kName = isGeneral ? 'Allgemeiner Gutschein' : (formData.kundenname || '').trim();
    const kEmail = isGeneral ? '' : (formData.kundenEmail || '').trim();
    const kPhone = isGeneral ? '' : (formData.kundenTelefon || '').trim();
    
    if (!isGeneral) {
      // Validation 1: Se nenhum cliente for selecionado e kein dado for digitado:
      if (!formData.customerId && !kName && !kEmail && !kPhone) {
        setModalError('Bitte wählen Sie einen bestehenden Kunden aus, geben Sie die Kundendaten manuell ein oder wählen Sie "Allgemeiner Gutschein".');
        return;
      }

      // Validation 2: Se cliente manual for digitado, precisar pelo menos Kundenname e (Kunden-E-Mail ou Kundentelefon)
      if (!formData.customerId) {
        if (!kName || (!kEmail && !kPhone)) {
          setModalError('Bitte wählen Sie einen bestehenden Kunden aus oder geben Sie die Kundendaten manuell ein.');
          return;
        }
      }

      // Validation 3: Se o e-mail estiver inválido
      if (kEmail) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(kEmail)) {
          setModalError('Bitte geben Sie eine gültige E-Mail-Adresse ein.');
          return;
        }
      }
    }

    // Validation 4: Se o código do Gutschein já existir
    const isCodeDuplicate = vouchers.some(v => v.voucherCode.toUpperCase().trim() === formData.voucherCode?.toUpperCase().trim());
    if (isCodeDuplicate) {
      setModalError('Dieser Gutschein-Code existiert bereits.');
      return;
    }

    try {
      setLoading(true);

      let finalCustomerId = formData.customerId || null;

      // "Diesen Kunden também no Kundenbereich salvar" check
      if (!isGeneral && saveToClients && !finalCustomerId && kName) {
        try {
          const clientData = {
            name: kName,
            email: kEmail,
            phone: kPhone,
            address: formData.adresse || '',
            client_type: formData.kundentyp === 'Privatkunde' ? 'private' : 'commercial'
          };
          const createdClient = await api.createAdminClient(clientData);
          if (createdClient && createdClient.success && createdClient.id) {
            finalCustomerId = createdClient.id;
            await fetchClients();
          }
        } catch (clientErr) {
          console.error('Failed to auto-save client:', clientErr);
        }
      }

      // Synchronize bidirectional keys to keep legacy code fully happy and functional
      const dataToSave = {
        ...formData,
        customerId: finalCustomerId,
        isGeneralVoucher: isGeneral,
        referrerName: kName,
        referrerEmail: kEmail,
        referrerPhone: kPhone,
        referredCustomerName: isGeneral ? '' : (formData.firmenname || ''),
        cleaningType: isGeneral ? 'Regelmäßige Reinigung' : (formData.kundentyp || 'Private Haushaltsreinigung'),
        kundenname: kName,
        kundenEmail: kEmail,
        kundenTelefon: kPhone,
        firmenname: isGeneral ? '' : (formData.firmenname || ''),
        kundentyp: isGeneral ? 'Allgemein' : (formData.kundentyp || 'Privatkunde'),
        adresse: isGeneral ? '' : (formData.adresse || '')
      };
      
      await api.createAdminReferral(dataToSave);
      setIsCreateModalOpen(false);
      setModalError('');
      await fetchVouchers();
    } catch (err) {
      console.error('Failed to create voucher:', err);
      setModalError('Der Gutschein konnte nicht erstellt werden.');
    } finally {
      setLoading(false);
    }
  };

  const handleEditVoucher = (voucher: Voucher) => {
    setSelectedVoucher(voucher);
    setModalError('');
    setSaveToClients(false);

    // Find client in systems
    const associatedClient = clients.find(c => c.id === voucher.customerId);
    if (associatedClient) {
      setEditClientSearch(associatedClient.name || '');
    } else if (voucher.customerId) {
      setEditClientSearch(`Kunde (ID: ${voucher.customerId})`);
    } else {
      setEditClientSearch('');
    }

    setFormData({
      voucherType: voucher.voucherType,
      referrerName: voucher.referrerName || voucher.kundenname || '',
      referrerEmail: voucher.referrerEmail || voucher.kundenEmail || '',
      referrerPhone: voucher.referrerPhone || voucher.kundenTelefon || '',
      referredCustomerName: voucher.referredCustomerName || voucher.firmenname || '',
      cleaningType: voucher.cleaningType || voucher.kundentyp || 'Private Haushaltsreinigung',
      voucherCode: voucher.voucherCode,
      voucherStatus: voucher.voucherStatus,
      validUntil: voucher.validUntil,
      notes: voucher.notes || '',
      kundenname: voucher.kundenname || voucher.referrerName || '',
      kundenEmail: voucher.kundenEmail || voucher.referrerEmail || '',
      kundenTelefon: voucher.kundenTelefon || voucher.referrerPhone || '',
      firmenname: voucher.firmenname || voucher.referredCustomerName || '',
      kundentyp: voucher.kundentyp || voucher.cleaningType || 'Privatkunde',
      adresse: voucher.adresse || '',
      customerId: voucher.customerId || null,
      isGeneralVoucher: !!voucher.isGeneralVoucher || voucher.kundenname === 'Allgemeiner Gutschein'
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateVoucher = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');
    if (!selectedVoucher?.id) return;

    const isGeneral = !!formData.isGeneralVoucher;
    const kName = isGeneral ? 'Allgemeiner Gutschein' : (formData.kundenname || '').trim();
    const kEmail = isGeneral ? '' : (formData.kundenEmail || '').trim();
    const kPhone = isGeneral ? '' : (formData.kundenTelefon || '').trim();
    
    if (!isGeneral) {
      // Validation 1: Se nenhum cliente for selecionado e kein dado for digitado:
      if (!formData.customerId && !kName && !kEmail && !kPhone) {
        setModalError('Bitte wählen Sie einen bestehenden Kunden aus, geben Sie die Kundendaten manuell ein oder wählen Sie "Allgemeiner Gutschein".');
        return;
      }

      // Validation 2: Se cliente manual for digitado, precisar pelo menos Kundenname e (Kunden-E-Mail ou Kundentelefon)
      if (!formData.customerId) {
        if (!kName || (!kEmail && !kPhone)) {
          setModalError('Bitte wählen Sie einen bestehenden Kunden aus oder geben Sie die Kundendaten manuell ein.');
          return;
        }
      }

      // Validation 3: Se o e-mail estiver inválido
      if (kEmail) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(kEmail)) {
          setModalError('Bitte geben Sie eine gültige E-Mail-Adresse ein.');
          return;
        }
      }
    }

    try {
      setLoading(true);
      const dataToSave = {
        ...formData,
        isGeneralVoucher: isGeneral,
        referrerName: kName,
        referrerEmail: kEmail,
        referrerPhone: kPhone,
        referredCustomerName: isGeneral ? '' : (formData.firmenname || ''),
        cleaningType: isGeneral ? 'Regelmäßige Reinigung' : (formData.kundentyp || 'Private Haushaltsreinigung'),
        kundenname: kName,
        kundenEmail: kEmail,
        kundenTelefon: kPhone,
        firmenname: isGeneral ? '' : (formData.firmenname || ''),
        kundentyp: isGeneral ? 'Allgemein' : (formData.kundentyp || 'Privatkunde'),
        adresse: isGeneral ? '' : (formData.adresse || ''),
        updated_at: new Date().toISOString()
      };
      await api.updateAdminReferral(selectedVoucher.id, dataToSave);
      setIsEditModalOpen(false);
      setSelectedVoucher(null);
      setModalError('');
      await fetchVouchers();
    } catch (err) {
      console.error('Failed to update voucher:', err);
      setModalError('Der Gutschein konnte nicht aktualisiert werden.');
    } finally {
      setLoading(false);
    }
  };

  const handleViewVoucher = (voucher: Voucher) => {
    setSelectedVoucher(voucher);
    setIsViewModalOpen(true);
  };

  const updateVoucherStatusDirectly = async (id: string, newStatus: 'aktiv' | 'noch_nicht_aktiviert' | 'benutzt' | 'abgelaufen' | 'storniert') => {
    try {
      setLoading(true);
      await api.updateAdminReferral(id, { voucherStatus: newStatus });
      await fetchVouchers();
    } catch (err) {
      console.error('Failed to change voucher status:', err);
      alert('Status konnte nicht aktualisiert werden.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteVoucher = async (id: string) => {
    if (!confirm('Möchten Sie diesen Gutschein wirklich unwiderruflich löschen?')) return;
    try {
      setLoading(true);
      await api.deleteAdminReferral(id);
      await fetchVouchers();
    } catch (err) {
      console.error('Failed to delete voucher:', err);
      alert('Fehler beim Löschen des Gutscheins.');
    } finally {
      setLoading(false);
    }
  };

  const triggerFlyerForVoucher = (code: string, type: '1 Stunde Reinigung kostenlos' | '10% Rabatt im ersten Monat') => {
    setSelectedVoucherCode(code);
    if (type === '10% Rabatt im ersten Monat') {
      setFlyerType('rabatt');
    } else {
      setFlyerType('kostenlos');
    }
    setGeneratedFlyer(true);
    
    // Smooth scroll to the Flyer builder section
    const flyerSection = document.getElementById('flyer-generator-section');
    if (flyerSection) {
      flyerSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Filtration logic
  const filteredVouchers = vouchers.filter(item => {
    // Search
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch = !query || 
      item.voucherCode.toLowerCase().includes(query) ||
      item.referrerName.toLowerCase().includes(query) ||
      item.referrerEmail.toLowerCase().includes(query) ||
      item.referredCustomerName.toLowerCase().includes(query) ||
      item.cleaningType.toLowerCase().includes(query);

    // Status
    const matchesStatus = filterStatus === 'all' || item.voucherStatus === filterStatus;

    // Type
    const matchesType = filterType === 'all' || item.voucherType === filterType;

    // Service
    const matchesService = filterService === 'all' || item.cleaningType === filterService;

    // Date (checked both erstell-datum and valid-until)
    let matchesDate = true;
    if (filterDate) {
      const formattedCreated = item.created_at ? item.created_at.split('T')[0] : '';
      matchesDate = formattedCreated === filterDate || item.validUntil === filterDate;
    }

    return matchesSearch && matchesStatus && matchesType && matchesService && matchesDate;
  });

  const getStatusColor = (status: Voucher['voucherStatus']) => {
    switch (status) {
      case 'aktiv':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'noch_nicht_aktiviert':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'benutzt':
        return 'bg-slate-100 text-slate-800 border-slate-200';
      case 'abgelaufen':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'storniert':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  const getStatusLabelStr = (status: Voucher['voucherStatus']) => {
    switch (status) {
      case 'aktiv':
        return 'Aktiv';
      case 'noch_nicht_aktiviert':
        return 'Noch nicht aktiviert';
      case 'benutzt':
        return 'Benutzt';
      case 'abgelaufen':
        return 'Abgelaufen';
      case 'storniert':
        return 'Storniert';
      default:
        return status;
    }
  };

  const getFlyerAspectRatioClass = () => {
    switch (flyerFormat) {
      case 'A4':
      case 'A5':
      case 'PDF':
        return 'aspect-[1/1.41] max-w-[540px]';
      case 'instagram':
        return 'aspect-square max-w-[480px]';
      case 'story':
        return 'aspect-[9/16] max-w-[360px]';
      case 'whatsapp':
        return 'aspect-[4/5] max-w-[432px]';
      default:
        return 'aspect-[1/1.41] max-w-[540px]';
    }
  };

  // RenderFlyerView - Unified subcomponent for layout rendering without code duplication.
  // This guarantees that any changes to content or layout are applied to screen, PDF, PNG, and print.
  const RenderFlyerView = ({
    innerRef,
    isPrint = false
  }: {
    innerRef?: React.RefObject<HTMLDivElement | null>;
    isPrint?: boolean;
  }) => {
    const finalCfg = FORMAT_CONFIGS[flyerFormat] || FORMAT_CONFIGS.A4;
    const activeV = vouchers.find(v => v.voucherCode === selectedVoucherCode) || (selectedVoucherCode ? null : {
      kundenname: 'Max Mustermann',
      referrerName: 'Max Mustermann',
      kundenEmail: 'max@beispiel.de',
      referrerEmail: 'max@beispiel.de',
      kundenTelefon: '+49 176 1234567',
      referrerPhone: '+49 176 1234567',
      firmenname: 'Musterfirma GmbH',
      referredCustomerName: 'Musterfirma GmbH',
      kundentyp: 'Privatkunde',
      cleaningType: 'Private Haushaltsreinigung',
      adresse: 'Musterstraße 12, 80331 München',
      validUntil: new Date(Date.now() + 90*24*60*60*1000).toISOString().split('T')[0],
      voucherStatus: 'aktiv',
      voucherType: flyerType === 'rabatt' ? '10% Rabatt im ersten Monat' : '1 Stunde Reinigung kostenlos'
    } as Voucher);

    const currentV = activeV || {
      kundenname: 'Valued Client',
      referrerName: 'Valued Client',
      kundenEmail: 'client@beispiel.de',
      referrerEmail: 'client@beispiel.de',
      kundenTelefon: '+49 176 1234567',
      referrerPhone: '+49 176 1234567',
      firmenname: 'Musterfirma GmbH',
      referredCustomerName: 'Musterfirma GmbH',
      kundentyp: 'Privatkunde',
      cleaningType: 'Private Haushaltsreinigung',
      adresse: 'Musterstraße 12, 80331 München',
      validUntil: new Date(Date.now() + 90*24*60*60*1000).toISOString().split('T')[0],
      voucherStatus: 'aktiv',
      voucherCode: selectedVoucherCode || 'CR-7742-XP91',
      voucherType: flyerType === 'rabatt' ? '10% Rabatt im ersten Monat' : '1 Stunde Reinigung kostenlos'
    } as Voucher;

    const benefitTitle = currentV.voucherType || (flyerType === 'rabatt' ? '10% Rabatt im ersten Monat' : '1 Stunde Reinigung kostenlos');
    const clientName = (currentV.isGeneralVoucher || currentV.kundenname === 'Allgemeiner Gutschein')
      ? 'Für Sie'
      : (currentV.kundenname || currentV.referrerName || 'Valued Client');
    const codeStr = selectedVoucherCode || currentV.voucherCode || 'CR-7742-XP91';
    const validDate = currentV.validUntil ? currentV.validUntil.split('-').reverse().join('.') : '';

    const baseId = selectedTemplate ? selectedTemplate.replace(/-copy-\d+$/, '') : 'premium-classic';
    const getTemplateTheme = (id: string) => {
      switch (id) {
        case 'light-vertical-rabatt':
          return {
            outerBg: 'linear-gradient(135deg, #FFFFFF 0%, #F0F7FF 100%)',
            themeText: 'text-[#102A43]',
            headerBg: 'bg-white/40 backdrop-blur-[4px]',
            borderCol: 'border-[#2497F3]/10',
            logoTheme: 'bg-gradient-to-br from-[#46B8FF] to-[#1D6FD8]',
            logoTextCol: 'text-[#102A43]',
            bottomBg: 'bg-[#102A43]',
            disclaimerText: 'text-slate-400'
          };
        case 'minimal-vertical-cta':
          return {
            outerBg: 'linear-gradient(135deg, #FCFCFC 0%, #F5F7FA 100%)',
            themeText: 'text-slate-800',
            headerBg: 'bg-slate-50/50 backdrop-blur-[4px]',
            borderCol: 'border-slate-200/50',
            logoTheme: 'bg-slate-900',
            logoTextCol: 'text-slate-900',
            bottomBg: 'bg-slate-900',
            disclaimerText: 'text-slate-450'
          };
        case 'split-gutschein-privat':
          return {
            outerBg: 'linear-gradient(135deg, #FFFFFF 0%, #F5FAFF 100%)',
            themeText: 'text-slate-800',
            headerBg: 'bg-white/40 backdrop-blur-[4px]',
            borderCol: 'border-[#2497F3]/10',
            logoTheme: 'bg-gradient-to-br from-[#1F3E64] to-[#122238]',
            logoTextCol: 'text-[#1F3E64]',
            bottomBg: 'bg-[#1F3E64]',
            disclaimerText: 'text-slate-400'
          };
        case 'treuebonus-loyalty':
          return {
            outerBg: 'linear-gradient(135deg, #100a21 0%, #170d30 100%)',
            themeText: 'text-purple-200',
            headerBg: 'bg-black/30 backdrop-blur-[4px]',
            borderCol: 'border-purple-905/30',
            logoTheme: 'bg-[#7C3AED]',
            logoTextCol: 'text-white',
            bottomBg: 'bg-[#1E1140]',
            disclaimerText: 'text-slate-450'
          };
        case 'business-horizontal-office':
          return {
            outerBg: 'linear-gradient(135deg, #12151c 0%, #1a202c 100%)',
            themeText: 'text-gray-300',
            headerBg: 'bg-black/40 backdrop-blur-[4px]',
            borderCol: 'border-gray-800',
            logoTheme: 'bg-[#1F2937]',
            logoTextCol: 'text-white',
            bottomBg: 'bg-[#030712]',
            disclaimerText: 'text-gray-500'
          };
        case 'saisonaktion-horizontal':
          return {
            outerBg: 'linear-gradient(135deg, #FFFFFF 0%, #F0FFF4 50%, #E6FFF2 100%)',
            themeText: 'text-[#065F46]',
            headerBg: 'bg-white/40 backdrop-blur-[4px]',
            borderCol: 'border-emerald-100',
            logoTheme: 'bg-gradient-to-br from-[#10B981] to-[#047857]',
            logoTextCol: 'text-[#065F46]',
            bottomBg: 'bg-[#047857]',
            disclaimerText: 'text-emerald-700/60'
          };
        case 'orange-promo-fenster':
          return {
            outerBg: 'linear-gradient(135deg, #FFFFFF 0%, #FFF5EF 50%, #FFFFFF 100%)',
            themeText: 'text-orange-900',
            headerBg: 'bg-white/40 backdrop-blur-[4px]',
            borderCol: 'border-orange-100',
            logoTheme: 'bg-gradient-to-br from-[#FF5E00] to-[#B33F00]',
            logoTextCol: 'text-orange-950',
            bottomBg: 'bg-[#B33F00]',
            disclaimerText: 'text-orange-900/50'
          };
        case 'premium-light-editorial':
          return {
            outerBg: 'linear-gradient(180deg, #FDFDFD 0%, #F4F6F9 100%)',
            themeText: 'text-slate-805',
            headerBg: 'bg-white/50 backdrop-blur-[4px]',
            borderCol: 'border-slate-200',
            logoTheme: 'bg-slate-800',
            logoTextCol: 'text-slate-800',
            bottomBg: 'bg-slate-800',
            disclaimerText: 'text-slate-400'
          };
        case 'cosmic-gold-elegant':
          return {
            outerBg: 'linear-gradient(135deg, #090e17 0%, #172233 100%)',
            themeText: 'text-yellow-100',
            headerBg: 'bg-black/40 backdrop-blur-[4px]',
            borderCol: 'border-amber-500/20',
            logoTheme: 'bg-gradient-to-br from-amber-400 to-amber-600',
            logoTextCol: 'text-amber-400',
            bottomBg: 'bg-[#090e17]',
            disclaimerText: 'text-slate-500'
          };
        case 'eco-green-harmony':
          return {
            outerBg: 'linear-gradient(135deg, #f7f3ec 0%, #e6dfd1 100%)',
            themeText: 'text-emerald-900',
            headerBg: 'bg-white/30 backdrop-blur-[4px]',
            borderCol: 'border-emerald-600/10',
            logoTheme: 'bg-emerald-700',
            logoTextCol: 'text-emerald-800',
            bottomBg: 'bg-emerald-800',
            disclaimerText: 'text-emerald-700/50'
          };
        case 'premium-classic':
        default:
          return {
            outerBg: 'linear-gradient(135deg, #FFFFFF 0%, #EAF4FF 50%, #FFFFFF 100%)',
            themeText: 'text-slate-800',
            headerBg: 'bg-white/40 backdrop-blur-[4px]',
            borderCol: 'border-[#2497F3]/10',
            logoTheme: 'bg-gradient-to-br from-[#46B8FF] to-[#1D6FD8]',
            logoTextCol: 'text-[#102A43]',
            bottomBg: 'bg-[#102A43]',
            disclaimerText: 'text-slate-400'
          };
      }
    };
    const theme = getTemplateTheme(baseId);

    return (
      <div 
        ref={innerRef}
        className={`gutschein-frame relative ${isPrint ? 'shadow-none border-none rounded-none' : 'shadow-2xl rounded-3xl'} overflow-hidden ${theme.themeText} flex flex-col justify-between transition-all duration-300 ${finalCfg.className} mx-auto`}
        style={{
          width: finalCfg.width,
          height: finalCfg.height,
          minWidth: finalCfg.width,
          minHeight: finalCfg.height,
          position: 'relative',
          boxSizing: 'border-box',
          background: theme.outerBg,
          WebkitPrintColorAdjust: 'exact',
          printColorAdjust: 'exact',
        } as React.CSSProperties}
      >
        {/* Abstract Background Design Orbs */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-radial from-[#46B8FF]/10 to-transparent -z-10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-radial from-[#46B8FF]/5 to-transparent -z-10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Branding Bar */}
        <div className={`${finalCfg.headerPadding} flex items-center justify-between z-10 border-b ${theme.borderCol} ${theme.headerBg} w-full`}>
          <div className="flex items-center gap-2">
            <div className={`${finalCfg.logoContainerSize} ${theme.logoTheme} rounded-lg flex items-center justify-center text-white shadow-md flex-shrink-0`}>
              <Gift size={finalCfg.logoIconSize} strokeWidth={2.5} />
            </div>
            <div className="flex flex-col text-left">
              <span className={`font-display font-extrabold tracking-tight leading-none ${finalCfg.logoTextSize} ${theme.logoTextCol}`}>Criattus</span>
              <span className="text-[8px] text-[#1D6FD8] uppercase tracking-widest font-bold mt-0.5">Cleaner</span>
            </div>
          </div>
          <span className="text-[9px] font-bold uppercase tracking-widest text-[#2D558E] font-mono bg-[#EAF4FF] border border-[#2497F3]/15 px-2.5 py-1 rounded-full flex-shrink-0">
            Format: {flyerFormat}
          </span>
        </div>

        {/* Content Wrapper */}
        <div className={`${finalCfg.padding} flex-1 flex flex-col justify-center items-center z-10 relative overflow-hidden ${finalCfg.contentGap} w-full`}>
          
          {/* DYNAMIC RENDERING OF TEMPLATES */}
          {(() => {
            switch (baseId) {
              case 'light-vertical-rabatt':
                return (
                  <div className="w-full flex-1 min-h-[220px] bg-white border border-[#2497F3]/20 rounded-[24px] p-5 flex flex-col justify-between shadow-lg relative text-left select-all">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <span className="bg-[#1D6FD8]/10 text-[#1D6FD8] text-[8px] font-extrabold uppercase px-2 py-0.5 rounded-full tracking-widest leading-none">
                          NEUKUNDEN-AKTIONSVORTEIL
                        </span>
                        <h3 className="font-display font-extrabold text-[#102A43] text-base sm:text-lg mt-1 tracking-tight leading-snug">
                          {benefitTitle}
                        </h3>
                        <p className="text-[9px] uppercase tracking-wider text-slate-400 font-bold mt-0.5 font-mono">
                          Treppenhaus- &amp; regelmäßige Reinigung
                        </p>
                      </div>
                      <span className="bg-emerald-50 text-emerald-700 text-[7px] font-black px-2 py-1 rounded-full uppercase tracking-wider block shrink-0 border border-emerald-200">
                        {validDate ? `Gültig bis ${validDate}` : '12 MONATE GÜLTIG'}
                      </span>
                    </div>

                    <div className="my-2 border-t border-slate-100" />

                    {/* Center visual: 10% rabatt badge */}
                    <div className="flex items-center gap-4 py-1">
                      <div className="w-14 h-14 bg-gradient-to-br from-[#1D6FD8] to-[#46B8FF] text-white rounded-full flex flex-col items-center justify-center shadow-md shrink-0">
                        <span className="text-sm font-black tracking-tighter leading-none">10%</span>
                        <span className="text-[6px] uppercase tracking-wider font-extrabold leading-none mt-0.5">Off</span>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-500 font-bold leading-relaxed">
                          Sichern Sie sich diesen exklusiven Rabatt für den ersten Monat der regelmäßigen Treppenhausreinigung.
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 my-2" />

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[7px] uppercase tracking-widest font-extrabold text-slate-400 block">DYNAMISCHER CODE</span>
                        <span className="text-xs font-mono font-black text-[#1D6FD8] tracking-widest block truncate select-all">{codeStr}</span>
                      </div>
                      <div>
                        <span className="text-[7px] uppercase tracking-widest font-extrabold text-slate-400 block">KUNDENNAME</span>
                        <span className="text-xs font-bold text-slate-800 block truncate">{clientName}</span>
                      </div>
                    </div>
                  </div>
                );

              case 'minimal-vertical-cta':
                return (
                  <div className="w-full flex-1 min-h-[220px] bg-white border-2 border-slate-900 rounded-[24px] p-6 flex flex-col justify-between shadow-lg relative text-center">
                    <div className="space-y-1">
                      <span className="text-[#102A43] text-[8px] font-black uppercase tracking-widest block font-mono">
                        ★ SONDERVORRECHT ★
                      </span>
                      <h3 className="font-display font-black text-slate-900 text-lg tracking-tighter uppercase leading-none">
                        {benefitTitle}
                      </h3>
                      <p className="text-[9px] text-slate-400 font-bold">Sofort einlösbar für Neukunden und Privatkunden</p>
                    </div>

                    <div className="bg-slate-50 border border-slate-200/85 rounded-xl py-3 px-4 my-2">
                      <span className="text-[7px] uppercase tracking-widest font-black text-slate-400 block mb-1">Ihr persönlicher Aktionscode</span>
                      <span className="text-sm font-mono font-black text-slate-900 tracking-[0.2em] block select-all">
                        {codeStr}
                      </span>
                    </div>

                    <div className="space-y-1">
                      {/* Visual Button CTA */}
                      <div className="bg-slate-900 text-white font-extrabold text-[9px] py-1.5 px-6 rounded-full inline-block uppercase tracking-widest leading-none mx-auto opacity-95">
                        Jetzt einlösen
                      </div>
                      <p className="text-[7px] text-slate-400 font-bold">Valid bis {validDate || '12 Monate'}</p>
                    </div>
                  </div>
                );

              case 'split-gutschein-privat':
                return (
                  <div className="w-full rounded-[24px] overflow-hidden border border-slate-200 shadow-xl bg-white flex flex-row shrink-0" style={{ height: '240px' }}>
                    <div className="w-[35%] bg-gradient-to-br from-[#1F3E64] to-[#122238] p-5 flex flex-col justify-between text-white relative overflow-hidden shrink-0 text-left">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-xl pointer-events-none" />
                      <div>
                        <span className="text-[8px] font-black uppercase tracking-[0.2em] text-blue-300">GUTSCHEINCARD</span>
                        <h4 className="font-display font-black text-white text-base tracking-tight uppercase leading-tight mt-1">
                          CRIATTUS
                        </h4>
                        <h5 className="font-display font-bold text-blue-300 text-[10px] tracking-widest uppercase leading-none mt-1">
                          PRIVAT
                        </h5>
                      </div>
                      <div className="text-[14px] sm:text-[18px] font-display font-black text-[#46B8FF] uppercase leading-none mt-auto">
                        FREE GIFT
                      </div>
                    </div>
                    
                    <div className="flex-1 bg-white p-5 flex flex-col justify-between text-[#1D3244] shrink-0 text-left relative">
                      <div>
                        <div className="flex justify-between items-start">
                          <h4 className="font-display font-extrabold text-xs sm:text-sm text-[#102A43] leading-tight max-w-[70%]">
                            {benefitTitle}
                          </h4>
                          <span className="bg-blue-50 text-blue-600 text-[7px] font-black px-2 py-0.5 rounded-full uppercase shrink-0">
                            {validDate ? `Bis ${validDate}` : '12 MONATE'}
                          </span>
                        </div>
                        <p className="text-[8px] text-slate-400 font-bold uppercase mt-1 leading-none font-mono">Kundengutschein für Haushaltshilfe</p>
                      </div>

                      <div className="border-t border-slate-100 my-1" />

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-[7px] font-bold text-slate-400 uppercase tracking-wider block">Gutschein-Code</span>
                          <span className="font-mono font-bold text-[#1F3E64] text-[10px] sm:text-[11px] truncate block mt-0.5 select-all">{codeStr}</span>
                        </div>
                        <div>
                          <span className="text-[7px] font-bold text-slate-400 uppercase tracking-wider block">Empfänger</span>
                          <span className="font-extrabold text-[#1D3244] text-[10px] sm:text-[11px] truncate block mt-0.5">{clientName}</span>
                        </div>
                      </div>

                      <div className="border-t border-slate-100 my-1" />

                      <div className="flex items-center justify-between text-[8px] sm:text-[9px] text-[#1F3E64] font-semibold leading-none mt-1">
                        <span className="text-slate-550 font-medium">Fragen? Telefonisch anfragen:</span>
                        <span className="font-black text-slate-800">criattuscleaner.com</span>
                      </div>
                    </div>
                  </div>
                );

              case 'treuebonus-loyalty':
                return (
                  <div className="w-full flex-1 min-h-[230px] bg-[#1E1140] rounded-[24px] p-5 flex flex-col justify-between shadow-2xl relative border border-[#522998]/30 text-white text-left select-all">
                    <div className="flex justify-between items-start gap-1">
                      <div>
                        <span className="bg-amber-400 text-slate-950 text-[7.5px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider leading-none">
                          TREUEBONUS-AKTION
                        </span>
                        <h3 className="font-display font-black text-white text-sm sm:text-base mt-2 tracking-tight leading-none uppercase">
                          Jede 10. Reinigung Kostenlos
                        </h3>
                        <p className="text-[8px] text-indigo-300 font-black uppercase mt-1 leading-none font-mono">Exklusiv für eingetragene Stammkunden</p>
                      </div>
                      <div className="text-right">
                        <span className="text-amber-400 font-mono font-black text-xs leading-none">LOYALTY</span>
                      </div>
                    </div>

                    {/* Loyalty Stamp Grid of circles */}
                    <div className="my-2 p-2 bg-black/30 rounded-xl">
                      <p className="text-[7.5px] text-[#A78BFA] font-black uppercase tracking-wider mb-2 leading-none">Ihr Treuestatus-Konto:</p>
                      <div className="grid grid-cols-5 gap-1.5 justify-center items-center">
                        {Array.from({ length: 1 }).map((_, i) => null)}
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                          const isFree = num === 10;
                          const isStamped = num <= 7; // Stamp 7 circles as active progress!
                          return (
                            <div 
                              key={num} 
                              className={`h-7 rounded-lg flex flex-col items-center justify-center border text-[9px] font-bold ${
                                isFree 
                                  ? 'border-amber-400 bg-gradient-to-br from-amber-400 to-yellow-600 text-slate-950' 
                                  : isStamped 
                                    ? 'border-[#7C3AED] bg-[#7C3AED]/40 text-[#C4B5FD]' 
                                    : 'border-slate-800 bg-[#1A1629] text-slate-600'
                              }`}
                            >
                              {isFree ? '10.★' : isStamped ? '✓' : num}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 mt-1">
                      <div>
                        <span className="text-[7px] text-indigo-200 uppercase tracking-widest font-black block leading-none">STATUSCODE</span>
                        <span className="text-xs font-mono font-black text-[#A78BFA] block truncate tracking-wide mt-1 select-all">{codeStr}</span>
                      </div>
                      <div>
                        <span className="text-[7px] text-indigo-200 uppercase tracking-widest font-black block leading-none">STAMMKUNDE</span>
                        <span className="text-xs font-bold text-white block truncate mt-1">{clientName}</span>
                      </div>
                    </div>
                  </div>
                );

              case 'business-horizontal-office':
                return (
                  <div className="w-full rounded-[24px] overflow-hidden border border-slate-200/80 shadow-2xl bg-white flex flex-row shrink-0" style={{ height: '240px' }}>
                    <div className="w-[38%] bg-gradient-to-br from-[#1F2937] via-[#111827] to-[#030712] p-5 flex flex-col justify-between text-white relative overflow-hidden shrink-0 text-left">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-[#2563EB]/10 rounded-full blur-xl pointer-events-none" />
                      <div>
                        <span className="text-[8px] font-extrabold uppercase tracking-[0.15em] text-[#3B82F6]">B2B CORP SOLUTION</span>
                        <h4 className="font-display font-black text-white text-base tracking-tight uppercase leading-snug mt-1">
                          BÜRO &amp; BUSINESS
                        </h4>
                        <h4 className="font-display font-extrabold text-[#3B82F6] text-xxs uppercase tracking-widest leading-none mt-1">
                          EXCLUSIVE OFFER
                        </h4>
                      </div>
                      <div className="text-[10px] font-mono font-bold text-gray-500 leading-none mb-1">
                        Professional partner
                      </div>
                    </div>
                    
                    <div className="flex-1 bg-white p-5 flex flex-col justify-between text-[#1F2937] shrink-0 text-left relative">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-display font-extrabold text-xs sm:text-sm text-[#111827] leading-tight">
                            {benefitTitle}
                          </h4>
                          <span className="text-[8px] uppercase tracking-wider text-[#2563EB] font-bold mt-1 block font-mono">
                            Vorteil bei Vertragsabschluss
                          </span>
                        </div>
                        <span className="bg-[#EFF6FF] text-[#2563EB] text-[7px] font-black px-2 py-0.5 rounded-full border border-[#DBEAFE] uppercase shrink-0">
                          {validDate ? `Bis ${validDate}` : 'B2B ONLY'}
                        </span>
                      </div>

                      <div className="border-t border-slate-100 my-1" />

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-[7px] font-bold text-slate-400 uppercase tracking-widest block leading-none">BUSINESS ID</span>
                          <span className="font-mono font-black text-[#1F2937] text-[11px] tracking-wide block truncate mt-1 select-all">{codeStr}</span>
                        </div>
                        <div>
                          <span className="text-[7px] font-bold text-slate-400 uppercase tracking-widest block leading-none">KEY ACCOUNT</span>
                          <span className="font-bold text-[#111827] text-[11px] block truncate mt-1">{currentV.firmenname || currentV.referredCustomerName || clientName}</span>
                        </div>
                      </div>

                      <div className="border-t border-slate-100 my-1" />

                      <div className="flex items-center justify-between text-[8px] text-[#2563EB] font-extrabold leading-none mt-1">
                        <span>Kostenlose Serviceanalyse</span>
                        <span className="font-mono text-gray-700">criattuscleaner.com</span>
                      </div>
                    </div>
                  </div>
                );

              case 'saisonaktion-horizontal':
                return (
                  <div className="w-full rounded-[24px] overflow-hidden border border-emerald-100 shadow-xl bg-white flex flex-row shrink-0" style={{ height: '240px' }}>
                    <div className="w-[38%] bg-gradient-to-br from-[#10B981] via-[#059669] to-[#047857] p-5 flex flex-col justify-between text-white relative overflow-hidden shrink-0 text-left">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none" />
                      <div>
                        <span className="text-[8px] font-black uppercase tracking-[0.2em] text-[#A7F3D0]">SAISON-AKTION</span>
                        <h4 className="font-display font-black text-white text-sm sm:text-base tracking-tight uppercase leading-snug mt-1">
                          FRÜHJAHRS PUTZ
                        </h4>
                        <h5 className="font-display font-bold text-[#A7F3D0] text-[9px] uppercase tracking-widest leading-none mt-1">
                          Sondertarif
                        </h5>
                      </div>
                      <div className="text-[11px] font-display font-black text-amber-200 uppercase mt-auto leading-none">
                        SAINDERAKTION 2026
                      </div>
                    </div>
                    
                    <div className="flex-1 bg-white p-5 flex flex-col justify-between text-[#065F46] shrink-0 text-left relative">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-display font-extrabold text-xs sm:text-sm text-[#065F46] leading-tightData">
                            {benefitTitle}
                          </h4>
                          <span className="text-[8.5px] uppercase tracking-wider text-emerald-500 font-bold mt-1 block font-mono">
                            Saisonaler Neukundenvorteil
                          </span>
                        </div>
                        <span className="bg-emerald-50 text-emerald-700 text-[7px] font-black px-2 py-0.5 rounded-full shrink-0 border border-emerald-200 uppercase">
                          {validDate ? `Bis ${validDate}` : 'SAISONAL'}
                        </span>
                      </div>

                      <div className="border-t border-slate-100 my-1" />

                      <div className="grid grid-cols-2 gap-2 text-xs font-bold text-emerald-950">
                        <div>
                          <span className="text-[7px] font-bold text-slate-400 uppercase tracking-widest block leading-none">VORTEILSCODE</span>
                          <span className="font-mono font-black text-[#047857] text-[10px] sm:text-[11px] truncate block mt-1 select-all">{codeStr}</span>
                        </div>
                        <div>
                          <span className="text-[7px] font-bold text-slate-400 uppercase tracking-widest block leading-none">KUNDE</span>
                          <span className="font-bold text-emerald-950 text-[10px] sm:text-[11px] truncate block mt-1">{clientName}</span>
                        </div>
                      </div>

                      <div className="border-t border-slate-100 my-1" />

                      <div className="flex items-center justify-between text-[8px] font-black text-emerald-700 leading-none mt-1">
                        <span>Aktionszeitraum nutzen!</span>
                        <span className="text-[#047857] font-mono">criattuscleaner.com</span>
                      </div>
                    </div>
                  </div>
                );

              case 'orange-promo-fenster':
                return (
                  <div className="w-full rounded-[24px] overflow-hidden border border-orange-200 shadow-xl bg-white flex flex-row shrink-0" style={{ height: '240px' }}>
                    <div className="w-[38%] bg-[#FF5E00] p-5 flex flex-col justify-between text-white relative overflow-hidden shrink-0 text-left">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none" />
                      <div>
                        <span className="text-[8px] font-black uppercase tracking-[0.2em] text-[#FFE4D1]">BLITZANGEBOT</span>
                        <h3 className="font-display font-black text-white text-sm sm:text-base tracking-tight uppercase leading-tight mt-1">
                          FENSTER REINIGUNG
                        </h3>
                        <h4 className="font-display font-bold text-[#FFE4D1] text-[9px] uppercase tracking-widest leading-none mt-1">
                          Inkl. Glaspflege
                        </h4>
                      </div>
                      <div className="text-[11px] font-display font-black text-amber-200 uppercase mt-auto leading-none">
                        CR-CLEAN WINDOW
                      </div>
                    </div>
                    
                    <div className="flex-1 bg-white p-5 flex flex-col justify-between text-[#B33F00] shrink-0 text-left relative">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-display font-extrabold text-xs sm:text-sm text-[#7F2D00] leading-tight">
                            {benefitTitle}
                          </h4>
                          <span className="text-[8px] uppercase tracking-wider text-orange-500 font-bold mt-1 block font-mono">
                            Premium Fensterreinigung
                          </span>
                        </div>
                        <span className="bg-orange-50 text-orange-755 text-[7px] font-black px-2 py-0.5 rounded-full shrink-0 border border-orange-200 uppercase">
                          {validDate ? `Bis ${validDate}` : 'SOFORT'}
                        </span>
                      </div>

                      <div className="border-t border-slate-100 my-1" />

                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-[7px] font-bold text-orange-400 uppercase tracking-widest block leading-none">SCHIFFRE</span>
                          <span className="font-mono font-black text-orange-800 text-[10px] sm:text-[11px] truncate block mt-1 select-all">{codeStr}</span>
                        </div>
                        <div>
                          <span className="text-[7px] font-bold text-orange-400 uppercase tracking-widest block leading-none">EMPFÄNGER</span>
                          <span className="font-bold text-slate-800 text-[10px] sm:text-[11px] truncate block mt-1">{clientName}</span>
                        </div>
                      </div>

                      <div className="border-t border-slate-100 my-1" />

                      <div className="flex items-center justify-between text-[8px] font-black text-orange-600 leading-none mt-1">
                        <span>Glasklare Sicht in München</span>
                        <span className="text-orange-900 font-mono">criattuscleaner.com</span>
                      </div>
                    </div>
                  </div>
                );

              case 'premium-light-editorial':
                return (
                  <div className="w-full flex-1 min-h-[220px] bg-[#FCFCFD] border-2 border-[#1E293B]/70 rounded-[24px] p-5 flex flex-col justify-between shadow-md relative text-left">
                    <div className="absolute inset-2 border border-[#1E293B]/10 rounded-[18px] pointer-events-none" />
                    <div className="flex justify-between items-start gap-1 z-10">
                      <div>
                        <span className="text-slate-400 text-[7px] font-black uppercase tracking-[0.3em] block leading-none font-mono">
                          E D I T O R I A L
                        </span>
                        <h3 className="font-display font-black text-slate-900 text-sm sm:text-base mt-2 tracking-tight leading-none uppercase">
                          {benefitTitle}
                        </h3>
                        <p className="text-[8px] text-slate-500 font-bold uppercase mt-1 leading-none font-mono">Präzision &amp; Perfektion</p>
                      </div>
                      <div>
                        <span className="bg-slate-150 text-slate-800 text-[7px] font-black px-2 py-0.5 rounded border border-slate-300">
                          {validDate ? `EXP: ${validDate}` : 'VALID'}
                        </span>
                      </div>
                    </div>

                    <div className="z-10 py-1">
                      <div className="bg-slate-50 border border-slate-200/80 p-2 rounded-xl flex items-center justify-between gap-3 text-xs">
                        <div>
                          <span className="text-[7px] text-slate-400 uppercase tracking-widest block leading-none">EMPFÄNGER</span>
                          <span className="text-[10px] sm:text-[11px] font-black text-slate-800 mt-1 block truncate max-w-[120px]">{clientName}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[7px] text-slate-400 uppercase tracking-widest block leading-none">CODE SCHIFFRE</span>
                          <span className="text-[10px] sm:text-[11px] font-mono font-black text-slate-900 mt-1 block tracking-wider select-all">{codeStr}</span>
                        </div>
                      </div>
                    </div>

                    <div className="z-10 text-[8px] sm:text-[9.5px] text-slate-450 font-bold leading-none text-center border-t border-slate-100 pt-1.5 shrink-0">
                      Criattus Cleaner • Premium Reinigungsservice • criattuscleaner.com
                    </div>
                  </div>
                );

              case 'cosmic-gold-elegant':
                return (
                  <div className="w-full rounded-[24px] overflow-hidden border border-amber-500/20 shadow-2xl bg-[#090e17] flex flex-row shrink-0" style={{ height: '240px' }}>
                    <div className="w-[38%] bg-gradient-to-br from-[#0c1624] via-[#101e30] to-[#090e17] p-5 flex flex-col justify-between text-white relative overflow-hidden shrink-0 text-left border-r border-amber-500/10">
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent pointer-events-none" />
                      <div>
                        <span className="text-[7px] font-black uppercase tracking-[0.25em] text-amber-400 font-mono">L U X U R Y</span>
                        <h4 className="font-display font-extrabold text-amber-100 text-sm sm:text-base tracking-tight uppercase leading-tight mt-1">
                          CRIATTUS
                        </h4>
                        <h5 className="font-display font-medium text-amber-500 text-[9px] tracking-widest uppercase leading-none mt-1">
                          G O L D
                        </h5>
                      </div>
                      <div className="text-[14px] sm:text-[18px] font-display font-black text-amber-400 uppercase leading-none mt-auto">
                        ★ EXKLUSIV
                      </div>
                    </div>
                    <div className="flex-1 bg-[#101622] p-5 flex flex-col justify-between text-yellow-100 shrink-0 text-left relative">
                      <div className="flex justify-between items-start gap-1">
                        <div>
                          <h4 className="font-display font-extrabold text-xs sm:text-sm text-yellow-400 leading-tight">
                            {benefitTitle}
                          </h4>
                          <span className="text-[8px] uppercase tracking-wider text-slate-400 font-bold mt-1 block font-mono">
                            Premium-Wohnungsreinigung
                          </span>
                        </div>
                        <span className="bg-amber-950/40 text-amber-400 text-[7px] font-black px-2.5 py-1 rounded-full border border-amber-500/30 uppercase shrink-0">
                          {validDate ? `Bis ${validDate}` : 'UNBEGRENZT'}
                        </span>
                      </div>
                      <div className="border-t border-slate-800 my-1" />
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-[7px] font-bold text-slate-400 uppercase tracking-widest block leading-none">VOUCHER ID</span>
                          <span className="font-mono font-black text-amber-400 text-[10px] sm:text-[11px] truncate block mt-1 select-all">{codeStr}</span>
                        </div>
                        <div>
                          <span className="text-[7px] font-bold text-slate-400 uppercase tracking-widest block leading-none">PREMIUM GAST</span>
                          <span className="font-bold text-white text-[10px] sm:text-[11px] truncate block mt-1">{clientName}</span>
                        </div>
                      </div>
                      <div className="border-t border-slate-800 my-1" />
                      <div className="flex items-center justify-between text-[8px] sm:text-[9px] text-[#A7F3D0] font-semibold leading-none mt-1">
                        <span className="text-slate-450 font-medium">Exzellenter Service garantiert</span>
                        <span className="font-black text-amber-400 font-mono">criattuscleaner.com</span>
                      </div>
                    </div>
                  </div>
                );

              case 'eco-green-harmony':
                return (
                  <div className="w-full flex-1 min-h-[220px] bg-[#fdfaf6] border border-emerald-800/10 rounded-[24px] p-5 flex flex-col justify-between shadow-lg relative text-left">
                    <div className="absolute inset-2 border border-emerald-800/5 rounded-[18px] pointer-events-none" />
                    <div className="flex justify-between items-start gap-1 z-10">
                      <div>
                        <span className="text-emerald-700/80 text-[7px] font-black uppercase tracking-[0.25em] block leading-none font-mono">
                          🌱 E C O - C L E A N I N G
                        </span>
                        <h3 className="font-display font-black text-[#1e392a] text-sm sm:text-base mt-2 tracking-tight leading-none uppercase">
                          {benefitTitle}
                        </h3>
                        <p className="text-[8px] text-emerald-600 font-bold uppercase mt-1 leading-none font-mono">Natürlich &amp; Nachhaltig</p>
                      </div>
                      <div>
                        <span className="bg-emerald-50 text-emerald-800 text-[7px] font-black px-2 py-0.5 rounded border border-emerald-600/20">
                          {validDate ? `VALID: ${validDate}` : 'NATÜRLICH'}
                        </span>
                      </div>
                    </div>

                    <div className="z-10 py-1">
                      <div className="bg-[#f5f1e8] border border-emerald-800/5 p-2 rounded-xl flex items-center justify-between gap-3 text-xs">
                        <div>
                          <span className="text-[7px] text-emerald-700/60 uppercase tracking-widest block leading-none">EMPFÄNGER</span>
                          <span className="text-[10px] sm:text-[11px] font-black text-emerald-950 mt-1 block truncate max-w-[120px]">{clientName}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[7px] text-emerald-700/60 uppercase tracking-widest block leading-none">AKTIONSCODE</span>
                          <span className="text-[10px] sm:text-[11px] font-mono font-black text-emerald-855 mt-1 block tracking-wider select-all">{codeStr}</span>
                        </div>
                      </div>
                    </div>

                    <div className="z-10 text-[8px] sm:text-[9px] text-emerald-800/40 font-bold leading-none text-center border-t border-emerald-800/5 pt-1.5 shrink-0">
                      Criattus Cleaner • Umweltfreundliche Pflege • criattuscleaner.com
                    </div>
                  </div>
                );

              case 'premium-classic':
              default:
                return (
                  <div className="w-full rounded-[24px] overflow-hidden border border-slate-200/65 shadow-2xl bg-white flex flex-row shrink-0" style={{ height: '240px' }}>
                    
                    {/* Left Column: Solid Blue Branding Pane */}
                    <div className="w-[38%] bg-gradient-to-br from-[#2E558E] via-[#213F6A] to-[#12243D] p-5 flex flex-col justify-between text-white relative overflow-hidden shrink-0">
                      {/* Radial flare for depth */}
                      <div className="absolute inset-0 bg-radial from-white/10 via-transparent to-transparent pointer-events-none" />
                      
                      {/* Top brand stamp */}
                      <div className="flex items-center gap-1.5 opacity-90 z-10 text-left">
                        <Sparkles size={ finalCfg.logoIconSize || 14 } className="text-[#46B8FF] shrink-0" />
                        <span className="text-[8.5px] font-extrabold uppercase tracking-[0.18em] text-cyan-200">GIFT VOUCHER</span>
                      </div>

                      {/* Huge centered typography stamp */}
                      <div className="my-auto text-left z-10">
                        <h3 className="font-display font-extrabold text-xl sm:text-2xl tracking-tight text-white uppercase leading-none">
                          PREMIUM
                        </h3>
                        <h3 className="font-display font-extrabold text-xl sm:text-2xl tracking-tight text-[#46B8FF] uppercase leading-none mt-1">
                          CLEANER
                        </h3>
                      </div>
                    </div>

                    {/* Right Column: Premium White Details Pane */}
                    <div className="flex-1 bg-white p-5 flex flex-col justify-between text-[#102A43] shrink-0 text-left relative">
                      
                      {/* Promo title description headers */}
                      <div className="flex justify-between items-start gap-1">
                        <div className="text-left">
                          <h4 className="font-display font-extrabold text-sm sm:text-[15px] text-[#102A43] leading-snug tracking-tight">
                            {benefitTitle}
                          </h4>
                          <p className="text-[9px] uppercase tracking-wider text-slate-400 font-bold mt-0.5 leading-none">
                            {flyerType === 'rabatt' ? 'Treppenhaus- & Reinigungsreinigung' : 'Residential or Office Environment'}
                          </p>
                        </div>
                        
                        {/* valid days badge capsule */}
                        <span className="bg-[#EAF4FF] text-[#2D558E] text-[7.5px] font-black px-2 py-1 rounded-full uppercase tracking-wider block text-center leading-none shrink-0 border border-[#2497F3]/10">
                          {validDate ? `Bis ${validDate}` : '12 MONATE GÜLTIG'}
                        </span>
                      </div>

                      <div className="border-t border-slate-100 my-1" />

                      {/* Technical Voucher Meta info blocks */}
                      <div className="grid grid-cols-2 gap-2 text-left">
                        <div>
                          <span className="text-[7.5px] uppercase tracking-widest font-extrabold text-slate-400 block leading-none">VOUCHER ID</span>
                          <span className="text-[11px] sm:text-xs font-mono font-black text-[#2D558E] block mt-1 tracking-wide truncate select-all">
                            {codeStr}
                          </span>
                        </div>
                        <div>
                          <span className="text-[7.5px] uppercase tracking-widest font-extrabold text-slate-400 block leading-none">ISSUED TO</span>
                          <span className="text-[11px] sm:text-xs font-bold text-[#102A43] block mt-1 truncate">
                            {clientName}
                          </span>
                        </div>
                      </div>

                      <div className="border-t border-slate-100 my-1" />

                      {/* Dynamic Action feature text */}
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-600 font-semibold leading-none py-0.5 mt-0.5">
                        <CheckCircle2 size={13} className="text-[#3b5e94] flex-shrink-0" />
                        <span className="truncate" title={customFlyerText || "Full interior disinfection included."}>
                          {customFlyerText || (flyerType === 'rabatt' ? "Inklusive 10% Neukunden-Vertragsrabatt." : "Full interior disinfection included.")}
                        </span>
                      </div>

                      {/* Bottom Branding & Security Authenticator pattern */}
                      <div className="flex justify-between items-end mt-1">
                        <div className="text-left">
                          <span className="text-[7px] uppercase tracking-widest text-[#5271A1] font-bold block leading-none">Visit</span>
                          <span className="text-[11px] sm:text-xs font-extrabold text-[#2D558E] block mt-0.5 leading-none">
                            www.criattuscleaner.com
                          </span>
                        </div>

                        {/* Cyber Matrix authentication pixels */}
                        <div className="w-10 h-10 bg-slate-50 border border-slate-200/60 rounded p-1.5 flex flex-col justify-between shrink-0">
                          <div className="grid grid-cols-5 gap-0.5 w-full h-full">
                            {Array.from({ length: 25 }).map((_, idx) => {
                              const active = [0, 2, 4, 6, 8, 11, 12, 14, 15, 17, 18, 20, 22].includes(idx);
                              return (
                                <div 
                                  key={idx} 
                                  className={`rounded-[1px] ${
                                    active 
                                      ? (idx % 3 === 0 ? 'bg-[#2E558E]' : 'bg-[#7B92F2]') 
                                      : 'bg-transparent'
                                  }`} 
                                />
                              );
                            })}
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>
                );
            }
          })()}

          {/* Steps Grid (How it works section) */}
          {finalCfg.stepsVisible && (
            <div className="text-left w-full mx-auto space-y-2 mt-4 shrink-0 bg-white/40 border border-[#2497F3]/10 p-3 rounded-2xl">
              <h4 className="text-[#2D558E] font-bold text-[9px] uppercase tracking-widest border-b border-[#2497F3]/10 pb-1">So funktioniert es:</h4>
              <div className={`grid ${finalCfg.stepsGridCols} ${finalCfg.stepsGap} text-[#102A43] ${finalCfg.stepsTextSize}`}>
                {flyerType === 'kostenlos' ? (
                  <>
                    <p className="flex items-start gap-1.5 font-semibold text-slate-700">
                      <span className="w-4 h-4 rounded-full bg-[#1D6FD8] text-white flex items-center justify-center font-extrabold text-[9px] shrink-0 mt-0.5">1</span>
                      <span className="leading-snug">Sie empfehlen uns weiter.</span>
                    </p>
                    <p className="flex items-start gap-1.5 font-semibold text-slate-700">
                      <span className="w-4 h-4 rounded-full bg-[#1D6FD8] text-white flex items-center justify-center font-extrabold text-[9px] shrink-0 mt-0.5">2</span>
                      <span className="leading-snug">Kunde bucht &amp; bezahlt.</span>
                    </p>
                    <p className="flex items-start gap-1.5 font-semibold text-slate-700">
                      <span className="w-4 h-4 rounded-full bg-[#1D6FD8] text-white flex items-center justify-center font-extrabold text-[9px] shrink-0 mt-0.5">3</span>
                      <span className="leading-snug">Sie erhalten den Gutschein-Code.</span>
                    </p>
                    <p className="flex items-start gap-1.5 font-semibold text-slate-700">
                      <span className="w-4 h-4 rounded-full bg-[#1D6FD8] text-white flex items-center justify-center font-extrabold text-[9px] shrink-0 mt-0.5">4</span>
                      <span className="leading-snug">Sparen beim nächsten Termin.</span>
                    </p>
                  </>
                ) : (
                  <>
                    <p className="flex items-start gap-1.5 font-semibold text-slate-700">
                      <span className="w-4 h-4 rounded-full bg-[#2497F3] text-white flex items-center justify-center font-extrabold text-[9px] shrink-0 mt-0.5">1</span>
                      <span className="leading-snug">Sie empfehlen ein neues Objekt.</span>
                    </p>
                    <p className="flex items-start gap-1.5 font-semibold text-slate-700">
                      <span className="w-4 h-4 rounded-full bg-[#2497F3] text-white flex items-center justify-center font-extrabold text-[9px] shrink-0 mt-0.5">2</span>
                      <span className="leading-snug">Der Vertrag wird geschlossen.</span>
                    </p>
                    <p className="flex items-start gap-1.5 font-semibold text-slate-700">
                      <span className="w-4 h-4 rounded-full bg-[#2497F3] text-white flex items-center justify-center font-extrabold text-[9px] shrink-0 mt-0.5">3</span>
                      <span className="leading-snug">Sie erhalten den Rabatt-Code.</span>
                    </p>
                    <p className="flex items-start gap-1.5 font-semibold text-slate-700">
                      <span className="w-4 h-4 rounded-full bg-[#2497F3] text-white flex items-center justify-center font-extrabold text-[9px] shrink-0 mt-0.5">4</span>
                      <span className="leading-snug">Rabatt im ersten Rechnungsmonat.</span>
                    </p>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Detailed Extended Kundendaten box */}
          {currentV && (() => {
            const kName = currentV.kundenname || currentV.referrerName || '';
            const kEmail = currentV.kundenEmail || currentV.referrerEmail || '';
            const kPhone = currentV.kundenTelefon || currentV.referrerPhone || '';
            const kFirma = currentV.firmenname || currentV.referredCustomerName || '';
            const kTyp = currentV.kundentyp || currentV.cleaningType || '';
            const kAdresse = currentV.adresse || '';
            const kStatusLabel = currentV.voucherStatus ? getStatusLabelStr(currentV.voucherStatus) : '';

            if (finalCfg.showExtendedKundendaten) {
               return (
                <div className="shrink-0 bg-white border border-[#2497F3]/15 rounded-2xl w-full p-4 text-left shadow-lg">
                  <span className="text-[9px] uppercase tracking-widest font-black text-[#2D558E] block border-b border-slate-100 pb-1.5 mb-2">
                    Empfänger &amp; Einlösebereich
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {kName && (
                      <div className="border-b border-slate-50 pb-1">
                        <span className="text-[#2D558E] text-[8px] font-black uppercase block tracking-wider">Kunde:</span>
                        <span className="text-slate-800 font-bold block truncate mt-0.5">{kName}</span>
                      </div>
                    )}
                    {kEmail && (
                      <div className="border-b border-slate-50 pb-1">
                        <span className="text-[#2D558E] text-[8px] font-black uppercase block tracking-wider">E-Mail:</span>
                        <span className="text-slate-600 font-semibold block truncate mt-0.5" title={kEmail}>{kEmail}</span>
                      </div>
                    )}
                    {kPhone && (
                      <div className="border-b border-slate-50 pb-1">
                        <span className="text-[#2D558E] text-[8px] font-black uppercase block tracking-wider">Telefon:</span>
                        <span className="text-slate-600 font-semibold block truncate mt-0.5">{kPhone}</span>
                      </div>
                    )}
                    {kFirma && (
                      <div className="border-b border-slate-50 pb-1">
                        <span className="text-[#2D558E] text-[8px] font-black uppercase block tracking-wider">Firma:</span>
                        <span className="text-slate-800 font-bold block truncate mt-0.5">{kFirma}</span>
                      </div>
                    )}
                    {kTyp && (
                      <div className="border-b border-slate-50 pb-1">
                        <span className="text-[#2D558E] text-[8px] font-black uppercase block tracking-wider">Kundentyp:</span>
                        <span className="text-slate-600 font-semibold block mt-0.5">{kTyp}</span>
                      </div>
                    )}
                    {validDate && (
                      <div className="border-b border-slate-50 pb-1">
                        <span className="text-[#2D558E] text-[8px] font-black uppercase block tracking-wider">Gültig bis:</span>
                        <span className="text-[#1D6FD8] font-mono font-extrabold block mt-0.5">{validDate}</span>
                      </div>
                    )}
                    {kStatusLabel && (
                      <div className="border-b border-slate-50 pb-1">
                        <span className="text-[#2D558E] text-[8px] font-black uppercase block tracking-wider">Status:</span>
                        <span className="text-emerald-600 font-bold block mt-0.5">{kStatusLabel}</span>
                      </div>
                    )}
                    {benefitTitle && (
                      <div className="border-b border-slate-50 pb-1">
                        <span className="text-[#2D558E] text-[8px] font-black uppercase block tracking-wider">Gutschein-Typ:</span>
                        <span className="text-slate-700 font-bold block truncate mt-0.5">{benefitTitle}</span>
                      </div>
                    )}
                    {kAdresse && (
                      <div className="col-span-2 mt-0.5">
                        <span className="text-[#2D558E] text-[8px] font-black uppercase block tracking-wider">Objekt/Adresse:</span>
                        <span className="text-slate-700 font-medium block bg-[#EAF4FF] px-2 py-1 rounded-lg border border-[#2497F3]/10 truncate text-[10px] leading-tight mt-0.5">{kAdresse}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            } else {
              return (
                <div className="shrink-0 bg-white border border-[#2497F3]/10 rounded-xl p-3 w-full text-left shadow-sm">
                  <span className="text-[8px] uppercase tracking-widest font-black text-[#2D558E] block border-b border-slate-50 pb-0.5 mb-1">
                    Kundendaten (Kompakt)
                  </span>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[9px] text-left">
                    {kName && (
                      <div className="border-b border-slate-50 pb-0.5">
                        <span className="text-[#2D558E] text-[7px] font-black uppercase block">Kunde:</span>
                        <span className="text-slate-800 font-bold block truncate mt-0.5">{kName}</span>
                      </div>
                    )}
                    {kFirma && (
                      <div className="border-b border-slate-50 pb-0.5">
                        <span className="text-[#2D558E] text-[7px] font-black uppercase block">Firma:</span>
                        <span className="text-slate-800 font-bold block truncate mt-0.5">{kFirma}</span>
                      </div>
                    )}
                    <div className="border-b border-slate-50 pb-0.5">
                      <span className="text-[#2D558E] text-[7px] font-black uppercase block">Code:</span>
                      <span className="text-[#1D6FD8] font-mono font-bold block truncate mt-0.5">{codeStr}</span>
                    </div>
                    {validDate && (
                      <div className="border-b border-slate-50 pb-0.5">
                        <span className="text-[#2D558E] text-[7px] font-black uppercase block">Gültig bis:</span>
                        <span className="text-[#1D6FD8] font-mono font-bold block mt-0.5">{validDate}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            }
          })()}

          {/* Small Legal Disclaimer */}
          <p className={`${finalCfg.disclaimerSize} leading-tight text-slate-400 w-full text-center shrink-0`}>
            {flyerType === 'rabatt' 
              ? 'Der Rabatt gilt nur im ersten Vertragsmonat. Der Gutschein ist einmalig gültig.' 
              : 'Der Gutschein ist einmalig gültig und nicht in bar auszahlbar.'}
          </p>
        </div>

        {/* Footer Action Branding */}
        <div className="p-3 bg-[#102A43] border-t border-[#46B8FF]/20 flex items-center justify-between text-xs text-white z-10 shrink-0">
          <span className="font-extrabold text-[#FFFFFF] leading-none uppercase tracking-wider text-[10px]">
            {flyerType === 'rabatt' ? '✉ Objekt empfehlen' : '☎ Jetzt weiterempfehlen'}
          </span>
          <span className="text-[11px] font-mono font-bold text-[#46B8FF]">criattuscleaner.com</span>
        </div>
      </div>
    );
  };

  // Maps formats to precise print scale factors to achieve exact native pixel sizes on browser render.
  const getCaptureScale = () => {
    switch (flyerFormat) {
      case 'instagram':
        return 1.8; // 600 * 1.8 = 1080px
      case 'story':
        return 3.0; // 360 * 3 = 1080px, 640 * 3 = 1920px
      case 'whatsapp':
        return 2.5; // 432 * 2.5 = 1080px, 540 * 2.5 = 1350px
      case 'A4':
      case 'A5':
      case 'PDF':
      default:
        return 3.0; // Super high-density vector sharpness
    }
  };

  // Helper wrapper that captures an element 100% cleanly without HMR or viewport bounds limits
  const safeHtml2Canvas = async (element: HTMLElement) => {
    const captureScale = 3; // Use high resolution scale of 3 as requested for superb print quality
    
    // Log detailed analytics for diagnostic visibility in console
    const activeV = vouchers.find(v => v.voucherCode === selectedVoucherCode) || { kundenname: 'Max Mustermann' };
    const customerNameVal = activeV.kundenname || activeV.referrerName || 'Max Mustermann';
    
    const widthVal = element.offsetWidth || 595;
    const heightVal = element.offsetHeight || 842;

    console.log("safeHtml2Canvas initiating high-fidelity DOM capture:", {
      elementExists: !!element,
      elementTagName: element?.tagName,
      offsetWidth: widthVal,
      offsetHeight: heightVal,
      selectedFormat: flyerFormat,
      selectedFlyerType: flyerType,
      voucherCode: selectedVoucherCode || 'TEMPLATE',
      customerName: customerNameVal,
      scale: captureScale
    });

    try {
      if (document.fonts) {
        // Guard against infinite hanging inside sandboxed preview contexts
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
      }
    } catch (fontErr) {
      console.warn("safeHtml2Canvas: Font ready check timed out or failed, proceeding anyway.", fontErr);
    }

    try {
      // Primary Route: Render the original element directly where it resides in the React styling tree.
      // This preserves 100% of the Tailwind utility scopes, Google Web Fonts, custom theme CSS properties, etc.
      const canvas = await html2canvas(element, {
        scale: captureScale, 
        useCORS: true,
        allowTaint: false,
        backgroundColor: null,
        logging: true,
        width: widthVal,
        height: heightVal,
        scrollX: 0,
        scrollY: 0,
      });

      console.log("safeHtml2Canvas successfully generated high-resolution canvas via direct render:", {
        canvasWidth: canvas.width,
        canvasHeight: canvas.height,
      });

      return canvas;
    } catch (directRenderErr) {
      console.warn("safeHtml2Canvas direct render encountered warnings/errors, attempting clean clone fallback...", directRenderErr);

      // Fallback Route: Create a robust temporary visible but offscreen clone container that won't be pruned by browsers
      const cloneContainer = document.createElement('div');
      cloneContainer.style.position = 'absolute';
      cloneContainer.style.left = '-20000px'; // Render far out-of-bounds to keep users' screen clean
      cloneContainer.style.top = '0px';
      cloneContainer.style.width = `${widthVal}px`;
      cloneContainer.style.height = `${heightVal}px`;
      cloneContainer.style.zIndex = '999999'; // Highest zIndex
      cloneContainer.style.backgroundColor = 'transparent';
      cloneContainer.style.overflow = 'hidden';

      const cloneInner = document.createElement('div');
      cloneInner.style.width = `${widthVal}px`;
      cloneInner.style.height = `${heightVal}px`;
      cloneInner.style.position = 'relative';
      cloneInner.innerHTML = element.innerHTML;

      cloneContainer.appendChild(cloneInner);
      document.body.appendChild(cloneContainer);

      try {
        // Small timeout to allow styling engine to resolve classes
        await new Promise(resolve => setTimeout(resolve, 200));

        const canvas = await html2canvas(cloneInner, {
          scale: captureScale, 
          useCORS: true,
          allowTaint: false,
          backgroundColor: null,
          logging: true,
          width: widthVal,
          height: heightVal,
          scrollX: 0,
          scrollY: 0,
        });

        console.log("safeHtml2Canvas successfully generated canvas via clone fallback:", {
          canvasWidth: canvas.width,
          canvasHeight: canvas.height,
        });

        return canvas;
      } catch (e) {
        console.error('Core error in both direct and fallback clone execution in safeHtml2Canvas:', {
          error: e,
          directRenderErr,
          selectedFormat: flyerFormat,
          selectedFlyerType: flyerType,
          voucherCode: selectedVoucherCode || 'TEMPLATE',
          customerName: customerNameVal,
          elementExists: !!element,
          offsetWidth: widthVal,
          offsetHeight: heightVal,
          html2canvasType: typeof html2canvas,
          jsPDFType: typeof jsPDF,
        });
        throw e;
      } finally {
        // Ensure clone is cleanly removed from client DOM
        if (document.body.contains(cloneContainer)) {
          document.body.removeChild(cloneContainer);
        }
      }
    }
  };

  const handlePrintGutscheinFlyer = () => {
    const element = flyerRef.current;
    if (!element) {
      console.error("Print failed: flyer element (flyerRef.current) is not present in DOM.");
      alert("Der Flyer konnte nicht gedruckt werden, weil das Element nicht gefunden wurde.");
      return;
    }

    // Create unique non-blocking printing iframe
    const printIframe = document.createElement('iframe');
    printIframe.id = 'print-flyer-iframe';
    printIframe.style.position = 'fixed';
    printIframe.style.left = '-9999px';
    printIframe.style.top = '-9999px';
    printIframe.style.width = '100vw';
    printIframe.style.height = '100vh';
    printIframe.style.border = 'none';
    document.body.appendChild(printIframe);

    const iframeDoc = printIframe.contentWindow?.document;
    if (!iframeDoc) {
      document.body.removeChild(printIframe);
      window.print(); // Fallback
      return;
    }

    // Determine target size metadata
    let printWidth = '210mm';
    let printHeight = '297mm';
    let pageSize = 'A4 portrait';
    let containerClass = 'print-size-A4';

    if (flyerFormat === 'A5') {
      printWidth = '148mm';
      printHeight = '210mm';
      pageSize = 'A5 portrait';
      containerClass = 'print-size-A5';
    } else if (flyerFormat === 'instagram') {
      printWidth = '150mm';
      printHeight = '150mm';
      pageSize = '150mm 150mm';
      containerClass = 'print-size-instagram';
    } else if (flyerFormat === 'story') {
      printWidth = '108mm';
      printHeight = '192mm';
      pageSize = '108mm 192mm';
      containerClass = 'print-size-story';
    } else if (flyerFormat === 'whatsapp') {
      printWidth = '120mm';
      printHeight = '150mm';
      pageSize = '120mm 150mm';
      containerClass = 'print-size-whatsapp';
    }

    iframeDoc.open();
    iframeDoc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Gutschein-Druckvorschau</title>
          <link rel="preconnect" href="https://fonts.googleapis.com">
          <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
          <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;850;900&family=Space+Grotesk:wght@400;600;700&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet">
    `);

    // Copy Tailwind stylesheets and styles from the app's parent document head
    const styleTags = document.querySelectorAll('link[rel="stylesheet"], style');
    styleTags.forEach((tag) => {
      iframeDoc.write(tag.outerHTML);
    });

    // Append our custom high-precedence print overrides AFTER copying parent styles.
    // This guarantees that paper backgrounds remain pristine white and layouts are aligned with 100% precision.
    iframeDoc.write(`
          <style>
            /* Reset html / body backgrounds to pure white paper */
            html, body {
              margin: 0 !important;
              padding: 0 !important;
              width: 100% !important;
              height: 100% !important;
              background-color: #ffffff !important;
              background: #ffffff !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
              color-adjust: exact !important;
              font-family: 'Inter', sans-serif !important;
              -webkit-font-smoothing: antialiased;
            }

            * {
              box-sizing: border-box !important;
            }

            @page {
              size: ${pageSize};
              margin: 0 !important;
            }

            /* Container elements centering the flyer content beautifully on the paper sheet */
            .print-root {
              width: 100% !important;
              height: 100% !important;
              min-height: 100vh !important;
              background-color: #ffffff !important;
              background: #ffffff !important;
              display: flex !important;
              align-items: center !important;
              justify-content: center !important;
              overflow: visible !important;
              padding: 0 !important;
              margin: 0 !important;
              box-sizing: border-box !important;
            }

            /* The flyer itself carries its native gradient/styling with precise scale locks */
            .print-flyer-version {
              box-shadow: none !important;
              border: none !important;
              border-radius: 20px !important; /* Premium clean corner rounding */
              box-sizing: border-box !important;
              break-inside: avoid !important;
              page-break-inside: avoid !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
              color-adjust: exact !important;
              margin: auto !important;
              display: flex !important;
              flex-direction: column !important;
              justify-content: space-between !important;
              overflow: hidden !important;
              position: relative !important;
            }

            /* Override outer div dimensions inside our clean print pipeline */
            .print-flyer-version .gutschein-frame {
              width: 100% !important;
              height: 100% !important;
              min-width: 100% !important;
              min-height: 100% !important;
              max-width: 100% !important;
              max-height: 100% !important;
              margin: 0 !important;
              border-radius: 0 !important; /* Filled to parent rounded edge */
              box-shadow: none !important;
            }

            /* Exact format locks utilizing physical printing units (mm) */
            .print-size-A4 {
              width: 210mm !important;
              height: 297mm !important;
              min-width: 210mm !important;
              min-height: 297mm !important;
              max-width: 210mm !important;
              max-height: 297mm !important;
              padding: 12mm !important; /* White margins on sheet */
            }

            .print-size-A5 {
              width: 148mm !important;
              height: 210mm !important;
              min-width: 148mm !important;
              min-height: 210mm !important;
              max-width: 148mm !important;
              max-height: 210mm !important;
              padding: 8mm !important; /* White margins on sheet */
            }

            .print-size-instagram {
              width: 150mm !important;
              height: 150mm !important;
              min-width: 150mm !important;
              min-height: 150mm !important;
              max-width: 150mm !important;
              max-height: 150mm !important;
              padding: 8mm !important;
            }

            .print-size-story {
              width: 108mm !important;
              height: 192mm !important;
              min-width: 108mm !important;
              min-height: 192mm !important;
              max-width: 108mm !important;
              max-height: 192mm !important;
              padding: 8mm !important;
            }

            .print-size-whatsapp {
              width: 120mm !important;
              height: 150mm !important;
              min-width: 120mm !important;
              min-height: 150mm !important;
              max-width: 120mm !important;
              max-height: 150mm !important;
              padding: 8mm !important;
            }

            @media print {
              html, body, .print-root {
                background-color: #ffffff !important;
                background: #ffffff !important;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
            }
          </style>
        </head>
        <body>
          <div class="print-root">
            <div class="print-flyer-version ${containerClass}">
              ${element.innerHTML}
            </div>
          </div>
        </body>
      </html>
    `);
    iframeDoc.close();

    // Trigger printing once loaded
    const iframeWindow = printIframe.contentWindow;
    if (iframeWindow) {
      printIframe.onload = () => {
        setTimeout(() => {
          iframeWindow.focus();
          iframeWindow.print();
          
          // Delayed non-interfering cleanup
          setTimeout(() => {
            try {
              document.body.removeChild(printIframe);
            } catch (err) {}
          }, 2000);
        }, 1000); // 1-second render safety lag
      };
    } else {
      document.body.removeChild(printIframe);
    }
  };

  const handleDownloadGutscheinImage = async () => {
    const element = flyerRef.current;
    
    console.log("handleDownloadGutscheinImage called:", {
      exists: !!element,
      width: element?.offsetWidth,
      height: element?.offsetHeight,
      format: flyerFormat,
      code: selectedVoucherCode,
      type: flyerType
    });

    if (!element) {
      console.error("Flyer element not found in DOM");
      alert("Der Flyer konnte nicht gefunden werden.");
      return;
    }

    try {
      setLoading(true);
      const canvas = await safeHtml2Canvas(element);
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      
      const activeV = vouchers.find(v => v.voucherCode === selectedVoucherCode);
      const cName = activeV ? (activeV.kundenname || activeV.referrerName || '') : '';
      const safeCName = cName ? cName.replace(/[^a-zA-Z0-9]/g, '_') : 'Kunde';
      const codeStr = selectedVoucherCode || 'TEMPLATE';
      
      link.download = `Gutschein-${codeStr}-${safeCName}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Failed to export flyer image:', err);
      alert('Der Flyer konnte leider nicht als Bild heruntergeladen werden.');
    } finally {
      setLoading(false);
    }
  };

  const handleExportGutscheinPDF = async () => {
    const element = flyerRef.current;
    
    console.log("handleExportGutscheinPDF called:", {
      exists: !!element,
      width: element?.offsetWidth,
      height: element?.offsetHeight,
      format: flyerFormat,
      code: selectedVoucherCode,
      type: flyerType
    });

    if (!element) {
      console.error("Flyer element not found in DOM");
      alert("Der Flyer konnte nicht gefunden werden.");
      return;
    }

    try {
      setLoading(true);
      const canvas = await safeHtml2Canvas(element);
      const imgData = canvas.toDataURL('image/png');
      
      const currentCfg = FORMAT_CONFIGS[flyerFormat] || FORMAT_CONFIGS.A4;
      const widthVal = parseInt(currentCfg.width) || 595;
      const heightVal = parseInt(currentCfg.height) || 842;
      
      const pdf = new jsPDF({
        orientation: widthVal > heightVal ? 'landscape' : 'portrait',
        unit: 'px',
        format: [widthVal, heightVal]
      });
      
      pdf.addImage(imgData, 'PNG', 0, 0, widthVal, heightVal);
      
      const activeV = vouchers.find(v => v.voucherCode === selectedVoucherCode);
      const cName = activeV ? (activeV.kundenname || activeV.referrerName || '') : '';
      const safeCName = cName ? cName.replace(/[^a-zA-Z0-9]/g, '_') : 'Kunde';
      const codeStr = selectedVoucherCode || 'TEMPLATE';
      
      pdf.save(`Gutschein-${codeStr}-${safeCName}.pdf`);
    } catch (err) {
      console.error('Failed to export flyer as PDF:', err);
      alert('Der Flyer konnte leider nicht als PDF exportiert werden.');
    } finally {
      setLoading(false);
    }
  };

  const copyGutscheinToClipboard = async () => {
    const element = flyerRef.current;
    if (!element) {
      alert("Der Flyer konnte nicht gefunden werden.");
      return false;
    }
    try {
      setLoading(true);
      const canvas = await safeHtml2Canvas(element);
      return new Promise<boolean>((resolve) => {
        canvas.toBlob(async (blob) => {
          if (!blob) {
            resolve(false);
            return;
          }
          try {
            await navigator.clipboard.write([
              new ClipboardItem({
                [blob.type]: blob
              })
            ]);
            resolve(true);
          } catch (err) {
            console.error('Clipboard copy failed:', err);
            resolve(false);
          }
        }, 'image/png');
      });
    } catch (err) {
      console.error('Failed to copy to clipboard:', err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const handleDirectPrint = (voucher: Voucher) => {
    setSelectedVoucherCode(voucher.voucherCode);
    setFlyerType(voucher.voucherType === '10% Rabatt im ersten Monat' ? 'rabatt' : 'kostenlos');
    setGeneratedFlyer(true);
    const flyerSection = document.getElementById('flyer-generator-section');
    if (flyerSection) {
      flyerSection.scrollIntoView({ behavior: 'smooth' });
    }
    setTimeout(() => {
      handlePrintGutscheinFlyer();
    }, 800);
  };

  const handleDirectPDF = async (voucher: Voucher) => {
    setSelectedVoucherCode(voucher.voucherCode);
    setFlyerType(voucher.voucherType === '10% Rabatt im ersten Monat' ? 'rabatt' : 'kostenlos');
    setGeneratedFlyer(true);
    const flyerSection = document.getElementById('flyer-generator-section');
    if (flyerSection) {
      flyerSection.scrollIntoView({ behavior: 'smooth' });
    }
    
    setTimeout(async () => {
      const element = flyerRef.current;
      
      console.log("handleDirectPDF called:", {
        exists: !!element,
        width: element?.offsetWidth,
        height: element?.offsetHeight,
        voucherCode: voucher.voucherCode
      });

      if (!element) {
        console.error("Flyer element not found in DOM");
        alert("Der Flyer konnte nicht gefunden werden.");
        return;
      }

      try {
        setLoading(true);
        const canvas = await safeHtml2Canvas(element);
        const imgData = canvas.toDataURL('image/png');
        
        const currentCfg = FORMAT_CONFIGS[flyerFormat] || FORMAT_CONFIGS.A4;
        const widthVal = parseInt(currentCfg.width) || 595;
        const heightVal = parseInt(currentCfg.height) || 842;
        
        const pdf = new jsPDF({
          orientation: widthVal > heightVal ? 'landscape' : 'portrait',
          unit: 'px',
          format: [widthVal, heightVal]
        });
        pdf.addImage(imgData, 'PNG', 0, 0, widthVal, heightVal);
        
        const cName = voucher.kundenname || voucher.referrerName || '';
        const safeCName = cName ? cName.replace(/[^a-zA-Z0-9]/g, '_') : 'Kunde';
        pdf.save(`Gutschein-${voucher.voucherCode}-${safeCName}.pdf`);
      } catch (err) {
        console.error('PDF error:', err);
        alert('Der Flyer konnte leider nicht als PDF exportiert werden.');
      } finally {
        setLoading(false);
      }
    }, 850);
  };

  // Combine static and duplicated custom templates
  const allTemplates = [...FLYER_TEMPLATES, ...customTemplates];

  // Compute filtered templates based on search, category and matching compatibility
  const filteredTemplates = allTemplates.filter(tpl => {
    // 1. Search Query
    if (templateSearchQuery) {
      const q = templateSearchQuery.toLowerCase();
      if (!tpl.name.toLowerCase().includes(q) && 
          !tpl.description.toLowerCase().includes(q) &&
          !tpl.category.toLowerCase().includes(q)) {
        return false;
      }
    }

    // 2. Category Filter
    if (templateFilterCategory !== 'all') {
      const cat = templateFilterCategory.toLowerCase();
      // Handle orientation as special filters
      if (cat === 'vertical' && tpl.orientation !== 'vertical') return false;
      if (cat === 'horizontal' && tpl.orientation !== 'horizontal') return false;
      
      // Otherwise match custom categories
      if (cat !== 'vertical' && cat !== 'horizontal' && tpl.category.toLowerCase() !== cat) {
        return false;
      }
    }

    return true;
  });

  const getCompatibilityScore = (tplId: string, currentType: string) => {
    const baseId = tplId.replace(/-copy-\d+$/, '');
    
    if (currentType === 'rabatt') {
      if (['light-vertical-rabatt', 'minimal-vertical-cta', 'orange-promo-fenster'].includes(baseId)) return 10;
    } else if (currentType === 'kostenlos') {
      if (['split-gutschein-privat', 'treuebonus-loyalty', 'premium-classic'].includes(baseId)) return 10;
    } else if (currentType === 'empfehlung') {
      if (['premium-light-editorial', 'business-horizontal-office', 'saisonaktion-horizontal'].includes(baseId)) return 10;
    }
    return 0;
  };

  const sortedFilteredTemplates = [...filteredTemplates].sort((a, b) => {
    if (showOnlyFittingTemplates) {
      const scoreA = getCompatibilityScore(a.id, flyerType);
      const scoreB = getCompatibilityScore(b.id, flyerType);
      return scoreB - scoreA; // highest score first
    }
    return 0; // retain original order
  });

  const activeTemplate = allTemplates.find(t => t.id === selectedTemplate) || allTemplates[0];

  const handleDuplicateSelectedTemplate = (e: React.MouseEvent) => {
    e.stopPropagation();
    const tplToCopy = allTemplates.find(t => t.id === selectedTemplate);
    if (!tplToCopy) return;

    const timestamp = Date.now();
    const newId = `${tplToCopy.id}-copy-${timestamp}`;
    const newName = `${tplToCopy.name} (Kopie ${customTemplates.length + 1})`;
    
    const newTpl = {
      ...tplToCopy,
      id: newId,
      name: newName,
      tags: [...(tplToCopy.tags || []), 'Kopie']
    };

    setCustomTemplates(prev => [...prev, newTpl]);
    setSelectedTemplate(newId);
    setGeneratedFlyer(true);
    alert(`Design-Vorlage "${tplToCopy.name}" wurde erfolgreich dupliziert als "${newName}"!`);
  };

  const cfg = FORMAT_CONFIGS[flyerFormat] || FORMAT_CONFIGS.A4;

  return (
    <div className="space-y-12">
      {/* Top Banner with Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-500 font-bold text-xs uppercase tracking-wider block">Gutscheine Gesamt</span>
            <span className="text-4xl font-extrabold text-[#0F172A]">{vouchers.length}</span>
          </div>
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
            <Gift size={24} />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-500 font-bold text-xs uppercase tracking-wider block">Aktive Codes</span>
            <span className="text-4xl font-extrabold text-emerald-600">
              {vouchers.filter(v => v.voucherStatus === 'aktiv').length}
            </span>
          </div>
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
            <CheckCircle2 size={24} />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-500 font-bold text-xs uppercase tracking-wider block">Ausstehend</span>
            <span className="text-4xl font-extrabold text-amber-500">
              {vouchers.filter(v => v.voucherStatus === 'noch_nicht_aktiviert').length}
            </span>
          </div>
          <div className="w-12 h-12 bg-amber-50 text-amber-500 rounded-xl flex items-center justify-center">
            <Clock size={24} />
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-slate-500 font-bold text-xs uppercase tracking-wider block">Benutzt / Eingelöst</span>
            <span className="text-4xl font-extrabold text-slate-700">
              {vouchers.filter(v => v.voucherStatus === 'benutzt').length}
            </span>
          </div>
          <div className="w-12 h-12 bg-slate-50 text-slate-600 rounded-xl flex items-center justify-center">
            <Check size={24} />
          </div>
        </div>
      </div>

      {/* Main Table & Filters Area */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-extrabold text-slate-900 tracking-tight">Gutscheinverwaltung</h2>
            <p className="text-slate-500 text-sm">Übersicht und Kontrolle aller für Empfehlungen generierten Gutscheincodes.</p>
          </div>
          <button
            onClick={initCreateForm}
            className="bg-brand-blue hover:bg-blue-600 text-white font-bold text-sm px-6 py-4 rounded-xl shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2 cursor-pointer shrink-0 self-start md:self-auto"
          >
            <Plus size={18} strokeWidth={2.5} /> Neuen Gutschein erstellen
          </button>
        </div>

        {/* Filters Panel */}
        <div className="p-8 bg-slate-50/50 border-b border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Code, Name, E-Mail..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl pl-11 pr-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue outline-none transition-all"
            />
          </div>

          <div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue outline-none transition-all font-bold text-slate-700"
            >
              <option value="all">Alle Statuswerte</option>
              <option value="aktiv">Aktiv</option>
              <option value="noch_nicht_aktiviert">Noch nicht aktiviert</option>
              <option value="benutzt">Benutzt</option>
              <option value="abgelaufen">Abgelaufen</option>
              <option value="storniert">Storniert</option>
            </select>
          </div>

          <div>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue outline-none transition-all font-bold text-slate-700"
            >
              <option value="all">Alle Gutschein-Typen</option>
              <option value="1 Stunde Reinigung kostenlos">1 Stunde Reinigung kostenlos</option>
              <option value="10% Rabatt im ersten Monat">10% Rabatt im ersten Monat</option>
            </select>
          </div>

          <div>
            <select
              value={filterService}
              onChange={(e) => setFilterService(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue outline-none transition-all font-bold text-slate-700"
            >
              <option value="all">Alle Reinigungsarten</option>
              {CLEANING_TYPES.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <div className="relative">
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-brand-blue outline-none transition-all text-slate-700 font-bold"
                title="Filter nach Erstellungsdatum oder Ablaufdatum"
              />
              {filterDate && (
                <button 
                  onClick={() => setFilterDate('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Table representation */}
        <div className="overflow-x-auto">
          {loading && vouchers.length === 0 ? (
            <div className="p-16 text-center space-y-4">
              <div className="w-12 h-12 border-4 border-brand-blue border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-slate-500 text-sm font-bold">Lade Gutscheine aus der Datenbank...</p>
            </div>
          ) : filteredVouchers.length === 0 ? (
            <div className="p-16 text-center space-y-4 bg-slate-50/20">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
                <Gift size={28} />
              </div>
              <p className="text-slate-500 font-bold text-base">Keine Gutscheine gefunden.</p>
              <p className="text-slate-400 text-xs max-w-sm mx-auto">
                Ändern Sie Ihre Sucheingabe oder Filterkriterien, um nach anderen Gutscheinen zu suchen.
              </p>
            </div>
          ) : (
            <table className="w-full table-auto text-left">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  <th className="px-6 py-4">Gutschein-Code</th>
                  <th className="px-6 py-4">Gutschein-Typ</th>
                  <th className="px-6 py-4">Kundenname</th>
                  <th className="px-6 py-4">Firmenname</th>
                  <th className="px-6 py-4">Kundentyp</th>
                  <th className="px-6 py-4">E-Mail</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Gültig bis</th>
                  <th className="px-6 py-4">Erstellt am</th>
                  <th className="px-6 py-4 text-right">Aktionen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
                {filteredVouchers.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-all font-medium">
                    {/* Code */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-slate-900 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold select-all">
                          {item.voucherCode}
                        </span>
                        <button
                          onClick={() => handleCopyCode(item.voucherCode)}
                          className="p-1 text-slate-400 hover:text-slate-600 rounded transition-colors"
                          title="Code kopieren"
                        >
                          {copiedCode === item.voucherCode ? (
                            <Check size={14} className="text-emerald-600" />
                          ) : (
                            <Copy size={14} />
                          )}
                        </button>
                      </div>
                    </td>

                    {/* Typ */}
                    <td className="px-6 py-4 max-w-[200px] truncate">
                      <div className="flex items-center gap-2">
                        {item.voucherType === '10% Rabatt im ersten Monat' ? (
                          <BadgePercent className="text-blue-500 shrink-0" size={16} />
                        ) : (
                          <Gift className="text-amber-500 shrink-0" size={16} />
                        )}
                        <span className="text-slate-950 font-bold truncate">{item.voucherType}</span>
                      </div>
                    </td>

                    {/* Kundenname */}
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-0.5">
                        <span className="font-bold text-slate-800">{item.kundenname || item.referrerName || '-'}</span>
                        {item.customerId && (
                          <span className="inline-flex items-center gap-1 text-[9px] text-blue-600 bg-blue-50 border border-blue-100/60 px-1.5 py-0.5 rounded font-extrabold uppercase tracking-widest w-fit mt-0.5">
                            CRM Kunde
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Firmenname */}
                    <td className="px-6 py-4 max-w-[150px] truncate font-medium text-slate-700" title={item.firmenname || item.referredCustomerName || '-'}>
                      {item.firmenname || item.referredCustomerName || '-'}
                    </td>

                    {/* Kundentyp */}
                    <td className="px-6 py-4 text-slate-600 font-semibold text-xs">
                      {item.kundentyp || item.cleaningType || 'Privatkunde'}
                    </td>

                    {/* E-Mail */}
                    <td className="px-6 py-4 text-slate-500 text-xs font-semibold max-w-[150px] truncate" title={item.kundenEmail || item.referrerEmail || '-'}>
                      {item.kundenEmail || item.referrerEmail || '-'}
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(item.voucherStatus)}`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        {getStatusLabelStr(item.voucherStatus)}
                      </span>
                    </td>

                    {/* Gültig bis */}
                    <td className="px-6 py-4 font-mono text-xs">
                      {item.validUntil ? (
                        <div className="flex items-center gap-1 text-slate-600">
                          <Calendar size={12} />
                          <span>{item.validUntil.split('-').reverse().join('.')}</span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Keine</span>
                      )}
                    </td>

                    {/* Erstellt am */}
                    <td className="px-6 py-4 font-mono text-xs text-slate-400">
                      {item.created_at ? new Date(item.created_at).toLocaleDateString('de-DE') : '-'}
                    </td>

                    {/* Aktionen */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1 flex-wrap max-w-[200px]">
                        <button
                          onClick={() => handleViewVoucher(item)}
                          className="p-1 px-1.5 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200/60 rounded-lg transition-all cursor-pointer"
                          title="Anzeigen"
                        >
                          <Eye size={13} />
                        </button>
                        <button
                          onClick={() => handleEditVoucher(item)}
                          className="p-1 px-1.5 text-slate-400 hover:text-blue-600 bg-slate-100 hover:bg-blue-50 rounded-lg transition-all cursor-pointer"
                          title="Bearbeiten"
                        >
                          <Edit size={13} />
                        </button>
                        <button
                          onClick={() => triggerFlyerForVoucher(item.voucherCode, item.voucherType)}
                          className="p-1 px-1.5 text-slate-400 hover:text-amber-600 bg-slate-100 hover:bg-amber-50 rounded-lg transition-all cursor-pointer"
                          title="Flyer anzeigen / erstellen"
                        >
                          <FileText size={13} />
                        </button>
                        <button
                          onClick={() => handleDirectPDF(item)}
                          className="p-1 px-1.5 text-slate-400 hover:text-red-500 bg-slate-100 hover:bg-red-50 rounded-lg transition-all cursor-pointer"
                          title="PDF exportieren"
                        >
                          <Download size={13} />
                        </button>
                        <button
                          onClick={() => handleDirectPrint(item)}
                          className="p-1 px-1.5 text-slate-400 hover:text-blue-500 bg-slate-100 hover:bg-blue-50 rounded-lg transition-all cursor-pointer"
                          title="Drucken"
                        >
                          <Printer size={13} />
                        </button>
                        
                        {/* Status updates */}
                        {item.voucherStatus !== 'benutzt' && (
                          <button
                            onClick={() => updateVoucherStatusDirectly(item.id!, 'benutzt')}
                            className="p-1 px-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all cursor-pointer"
                            title="Als benutzt markieren"
                          >
                            <Check size={13} strokeWidth={2.5} />
                          </button>
                        )}
                        {item.voucherStatus === 'aktiv' ? (
                          <button
                            onClick={() => updateVoucherStatusDirectly(item.id!, 'noch_nicht_aktiviert')}
                            className="p-1 px-1.5 text-amber-600 hover:bg-amber-50 rounded-lg transition-all cursor-pointer"
                            title="Deaktivieren"
                          >
                            <AlertCircle size={13} />
                          </button>
                        ) : item.voucherStatus === 'noch_nicht_aktiviert' ? (
                          <button
                            onClick={() => updateVoucherStatusDirectly(item.id!, 'aktiv')}
                            className="p-1 px-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all cursor-pointer"
                            title="Aktivieren"
                          >
                            <CheckCircle2 size={13} />
                          </button>
                        ) : null}

                        <button
                          onClick={() => handleDeleteVoucher(item.id!)}
                          className="p-1 px-1.5 text-slate-400 hover:text-red-600 bg-slate-100 hover:bg-red-50 rounded-lg transition-all cursor-pointer"
                          title="Löschen"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* flyer / Werbematerial Section */}
      <section id="flyer-generator-section" className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden p-8 lg:p-12 space-y-10">
        <div className="border-b border-slate-100 pb-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center">
              <Share2 size={24} />
            </div>
            <div>
              <h2 className="font-display text-2xl font-extrabold text-slate-900 tracking-tight">Werbematerial & Flyer</h2>
              <p className="text-slate-500 text-sm">Passen Sie Flyer für Ihr Empfehlungsprogramm an, um Kunden zum Teilen anzuregen.</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Controls Left */}
          <div className="lg:col-span-5 space-y-8 bg-slate-50/50 p-8 rounded-3xl border border-slate-100">
            <h3 className="font-display text-lg font-bold text-slate-900">Flyer anpassen</h3>
            
            <div className="space-y-6">
              {/* Type Select */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">1. Flyer-Typ</label>
                <select
                  value={flyerType}
                  onChange={(e) => {
                    setFlyerType(e.target.value as any);
                    setGeneratedFlyer(true);
                  }}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-brand-blue"
                >
                  <option value="kostenlos">Flyer für 1 Std. Reinigung kostenlos</option>
                  <option value="rabatt">Flyer für 10% Rabatt im ersten Monat</option>
                  <option value="empfehlung">Allgemeiner Empfehlungs-Flyer</option>
                </select>
              </div>

              {/* 2. Design-Vorlage (NEW FEATURE) */}
              <div className="space-y-4 border-y border-slate-100 py-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
                    2. Design-Vorlage
                  </label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setTemplatesViewLayout(prev => prev === 'grid' ? 'list' : 'grid')}
                      className="p-1 px-2 text-slate-500 hover:text-slate-800 rounded-md bg-white border border-slate-200 transition-all text-xxs font-extrabold flex items-center gap-1 cursor-pointer"
                      title="Layout umbestellen (Gitter oder Liste)"
                    >
                      {templatesViewLayout === 'grid' ? 'Liste' : 'Gitter'}
                    </button>
                    <button
                      type="button"
                      onClick={handleDuplicateSelectedTemplate}
                      className="p-1 px-2 text-blue-600 hover:text-blue-800 font-extrabold rounded-md bg-blue-50 border border-blue-100 transition-all text-xxs flex items-center gap-1 shrink-0 cursor-pointer"
                      title="Gutschein-Design kopieren"
                    >
                      <Copy size={10} /> Kopieren
                    </button>
                  </div>
                </div>

                {/* Filters Row */}
                <div className="space-y-2">
                  <div className="flex gap-1.5 items-center">
                    <div className="relative flex-1">
                      <Search className="absolute left-2.5 top-2.5 w-3 h-3 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Vorlage suchen..."
                        value={templateSearchQuery}
                        onChange={(e) => setTemplateSearchQuery(e.target.value)}
                        className="w-full text-xs bg-white border border-slate-200 rounded-lg pl-8 pr-2 py-1.5 outline-none focus:ring-1 focus:ring-brand-blue font-bold text-slate-700"
                      />
                    </div>
                    <select
                      value={templateFilterCategory}
                      onChange={(e) => setTemplateFilterCategory(e.target.value)}
                      className="text-xs bg-white border border-slate-200 rounded-lg p-1.5 py-1 font-bold text-slate-600 outline-none"
                    >
                      <option value="all">Alle Stile</option>
                      <option value="Vertical">Hochend (Hoch)</option>
                      <option value="Horizontal">Klassische (Quer)</option>
                      <option value="Premium">Premium</option>
                      <option value="Loyalty">Loyalität</option>
                      <option value="Seasonal">Saisonal</option>
                      <option value="Business">Business</option>
                      <option value="Coupon">Aktionen</option>
                    </select>
                  </div>

                  <label className="flex items-center gap-1.5 cursor-pointer pt-0.5 select-none text-left">
                    <input
                      type="checkbox"
                      checked={showOnlyFittingTemplates}
                      onChange={(e) => setShowOnlyFittingTemplates(e.target.checked)}
                      className="rounded text-brand-blue focus:ring-brand-blue w-3 h-3 cursor-pointer"
                    />
                    <span className="text-[10px] font-black text-slate-500 hover:text-slate-700">
                      Nur empfehlenswerte Designs für Gutscheintyp anzeigen
                    </span>
                  </label>
                </div>

                {/* Templates Selector Gallery */}
                <div 
                  className={`max-h-[220px] overflow-y-auto pr-1 subtle-scrollbar ${
                    templatesViewLayout === 'grid' 
                      ? 'grid grid-cols-2 gap-2' 
                      : 'space-y-1.5'
                  }`}
                >
                  {sortedFilteredTemplates.map((tpl) => {
                    const isSelected = selectedTemplate === tpl.id;
                    const orientationLabel = tpl.orientation === 'vertical' ? 'Hoch' : 'Quer';
                    
                    return (
                      <div
                        key={tpl.id}
                        onClick={() => {
                          setSelectedTemplate(tpl.id);
                          setGeneratedFlyer(true);
                        }}
                        className={`cursor-pointer rounded-xl border p-2 transition-all flex text-left ${
                          templatesViewLayout === 'grid' ? 'flex-col gap-1' : 'flex-row items-center gap-2.5'
                        } ${
                          isSelected 
                            ? 'border-brand-blue bg-blue-50/50 ring-2 ring-brand-blue/15 shadow-sm' 
                            : 'border-slate-200 hover:border-slate-300 bg-white hover:shadow-xs'
                        }`}
                      >
                        {/* Styled Mini Thumbnail */}
                        <div 
                          className={`rounded-lg shrink-0 overflow-hidden relative border border-slate-100 flex items-center justify-center ${
                            templatesViewLayout === 'grid' ? 'w-full h-14' : 'w-10 h-10'
                          }`}
                          style={{ background: tpl.bgColor }}
                        >
                          <Gift size={16} className={tpl.id.includes('treuebonus') ? 'text-purple-400' : tpl.id.includes('business') ? 'text-gray-400' : 'text-[#2497F3]/40'} />
                          {isSelected && (
                            <span className="absolute top-1 right-1 bg-brand-blue text-white rounded-full p-0.5">
                              <Check size={8} strokeWidth={3} />
                            </span>
                          )}
                        </div>

                        {/* Text info */}
                        <div className="flex-1 min-w-0">
                          <h4 className="text-[10.5px] font-extrabold text-slate-800 truncate leading-tight">
                            {tpl.name}
                          </h4>
                          <p className="text-[8.5px] text-[#2D558E] font-bold mt-0.5 flex gap-1 items-center leading-none">
                            <span className="capitalize">{tpl.category}</span>
                            <span className="text-slate-300">•</span>
                            <span className="text-slate-400 font-medium">{orientationLabel}</span>
                          </p>
                        </div>
                      </div>
                    );
                  })}

                  {sortedFilteredTemplates.length === 0 && (
                    <div className="col-span-2 text-center py-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                      <p className="text-xxs text-slate-400 font-bold">Keine passende Vorlagen gefunden.</p>
                    </div>
                  )}
                </div>

                {/* Info Text about current selected template */}
                {activeTemplate && (
                  <div className="bg-slate-100/60 rounded-xl p-2.5 border border-slate-200/50 text-[10px] text-slate-500 leading-normal text-left">
                    <p className="font-extrabold text-slate-700 flex items-center gap-1">
                      <Sparkles size={10} className="text-amber-500" />
                      Vorlage: {activeTemplate.name}
                    </p>
                    <p className="mt-0.5 font-semibold text-slate-500">{activeTemplate.description}</p>
                  </div>
                )}
              </div>

              {/* Format select */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">3. Format & Layout</label>
                <select
                  value={flyerFormat}
                  onChange={(e) => {
                    setFlyerFormat(e.target.value as any);
                    setGeneratedFlyer(true);
                  }}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-brand-blue"
                >
                  <option value="A4">A4 Briefpapier / Poster</option>
                  <option value="A5">A5 Handzettel / Hand-out</option>
                  <option value="instagram">Instagram Post (1:1 Quadrat)</option>
                  <option value="story">Instagram Story / WhatsApp Status (9:16)</option>
                  <option value="whatsapp">WhatsApp Bild (4:5)</option>
                  <option value="PDF">Druckfertiges PDF-Vorschauformat</option>
                </select>
              </div>

              {/* Gutschein-Code linking */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">4. Gutschein-Code einbinden (Optional)</label>
                <select
                  value={selectedVoucherCode}
                  onChange={(e) => {
                    setSelectedVoucherCode(e.target.value);
                    setGeneratedFlyer(true);
                  }}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-brand-blue font-mono select"
                >
                  <option value="">-- Keinen Code einbinden (Platzhalter zeigen) --</option>
                  {vouchers
                    .filter(v => ['aktiv', 'noch_nicht_aktiviert'].includes(v.voucherStatus))
                    .map(v => (
                      <option key={v.id} value={v.voucherCode}>
                        {v.voucherCode} ({v.referrerName})
                      </option>
                    ))
                  }
                </select>
              </div>

              {/* Personal text */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block">5. Eigener Zusatztext (Optional)</label>
                <textarea
                  rows={3}
                  value={customFlyerText}
                  onChange={(e) => {
                    setCustomFlyerText(e.target.value);
                    setGeneratedFlyer(true);
                  }}
                  placeholder="z. B. Unser Dankeschön für Ihr Vertrauen in München!"
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-brand-blue resize-none"
                />
              </div>

              {/* Action */}
              <button
                onClick={() => setGeneratedFlyer(true)}
                className="w-full bg-brand-dark text-white font-bold py-4 rounded-xl hover:bg-slate-800 transition-all cursor-pointer flex items-center justify-center gap-2 shadow-md"
              >
                <RefreshCw size={18} /> Flyer generieren
              </button>
            </div>
          </div>

          {/* Preview Container Right */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center space-y-6 overflow-x-auto w-full p-4 bg-slate-900/5 rounded-3xl min-h-[600px] relative">
            
            {/* Offline 1:1 Actual Resolution Render Layer for High-Fidelity Exports & Print */}
            <div 
              style={{
                position: 'fixed',
                left: '0px',
                top: '0px',
                width: cfg.width,
                height: cfg.height,
                overflow: 'hidden',
                pointerEvents: 'none',
                zIndex: -9999,
              }}
            >
              <div 
                ref={flyerRef}
                style={{
                  width: cfg.width,
                  height: cfg.height,
                  position: 'relative',
                  background: 'transparent',
                  borderRadius: '24px',
                  overflow: 'hidden'
                }}
              >
                <RenderFlyerView isPrint={false} />
              </div>
            </div>

            {generatedFlyer ? (
              <div className="w-full flex flex-col items-center">
                {(() => {
                  const activeV = vouchers.find(v => v.voucherCode === selectedVoucherCode) || (selectedVoucherCode ? null : {
                    kundenname: 'Max Mustermann',
                    referrerName: 'Max Mustermann',
                    kundenEmail: 'max@beispiel.de',
                    referrerEmail: 'max@beispiel.de',
                    kundenTelefon: '+49 176 1234567',
                    referrerPhone: '+49 176 1234567',
                    firmenname: 'Musterfirma GmbH',
                    referredCustomerName: 'Musterfirma GmbH',
                    kundentyp: 'Privatkunde',
                    cleaningType: 'Private Haushaltsreinigung',
                    adresse: 'Musterstraße 12, 80331 München',
                    validUntil: new Date(Date.now() + 90*24*60*60*1000).toISOString().split('T')[0],
                    voucherStatus: 'aktiv',
                    voucherType: flyerType === 'rabatt' ? '10% Rabatt im ersten Monat' : '1 Stunde Reinigung kostenlos'
                  } as Voucher);

                  const vName = activeV ? (activeV.kundenname || activeV.referrerName || 'Kunde') : 'Kunde';
                  const vCode = selectedVoucherCode || (activeV ? activeV.voucherCode : 'GESCHENK-TEMPLATE');
                  const vType = activeV ? activeV.voucherType : (flyerType === 'rabatt' ? '10% Rabatt im ersten Monat' : '1 Stunde Reinigung kostenlos');
                  const vPhone = activeV ? (activeV.kundenTelefon || activeV.referrerPhone || '') : '';
                  const vEmail = activeV ? (activeV.kundenEmail || activeV.referrerEmail || '') : '';

                  return (
                    <>
                      {/* Scaled Preview Wrapper for Admin Portal Layout styling */}
                      <div 
                        ref={previewContainerRef}
                        className="w-full flex items-center justify-center overflow-hidden py-4"
                        style={{
                          height: previewScale < 1 ? `calc(${parseInt(cfg.height)}px * ${previewScale} + 32px)` : 'auto'
                        }}
                      >
                        <div 
                          style={{
                            transform: `scale(${previewScale})`,
                            transformOrigin: 'top center',
                            width: cfg.width,
                            height: cfg.height,
                          }}
                          className="shrink-0 animate-fade-in"
                        >
                          <div ref={previewFlyerRef}>
                            <RenderFlyerView isPrint={false} />
                          </div>
                        </div>
                      </div>

                      {/* Actions Group: Primary Beautiful layout matching screen mockup & secondary helper tools */}
                      <div className="flex flex-col items-center space-y-4 w-full mt-8">
                        
                        {/* Two main premium buttons side-by-side */}
                        <div className="flex items-center gap-4 flex-wrap justify-center w-full">
                          <button
                            onClick={handleExportGutscheinPDF}
                            className="bg-[#2E558E] hover:bg-[#1E3E6F] text-white font-extrabold text-xs sm:text-sm px-8 py-4 rounded-xl flex items-center gap-2 cursor-pointer shadow-lg shadow-blue-500/10 transition-all duration-200 hover:-translate-y-0.5"
                            title="Gutschein als hochwertiges Premium-PDF herunterladen"
                          >
                            <Download size={16} /> DOWNLOAD PDF
                          </button>
                          
                          <button
                            onClick={() => setIsSendMenuOpen(true)}
                            className="bg-[#7B92F2] hover:bg-[#6077E2] text-white font-extrabold text-xs sm:text-sm px-8 py-4 rounded-xl flex items-center gap-2 cursor-pointer shadow-lg shadow-indigo-500/10 transition-all duration-200 hover:-translate-y-0.5"
                            title="Gutschein direkt an den Kunden senden"
                          >
                            <Send size={16} /> SEND AS GIFT
                          </button>
                        </div>

                        {/* Secondary outline controls */}
                        <div className="flex items-center gap-2.5 flex-wrap justify-center text-xs text-slate-500 pt-3 border-t border-slate-100 w-full max-w-md">
                          <button
                            onClick={handlePrintGutscheinFlyer}
                            className="bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold px-4 py-2.5 rounded-lg border border-slate-200/60 flex items-center gap-1.5 cursor-pointer transition-all"
                            title="Gutscheindatei an den Drucker senden"
                          >
                            <Printer size={13} /> Drucken
                          </button>
                          
                          <button
                            onClick={handleDownloadGutscheinImage}
                            className="bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold px-4 py-2.5 rounded-lg border border-slate-200/60 flex items-center gap-1.5 cursor-pointer transition-all"
                            title="Als PNG Bilddatei speichern"
                          >
                            <Download size={13} /> Bild herunterladen
                          </button>

                          {activeV && (
                            <button
                              onClick={() => handleEditVoucher(activeV)}
                              className="bg-slate-50 hover:bg-slate-100 text-slate-600 font-bold px-4 py-2.5 rounded-lg border border-slate-200/60 flex items-center gap-1.5 cursor-pointer transition-all"
                              title="Gutscheineinstellungen bearbeiten"
                            >
                              <Edit size={13} /> Gutschein bearbeiten
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Send Modal Dialog with Smooth Background Blur */}
                      {isSendMenuOpen && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-fade-in" id="send-modal">
                          <div className="bg-white rounded-[28px] border border-slate-100 shadow-2xl p-6 max-w-md w-full relative space-y-5 animate-scale-up text-left">
                            <button
                              onClick={() => setIsSendMenuOpen(false)}
                              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 bg-slate-50 hover:bg-slate-100 rounded-full transition-all cursor-pointer"
                            >
                              <X size={18} />
                            </button>

                            <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                              <div className="w-10 h-10 rounded-full bg-[#EAF4FF] flex items-center justify-center text-[#2D558E]">
                                <Send size={18} />
                              </div>
                              <div>
                                <h3 className="font-display font-extrabold text-slate-800 text-lg">Gutschein versenden</h3>
                                <p className="text-slate-500 text-xs">Wählen Sie den gewünschten Kanal, um den Gutschein an den Kunden zu übermitteln.</p>
                              </div>
                            </div>

                             <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 text-xs text-blue-700 space-y-1">
                              <p className="font-extrabold flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
                                <span className="inline-block w-2- h-2 rounded-full bg-blue-500 animate-pulse"></span>
                                Automatische Premium-Freigabe:
                              </p>
                              <p className="leading-relaxed">
                                Beim Klick auf <strong>WhatsApp</strong> oder <strong>E-Mail</strong> wird der Gutschein <strong>automatisch als hochwertiges Bild und PDF heruntergeladen</strong> und die hochauflösende Bilddatei in Ihre <strong>Zwischenablage kopiert</strong>, sodass Sie sie einfach mit <strong>Strg+V (Cmd+V)</strong> im Chat anhängen können!
                              </p>
                            </div>

                            <div className="space-y-3">
                              {/* WhatsApp Option */}
                              <button
                                onClick={async () => {
                                  // Trigger copy and automatic downloads concurrently
                                  copyGutscheinToClipboard();
                                  handleDownloadGutscheinImage();
                                  handleExportGutscheinPDF();
                                  
                                  const msg = `Hallo ${vName}, hier ist Ihr exklusiver Gutschein von Criattus Cleaner! Code: ${vCode}. Sie können diesen Gutschein bei Ihrem nächsten Reinigungstermin einlösen. Ihr Criattus Cleaner Web-Team.`;
                                  const cleanPhone = vPhone.replace(/[^0-9+]/g, '');
                                  const url = `https://api.whatsapp.com/send?phone=${encodeURIComponent(cleanPhone)}&text=${encodeURIComponent(msg)}`;
                                  window.open(url, '_blank');
                                }}
                                className="w-full flex items-center justify-between p-4 bg-[#F2FBF4] hover:bg-[#E5F7E9] border border-[#25D366]/15 rounded-2xl transition-all cursor-pointer group"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-9 h-9 bg-[#25D366] text-white rounded-full flex items-center justify-center font-bold text-xs shadow-sm">
                                    WA
                                  </div>
                                  <div className="text-left">
                                    <span className="font-bold text-slate-800 text-sm block leading-none">WhatsApp</span>
                                    <span className="text-slate-500 text-[11px] block mt-1">{vPhone || "Keine Telefonnummer hinterlegt"}</span>
                                  </div>
                                </div>
                                <ArrowRight size={15} className="text-slate-400 group-hover:text-[#25D366] group-hover:translate-x-1 transition-all" />
                              </button>

                              {/* Email Option */}
                              <button
                                onClick={async () => {
                                  // Trigger copy and automatic downloads concurrently
                                  copyGutscheinToClipboard();
                                  handleDownloadGutscheinImage();
                                  handleExportGutscheinPDF();

                                  const subject = `Ihr exklusiver Gutschein von Criattus Cleaner`;
                                  const body = `Hallo ${vName},

vielen Dank für Ihr Vertrauen in Criattus Cleaner!

Hier ist Ihr persönlicher Gutschein:
Code: ${vCode}
Gutschein-Typ: ${vType}

Im Anhang (automatisch heruntergeladen) finden Sie Ihr Premium-Material als Bild und PDF.

Wir freuen uns auf Ihren nächsten Reinigungstermin!

Mit freundlichen Grüßen,
Ihr Criattus Cleaner Team`;
                                  const url = `mailto:${vEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
                                  window.open(url, '_self');
                                }}
                                className="w-full flex items-center justify-between p-4 bg-[#F5F8FF] hover:bg-[#EAF0FF] border border-[#2D558E]/15 rounded-2xl transition-all cursor-pointer group"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-9 h-9 bg-[#2E558E] text-white rounded-full flex items-center justify-center">
                                    <Mail size={15} />
                                  </div>
                                  <div className="text-left">
                                    <span className="font-bold text-slate-800 text-sm block leading-none">Per E-Mail senden</span>
                                    <span className="text-slate-500 text-[11px] block mt-1">{vEmail || "Keine E-Mail-Adresse hinterlegt"}</span>
                                  </div>
                                </div>
                                <ArrowRight size={15} className="text-slate-400 group-hover:text-[#2E558E] group-hover:translate-x-1 transition-all" />
                              </button>

                              {/* Copy Code Option */}
                              <button
                                onClick={() => {
                                  const txt = `Criattus Cleaner Gutschein-Code: ${vCode} (${vType})`;
                                  navigator.clipboard.writeText(txt);
                                  setCopiedCode(vCode);
                                  setTimeout(() => setCopiedCode(null), 2000);
                                }}
                                className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 border border-slate-200/50 rounded-2xl transition-all cursor-pointer group"
                              >
                                <div className="flex items-center gap-3">
                                  <div className="w-9 h-9 bg-slate-200 text-slate-700 rounded-full flex items-center justify-center">
                                    {copiedCode === vCode ? <Check size={15} className="text-emerald-600" /> : <Copy size={15} />}
                                  </div>
                                  <div className="text-left">
                                    <span className="font-bold text-slate-800 text-sm block leading-none">
                                      {copiedCode === vCode ? "Code kopiert!" : "Code in Zwischenablage kopieren"}
                                    </span>
                                    <span className="text-slate-500 text-[11px] block mt-1">Code: {vCode}</span>
                                  </div>
                                </div>
                                <ArrowRight size={15} className="text-slate-400 group-hover:translate-x-1 transition-all" />
                              </button>
                            </div>

                            <button
                              onClick={() => setIsSendMenuOpen(false)}
                              className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm rounded-xl cursor-pointer transition-all"
                            >
                              Schließen
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            ) : (
              <div className="p-16 border-2 border-dashed border-slate-200 rounded-3xl text-center space-y-4 max-w-md my-12 print-hidden no-print">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
                  <FileText size={28} />
                </div>
                <h4 className="font-bold text-slate-800 text-lg">Kein Flyer generiert</h4>
                <p className="text-slate-500 text-sm">
                  Wählen Sie die Einstellungen links aus und klicken Sie auf **"Flyer generieren"**, um ein druckfertiges Werbematerial zu erstellen.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CREATE GUTSCHEIN MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto animate-in fade-in duration-300">
          <div className="bg-white rounded-[2rem] shadow-2xl border border-slate-100 w-full max-w-2xl overflow-hidden my-8 animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
                  <Gift size={20} />
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-xl text-slate-900">Neuen Gutschein erstellen</h3>
                  <p className="text-slate-500 text-xs">Füllen Sie das Formular aus, um einen einzigartigen Code zu erstellen.</p>
                </div>
              </div>
              <button 
                onClick={() => setIsCreateModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition-all cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {modalError && (
              <div className="mx-8 mt-4 p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs font-bold flex items-center gap-2">
                <AlertCircle size={16} className="shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            {/* Modal Form */}
            <form onSubmit={handleCreateVoucher} className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Allgemeiner Gutschein Switch */}
                <div className="col-span-1 md:col-span-2 bg-amber-50/50 border border-amber-200/50 rounded-2xl p-4 flex items-start gap-3.5 shadow-sm">
                  <div className="flex items-center h-5">
                    <input
                      id="isGeneralVoucher"
                      type="checkbox"
                      checked={formData.isGeneralVoucher || false}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setFormData(prev => ({
                          ...prev,
                          isGeneralVoucher: checked,
                          // If general, we clear/set client fields
                          kundenname: checked ? 'Allgemeiner Gutschein' : '',
                          kundenEmail: '',
                          kundenTelefon: '',
                          firmenname: '',
                          adresse: '',
                          customerId: null,
                          referrerName: checked ? 'Allgemeiner Gutschein' : '',
                          referrerEmail: '',
                          referrerPhone: '',
                          referredCustomerName: '',
                        }));
                        if (checked) {
                          setClientSearch('');
                        }
                      }}
                      className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 w-4.5 h-4.5 cursor-pointer accent-amber-600"
                    />
                  </div>
                  <div className="text-left">
                    <label htmlFor="isGeneralVoucher" className="text-xs font-black text-amber-800 uppercase tracking-wider block cursor-pointer select-none flex items-center gap-1.5">
                      <Gift size={14} className="text-amber-500" /> Allgemeiner Gutschein (Keine Kundendaten nötig)
                    </label>
                    <p className="text-amber-700/80 text-[11px] font-medium leading-relaxed mt-1">
                      Aktivieren Sie diese Option, um einen ungebundenen, allgemeinen Gutschein zu erstellen. Sie müssen keine E-Mail oder Daten eingeben. Der Code bleibt universell gültig.
                    </p>
                  </div>
                </div>

                {!formData.isGeneralVoucher && (
                  <>
                    {/* 1. Bestehenden Kunden auswählen */}
                    <div className="space-y-2 col-span-1 md:col-span-2 relative">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Bestehenden Kunden auswählen</label>
                      <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                          type="text"
                          placeholder="Kunden suchen nach Name, Firma, E-Mail oder Telefonnummer..."
                          value={clientSearch}
                          onChange={(e) => {
                            setClientSearch(e.target.value);
                            setShowCreateClientDropdown(true);
                          }}
                          onFocus={() => setShowCreateClientDropdown(true)}
                          onBlur={() => setTimeout(() => setShowCreateClientDropdown(false), 250)}
                          className="w-full bg-slate-50 border-none rounded-xl pl-11 pr-4 py-3.5 text-sm text-slate-800 focus:ring-2 focus:ring-brand-blue outline-none transition-all font-semibold"
                        />
                      </div>

                      {showCreateClientDropdown && (
                        <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-2xl shadow-2xl max-h-56 overflow-y-auto z-50 divide-y divide-slate-100">
                          {/* Option for manual customer select */}
                          <button
                            type="button"
                            onMouseDown={() => {
                              setFormData(prev => ({
                                ...prev,
                                customerId: null,
                                kundenname: '',
                                kundenEmail: '',
                                kundenTelefon: '',
                                firmenname: '',
                                kundentyp: 'Privatkunde',
                                adresse: '',
                                referrerName: '',
                                referrerEmail: '',
                                referrerPhone: '',
                                referredCustomerName: '',
                                cleaningType: 'Private Haushaltsreinigung'
                              }));
                              setClientSearch('');
                              setShowCreateClientDropdown(false);
                              setSaveToClients(false);
                            }}
                            className="w-full text-left p-3.5 hover:bg-slate-50 transition-all flex items-center gap-3 text-blue-600 font-bold border-b border-dashed border-slate-100 cursor-pointer"
                          >
                            <Plus size={16} />
                            <span>Neuen Kunden manuell eingeben</span>
                          </button>

                          {clients.filter(c => {
                            const q = clientSearch.toLowerCase().trim();
                            if (!q) return true;
                            return (
                              (c.name || '').toLowerCase().includes(q) ||
                              (c.company_name || c.firmenname || '').toLowerCase().includes(q) ||
                              (c.email || '').toLowerCase().includes(q) ||
                              (c.phone || '').toLowerCase().includes(q) ||
                              (c.client_type || c.kundentyp || '').toLowerCase().includes(q) ||
                              (c.address || '').toLowerCase().includes(q)
                            );
                          }).length === 0 ? (
                            <div className="p-4 text-center text-xs text-slate-400 font-semibold">Keine Übereinstimmung gefunden</div>
                          ) : (
                            clients
                              .filter(c => {
                                const q = clientSearch.toLowerCase().trim();
                                if (!q) return true;
                                return (
                                  (c.name || '').toLowerCase().includes(q) ||
                                  (c.company_name || c.firmenname || '').toLowerCase().includes(q) ||
                                  (c.email || '').toLowerCase().includes(q) ||
                                  (c.phone || '').toLowerCase().includes(q) ||
                                  (c.client_type || c.kundentyp || '').toLowerCase().includes(q) ||
                                  (c.address || '').toLowerCase().includes(q)
                                );
                              })
                              .map(c => {
                                const clientTypeLabel = c.client_type === 'private' ? 'Privatkunde' : c.client_type === 'commercial' ? 'Firmenkunde' : c.client_type || 'Kunde';
                                return (
                                  <button
                                    key={c.id}
                                    type="button"
                                    onMouseDown={() => {
                                      setFormData(prev => ({
                                        ...prev,
                                        customerId: c.id,
                                        kundenname: c.name || '',
                                        referrerName: c.name || '',
                                        kundenEmail: c.email || '',
                                        referrerEmail: c.email || '',
                                        kundenTelefon: c.phone || '',
                                        referrerPhone: c.phone || '',
                                        firmenname: c.company_name || c.firmenname || '',
                                        referredCustomerName: c.company_name || c.firmenname || '',
                                        kundentyp: c.client_type === 'private' ? 'Privatkunde' : c.client_type === 'commercial' ? 'Büro' : (c.client_type || 'Privatkunde'),
                                        cleaningType: c.client_type || 'Private Haushaltsreinigung',
                                        adresse: c.address || ''
                                      }));
                                      setClientSearch(c.name || '');
                                      setShowCreateClientDropdown(false);
                                      setSaveToClients(false);
                                    }}
                                    className="w-full text-left p-4 hover:bg-slate-50 transition-all flex flex-col gap-1 cursor-pointer"
                                  >
                                    <div className="flex justify-between items-center">
                                      <span className="font-extrabold text-slate-800 text-sm">{c.name}</span>
                                      <span className="text-[10px] bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">{clientTypeLabel}</span>
                                    </div>
                                    {(c.company_name || c.firmenname) && (
                                      <span className="text-xs font-bold text-slate-600">{c.company_name || c.firmenname}</span>
                                    )}
                                    <div className="text-[11px] text-slate-500 font-medium flex flex-wrap gap-x-3 gap-y-1 mt-1">
                                      {c.email && <span className="flex items-center gap-1">✉ {c.email}</span>}
                                      {c.phone && <span className="flex items-center gap-1">☏ {c.phone}</span>}
                                      {c.address && <span className="flex items-center gap-1 truncate max-w-[280px]">📍 {c.address}</span>}
                                    </div>
                                  </button>
                                );
                              })
                          )}
                        </div>
                      )}
                    </div>
                  </>
                )}
                
                {/* 2. Gutschein-Typ */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Gutschein-Typ</label>
                  <select
                    value={formData.voucherType}
                    onChange={(e) => setFormData(prev => ({ ...prev, voucherType: e.target.value as any }))}
                    className="w-full bg-slate-50 border-none rounded-xl px-4 py-3.5 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-brand-blue"
                  >
                    <option value="1 Stunde Reinigung kostenlos">1 Stunde Reinigung kostenlos</option>
                    <option value="10% Rabatt im ersten Monat">10% Rabatt im ersten Monat</option>
                  </select>
                </div>

                {/* 3. Gutschein-Code */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Gutschein-Code</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      required
                      readOnly
                      value={formData.voucherCode}
                      className="flex-1 bg-slate-100 border-none rounded-xl px-4 py-3.5 text-sm font-mono tracking-wider font-bold text-slate-900 text-center outline-none"
                    />
                    <button
                      type="button"
                      onClick={regenerateFormCode}
                      className="bg-slate-900 text-white p-3.5 rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center shrink-0"
                      title="Code neu generieren"
                    >
                      <RefreshCw size={16} />
                    </button>
                  </div>
                </div>

                {!formData.isGeneralVoucher && (
                  <>
                    {/* 4. Kundenname */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Kundenname (Vollständiger Name) *</label>
                      <input
                        type="text"
                        value={formData.kundenname || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, kundenname: e.target.value, referrerName: e.target.value }))}
                        placeholder="z. B. Max Mustermann"
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3.5 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-brand-blue font-bold"
                      />
                    </div>

                    {/* 5. Kunden-E-Mail */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Kunden-E-Mail</label>
                      <input
                        type="text"
                        value={formData.kundenEmail || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, kundenEmail: e.target.value, referrerEmail: e.target.value }))}
                        placeholder="z. B. max@beispiel.de"
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3.5 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>

                    {/* 6. Kundentelefon */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Kundentelefon</label>
                      <input
                        type="text"
                        value={formData.kundenTelefon || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, kundenTelefon: e.target.value, referrerPhone: e.target.value }))}
                        placeholder="z. B. +49 176 1234567"
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3.5 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>

                    {/* 7. Firmenname */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Firmenname (Optional)</label>
                      <input
                        type="text"
                        value={formData.firmenname || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, firmenname: e.target.value, referredCustomerName: e.target.value }))}
                        placeholder="z. B. Musterfirma GmbH"
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3.5 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>

                    {/* 8. Kundentyp */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Kundentyp *</label>
                      <select
                        value={formData.kundentyp || 'Privatkunde'}
                        onChange={(e) => setFormData(prev => ({ ...prev, kundentyp: e.target.value, cleaningType: e.target.value }))}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3.5 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-brand-blue"
                      >
                        {KUNDEN_TYPEN.map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>

                    {/* 9. Adresse / Objektadresse */}
                    <div className="space-y-2 col-span-1 md:col-span-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Adresse / Objektadresse</label>
                      <input
                        type="text"
                        value={formData.adresse || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, adresse: e.target.value }))}
                        placeholder="z. B. Musterstraße 12, 80331 München"
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3.5 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>

                    {/* 9b. Option: Diesen Kunden auch im Kundenbereich speichern */}
                    {!formData.customerId && (
                      <div className="col-span-1 md:col-span-2 py-1">
                        <label className="flex items-center gap-2.5 cursor-pointer group select-none">
                          <input
                            type="checkbox"
                            checked={saveToClients}
                            onChange={(e) => setSaveToClients(e.target.checked)}
                            className="rounded text-blue-600 focus:ring-blue-500 border-slate-300 w-4 h-4 transition-all"
                          />
                          <span className="text-sm font-bold text-slate-700 group-hover:text-slate-900 transition-colors">
                            Diesen Kunden auch im Kundenbereich speichern (CRM)
                          </span>
                        </label>
                      </div>
                    )}
                  </>
                )}

                {/* 10. Status */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Status *</label>
                  <select
                    value={formData.voucherStatus}
                    onChange={(e) => setFormData(prev => ({ ...prev, voucherStatus: e.target.value as any }))}
                    className="w-full bg-slate-50 border-none rounded-xl px-4 py-3.5 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-brand-blue"
                  >
                    <option value="aktiv">Aktiv</option>
                    <option value="noch_nicht_aktiviert">Noch nicht aktiviert</option>
                    <option value="benutzt">Benutzt</option>
                    <option value="abgelaufen">Abgelaufen</option>
                    <option value="storniert">Storniert</option>
                  </select>
                </div>

                {/* 11. Gültig bis */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Gültig bis *</label>
                  <input
                    type="date"
                    required
                    value={formData.validUntil}
                    onChange={(e) => setFormData(prev => ({ ...prev, validUntil: e.target.value }))}
                    className="w-full bg-slate-50 border-none rounded-xl px-4 py-3.5 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-brand-blue font-bold"
                  />
                </div>

              </div>

              {/* 12. Notizen / Interne Vermerke */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Notizen / interne Vermerke</label>
                <textarea
                  rows={3}
                  value={formData.notes || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Notizen zur Vermittlung, Bonusaktionen, o. Ä."
                  className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-brand-blue resize-none"
                />
              </div>

              {/* 13. Buttons: Abbrechen / Gutschein speichern */}
              <div className="pt-6 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 py-3.5 px-6 rounded-xl text-sm font-bold transition-all cursor-pointer"
                >
                  Abbrechen
                </button>
                <button
                  type="submit"
                  className="bg-brand-blue hover:bg-blue-600 text-white py-3.5 px-8 rounded-xl text-sm font-bold transition-all flex items-center gap-2 cursor-pointer shadow-md shadow-blue-500/10"
                >
                  <Check size={18} /> Gutschein speichern
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
            {/* EDIT GUTSCHEIN MODAL */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto animate-in fade-in duration-300">
          <div className="bg-white rounded-[2rem] shadow-2xl border border-slate-100 w-full max-w-2xl overflow-hidden my-8 animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-100 text-amber-600 rounded-xl flex items-center justify-center">
                  <Edit size={20} />
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-xl text-slate-900">Gutschein bearbeiten</h3>
                  <p className="text-slate-500 text-xs">Code: <span className="font-mono font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">{selectedVoucher?.voucherCode}</span></p>
                </div>
              </div>
              <button 
                onClick={() => setIsEditModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition-all cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {modalError && (
              <div className="mx-8 mt-4 p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs font-bold flex items-center gap-2">
                <AlertCircle size={16} className="shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            {/* Modal Form */}
            <form onSubmit={handleUpdateVoucher} className="p-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Allgemeiner Gutschein Switch */}
                <div className="col-span-1 md:col-span-2 bg-amber-50/50 border border-amber-200/50 rounded-2xl p-4 flex items-start gap-3.5 shadow-sm">
                  <div className="flex items-center h-5">
                    <input
                      id="isGeneralVoucher"
                      type="checkbox"
                      checked={formData.isGeneralVoucher || false}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setFormData(prev => ({
                          ...prev,
                          isGeneralVoucher: checked,
                          // If general, we clear/set client fields
                          kundenname: checked ? 'Allgemeiner Gutschein' : '',
                          kundenEmail: '',
                          kundenTelefon: '',
                          firmenname: '',
                          adresse: '',
                          customerId: null,
                          referrerName: checked ? 'Allgemeiner Gutschein' : '',
                          referrerEmail: '',
                          referrerPhone: '',
                          referredCustomerName: '',
                        }));
                        if (checked) {
                          setEditClientSearch('');
                        }
                      }}
                      className="rounded border-slate-300 text-amber-600 focus:ring-amber-500 w-4.5 h-4.5 cursor-pointer accent-amber-600"
                    />
                  </div>
                  <div className="text-left">
                    <label htmlFor="isGeneralVoucher" className="text-xs font-black text-amber-800 uppercase tracking-wider block cursor-pointer select-none flex items-center gap-1.5">
                      <Gift size={14} className="text-amber-500" /> Allgemeiner Gutschein (Keine Kundendaten nötig)
                    </label>
                    <p className="text-amber-700/80 text-[11px] font-medium leading-relaxed mt-1">
                      Aktivieren Sie diese Option, um einen ungebundenen, allgemeinen Gutschein zu erstellen. Sie müssen keine E-Mail oder Daten eingeben. Der Code bleibt universell gültig.
                    </p>
                  </div>
                </div>

                {!formData.isGeneralVoucher && (
                  <>
                    {/* 1. Bestehenden Kunden auswählen */}
                    <div className="space-y-2 col-span-1 md:col-span-2 relative">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Bestehenden Kunden auswählen</label>
                      <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                          type="text"
                          placeholder="Bestandskunde nach Name, E-Mail oder Firma suchen..."
                          value={editClientSearch}
                          onChange={(e) => {
                            setEditClientSearch(e.target.value);
                            setShowEditClientDropdown(true);
                          }}
                          onFocus={() => setShowEditClientDropdown(true)}
                          onBlur={() => setTimeout(() => setShowEditClientDropdown(false), 250)}
                          className="w-full bg-slate-50 border-none rounded-xl pl-11 pr-4 py-3.5 text-sm text-slate-800 focus:ring-2 focus:ring-brand-blue outline-none transition-all font-semibold"
                        />
                      </div>

                      {showEditClientDropdown && (
                        <div className="absolute left-0 right-0 mt-1 bg-white border border-slate-200 rounded-2xl shadow-2xl max-h-56 overflow-y-auto z-50 divide-y divide-slate-100">
                          {/* Option to clear client association & enter manually */}
                          <button
                            type="button"
                            onMouseDown={() => {
                              setFormData(prev => ({
                                ...prev,
                                customerId: null
                              }));
                              setEditClientSearch('');
                              setShowEditClientDropdown(false);
                              setSaveToClients(false);
                            }}
                            className="w-full text-left p-3.5 hover:bg-slate-50 transition-all flex items-center gap-3 text-blue-600 font-bold border-b border-dashed border-slate-100 cursor-pointer"
                          >
                            <Plus size={16} />
                            <span>Kundenvereinigung aufheben (Manuell eingeben)</span>
                          </button>

                          {clients.filter(c => {
                            const q = editClientSearch.toLowerCase().trim();
                            if (!q) return true;
                            return (
                              (c.name || '').toLowerCase().includes(q) ||
                              (c.company_name || c.firmenname || '').toLowerCase().includes(q) ||
                              (c.email || '').toLowerCase().includes(q) ||
                              (c.phone || '').toLowerCase().includes(q) ||
                              (c.client_type || c.kundentyp || '').toLowerCase().includes(q) ||
                              (c.address || '').toLowerCase().includes(q)
                            );
                          }).length === 0 ? (
                            <div className="p-4 text-center text-xs text-slate-400 font-semibold">Keine Übereinstimmung gefunden</div>
                          ) : (
                            clients
                              .filter(c => {
                                const q = editClientSearch.toLowerCase().trim();
                                if (!q) return true;
                                return (
                                  (c.name || '').toLowerCase().includes(q) ||
                                  (c.company_name || c.firmenname || '').toLowerCase().includes(q) ||
                                  (c.email || '').toLowerCase().includes(q) ||
                                  (c.phone || '').toLowerCase().includes(q) ||
                                  (c.client_type || c.kundentyp || '').toLowerCase().includes(q) ||
                                  (c.address || '').toLowerCase().includes(q)
                                );
                              })
                              .map(c => {
                                const clientTypeLabel = c.client_type === 'private' ? 'Privatkunde' : c.client_type === 'commercial' ? 'Firmenkunde' : c.client_type || 'Kunde';
                                return (
                                  <button
                                    key={c.id}
                                    type="button"
                                    onMouseDown={() => {
                                      setFormData(prev => ({
                                        ...prev,
                                        customerId: c.id,
                                        kundenname: c.name || '',
                                        referrerName: c.name || '',
                                        kundenEmail: c.email || '',
                                        referrerEmail: c.email || '',
                                        kundenTelefon: c.phone || '',
                                        referrerPhone: c.phone || '',
                                        firmenname: c.company_name || c.firmenname || '',
                                        referredCustomerName: c.company_name || c.firmenname || '',
                                        kundentyp: c.client_type === 'private' ? 'Privatkunde' : c.client_type === 'commercial' ? 'Büro' : (c.client_type || 'Privatkunde'),
                                        cleaningType: c.client_type || 'Private Haushaltsreinigung',
                                        adresse: c.address || ''
                                      }));
                                      setEditClientSearch(c.name || '');
                                      setShowEditClientDropdown(false);
                                    }}
                                    className="w-full text-left p-4 hover:bg-slate-50 transition-all flex flex-col gap-1 cursor-pointer"
                                  >
                                    <div className="flex justify-between items-center">
                                      <span className="font-extrabold text-slate-800 text-sm">{c.name}</span>
                                      <span className="text-[10px] bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider">{clientTypeLabel}</span>
                                    </div>
                                    {(c.company_name || c.firmenname) && (
                                      <span className="text-xs font-bold text-slate-600">{c.company_name || c.firmenname}</span>
                                    )}
                                    <div className="text-[11px] text-slate-500 font-medium flex flex-wrap gap-x-3 gap-y-1 mt-1">
                                      {c.email && <span className="flex items-center gap-1">✉ {c.email}</span>}
                                      {c.phone && <span className="flex items-center gap-1">☏ {c.phone}</span>}
                                      {c.address && <span className="flex items-center gap-1 truncate max-w-[280px]">📍 {c.address}</span>}
                                    </div>
                                  </button>
                                );
                              })
                          )}
                        </div>
                      )}
                    </div>
                  </>
                )}
                
                {/* 2. Gutschein-Typ */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Gutschein-Typ</label>
                  <select
                    value={formData.voucherType}
                    onChange={(e) => setFormData(prev => ({ ...prev, voucherType: e.target.value as any }))}
                    className="w-full bg-slate-50 border-none rounded-xl px-4 py-3.5 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-brand-blue"
                  >
                    <option value="1 Stunde Reinigung kostenlos">1 Stunde Reinigung kostenlos</option>
                    <option value="10% Rabatt im ersten Monat">10% Rabatt im ersten Monat</option>
                  </select>
                </div>

                {/* 3. Gutschein-Code */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Gutschein-Code</label>
                  <input
                    type="text"
                    readOnly
                    disabled
                    value={formData.voucherCode}
                    className="w-full bg-slate-100 border-none rounded-xl px-4 py-3.5 text-sm font-mono tracking-wider font-bold text-slate-500 text-center outline-none"
                  />
                </div>

                {!formData.isGeneralVoucher && (
                  <>
                    {/* 4. Kundenname */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Kundenname (Vollständiger Name) *</label>
                      <input
                        type="text"
                        value={formData.kundenname || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, kundenname: e.target.value, referrerName: e.target.value }))}
                        placeholder="z. B. Max Mustermann"
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3.5 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-brand-blue font-bold"
                      />
                    </div>

                    {/* 5. E-Mail */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Kunden-E-Mail</label>
                      <input
                        type="text"
                        value={formData.kundenEmail || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, kundenEmail: e.target.value, referrerEmail: e.target.value }))}
                        placeholder="z. B. max@beispiel.de"
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3.5 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>

                    {/* 6. Telefon */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Kundentelefon</label>
                      <input
                        type="text"
                        value={formData.kundenTelefon || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, kundenTelefon: e.target.value, referrerPhone: e.target.value }))}
                        placeholder="z. B. +49 176 1234567"
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3.5 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>

                    {/* 7. Firmenname */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Firmenname (Optional)</label>
                      <input
                        type="text"
                        value={formData.firmenname || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, firmenname: e.target.value, referredCustomerName: e.target.value }))}
                        placeholder="z. B. Musterfirma GmbH"
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3.5 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>

                    {/* 8. Kundentyp */}
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Kundentyp *</label>
                      <select
                        value={formData.kundentyp || 'Privatkunde'}
                        onChange={(e) => setFormData(prev => ({ ...prev, kundentyp: e.target.value, cleaningType: e.target.value }))}
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3.5 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-brand-blue"
                      >
                        {KUNDEN_TYPEN.map(type => (
                          <option key={type} value={type}>{type}</option>
                        ))}
                      </select>
                    </div>

                    {/* 9. Adresse / Objektadresse */}
                    <div className="space-y-2 col-span-1 md:col-span-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Adresse / Objektadresse</label>
                      <input
                        type="text"
                        value={formData.adresse || ''}
                        onChange={(e) => setFormData(prev => ({ ...prev, adresse: e.target.value }))}
                        placeholder="z. B. Musterstraße 12, 80331 München"
                        className="w-full bg-slate-50 border-none rounded-xl px-4 py-3.5 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-brand-blue"
                      />
                    </div>
                  </>
                )}

                {/* 10. Status */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Status *</label>
                  <select
                    value={formData.voucherStatus}
                    onChange={(e) => setFormData(prev => ({ ...prev, voucherStatus: e.target.value as any }))}
                    className="w-full bg-slate-50 border-none rounded-xl px-4 py-3.5 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-brand-blue"
                  >
                    <option value="aktiv">Aktiv</option>
                    <option value="noch_nicht_aktiviert">Noch nicht aktiviert</option>
                    <option value="benutzt">Benutzt</option>
                    <option value="abgelaufen">Abgelaufen</option>
                    <option value="storniert">Storniert</option>
                  </select>
                </div>

                {/* 11. Gültig bis */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Gültig bis *</label>
                  <input
                    type="date"
                    required
                    value={formData.validUntil}
                    onChange={(e) => setFormData(prev => ({ ...prev, validUntil: e.target.value }))}
                    className="w-full bg-slate-50 border-none rounded-xl px-4 py-3.5 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-brand-blue font-bold"
                  />
                </div>

              </div>

              {/* 12. Notizen / Interne Vermerke */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">Notizen / interne Vermerke</label>
                <textarea
                  rows={3}
                  value={formData.notes || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Notizen zur Vermittlung, Bonusaktionen, o. Ä."
                  className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-brand-blue resize-none"
                />
              </div>

              {/* 13. Buttons: Abbrechen / Gutschein speichern */}
              <div className="pt-6 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 py-3.5 px-6 rounded-xl text-sm font-bold transition-all cursor-pointer"
                >
                  Abbrechen
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white py-3.5 px-8 rounded-xl text-sm font-bold transition-all flex items-center gap-2 cursor-pointer shadow-md shadow-blue-500/10"
                >
                  <Check size={18} /> Änderungen speichern
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW GUTSCHEIN MODAL */}
      {isViewModalOpen && selectedVoucher && (
        <div className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 overflow-y-auto animate-in fade-in duration-300">
          <div className="bg-white rounded-[2rem] shadow-2xl border border-slate-100 w-full max-w-xl overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
                  <Gift size={20} />
                </div>
                <div>
                  <h3 className="font-display font-extrabold text-xl text-slate-900">Gutschein-Details</h3>
                  <p className="text-slate-500 text-xs">Exklusive Kunden-Aktion</p>
                </div>
              </div>
              <button 
                onClick={() => setIsViewModalOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-900 rounded-xl hover:bg-slate-100 transition-all cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Details Grid */}
            <div className="p-8 space-y-6">
              
              {/* Visual Ticket Header */}
              <div className="bg-slate-900 text-white p-6 rounded-2xl relative overflow-hidden flex flex-col items-center justify-center text-center space-y-3 shadow-lg">
                <div className="absolute top-0 right-0 w-24 h-24 bg-radial from-blue-600/40 to-transparent -z-0 rounded-full blur-xl" />
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">{selectedVoucher.voucherType}</span>
                <span className="font-mono text-2xl font-black bg-white/10 px-6 py-2 rounded-xl text-white tracking-widest border border-white/5 select-all">
                  {selectedVoucher.voucherCode}
                </span>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(selectedVoucher.voucherStatus)}`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  Status: {getStatusLabelStr(selectedVoucher.voucherStatus)}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-sm">
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Kundenname</span>
                  <span className="text-slate-900 font-bold block text-base mt-0.5">{selectedVoucher.kundenname || selectedVoucher.referrerName || '-'}</span>
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Kundentyp</span>
                  <span className="text-slate-900 font-semibold block text-base mt-0.5">{selectedVoucher.kundentyp || selectedVoucher.cleaningType || 'Privatkunde'}</span>
                </div>

                <div className="pt-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Firmenname</span>
                  <span className="text-slate-700 font-medium block mt-1">{selectedVoucher.firmenname || selectedVoucher.referredCustomerName || '-'}</span>
                </div>
                <div className="pt-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Gültig bis</span>
                  <span className="text-slate-700 font-mono font-bold block mt-1">
                    {selectedVoucher.validUntil ? selectedVoucher.validUntil.split('-').reverse().join('.') : 'Unbegrenzt'}
                  </span>
                </div>

                <div className="pt-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Kunden-E-Mail</span>
                  <span className="text-slate-700 font-medium block mt-1">{selectedVoucher.kundenEmail || selectedVoucher.referrerEmail || '-'}</span>
                </div>
                <div className="pt-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Kundentelefon</span>
                  <span className="text-slate-700 font-medium block mt-1">{selectedVoucher.kundenTelefon || selectedVoucher.referrerPhone || '-'}</span>
                </div>

                <div className="pt-2 col-span-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Adresse / Objektadresse</span>
                  <span className="text-slate-700 font-semibold block mt-1 bg-slate-50 px-3 py-2 rounded-lg border border-slate-100">{selectedVoucher.adresse || 'Keine Adresse hinterlegt'}</span>
                </div>
              </div>

              {selectedVoucher.notes && (
                <div className="pt-4 border-t border-slate-100">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Interne Notizen</span>
                  <p className="text-slate-600 bg-slate-50 p-4 rounded-xl text-xs mt-1.5 leading-relaxed font-semibold">
                    {selectedVoucher.notes}
                  </p>
                </div>
              )}

              {/* Close Footer */}
              <div className="pt-6 border-t border-slate-100 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setIsViewModalOpen(false)}
                  className="bg-slate-900 hover:bg-slate-800 text-white py-3 px-6 rounded-xl text-sm font-bold transition-all cursor-pointer shadow-md"
                >
                  Schließen
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
