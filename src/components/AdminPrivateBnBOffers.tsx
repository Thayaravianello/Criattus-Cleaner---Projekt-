import React, { useState, useEffect, useRef } from 'react';
import { 
  FileText, Plus, Search, Trash2, Edit2, Download, X, File, CheckCircle, 
  Loader2, Info, Sparkles, Copy, Calendar, Bookmark, Eye, Mail
} from 'lucide-react';
import { fetchAPI } from '../lib/api';
import { jsPDF } from 'jspdf';
import { COMPANY_INFO } from '../constants';

interface Client {
  id: string;
  name: string;
  email: string;
  company_name?: string;
  address?: string;
  phone?: string;
  zip_code?: string;
  city?: string;
}

interface PrivateOffer {
  id?: string;
  offerNumber?: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  contactPerson?: string;
  customerPhone?: string;
  customerAddress?: string;
  customerType: string; // Privatkunde, Ferienwohnung, Airbnb, B&B / BnB, Haus, Wohnung, Sonstiges
  
  objectAddress: string;
  roomsCount?: number;
  bathroomsCount?: number;
  areaSqm?: number;
  averageGuestsCount?: number;
  frequency: string; // Einmalig, Wöchentlich, Mehrmals pro Woche, Nach jedem Gästewechsel, Monatlich, Nach Vereinbarung
  
  selectedServices: string[];
  
  hourlyRateNet: number;
  vatRate: number; // usually 19
  vatAmount: number;
  hourlyRateGross: number;
  estimatedHours: number;
  estimatedTotalNet: number;
  estimatedTotalGross: number;
  
  issueDate: string;
  validUntil: string;
  notes?: string;
  specialConditions?: string;
  preferredHours?: string;
  accessInfo?: string;
  
  pdfUrl?: string;
  pdfPath?: string;
  status: string; // Entwurf, Erstellt, Gesendet, Angenommen, Abgelehnt, Abgelaufen
  showHoursSimulation?: boolean;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: string;

  // New flexible structures
  offerStructure?: string; // 'einzel' | 'mehrere' | 'stunden'
  unitsCountString?: string;
  propertyType?: string;
  onDemandCheckbox?: boolean;
  billingType?: string;
  estimatedDurationString?: string;
  showObjectDataPdf?: string;
  unitsBindingPdf?: string;
  monthlyBilling?: boolean;
  photoProtocol?: boolean;
  materialIncluded?: boolean;
  accessCodeOption?: string;
}

const AVAILABLE_SERVICES = [
  "Grundreinigung",
  "Unterhaltsreinigung",
  "Gästewechsel-Reinigung",
  "Badreinigung",
  "Küchenreinigung",
  "Bodenreinigung",
  "Staubsaugen",
  "Wischen",
  "Betten beziehen",
  "Wäsche wechseln",
  "Müllentsorgung",
  "Verbrauchsmaterial auffüllen",
  "Fotodokumentation",
  "Kontrolle auf sichtbare Schäden",
  "Spezialreinigung",
  "Sonstiges"
];

const CUSTOMER_TYPES = [
  "Privatkunde",
  "Ferienwohnung",
  "Airbnb",
  "B&B / BnB",
  "Haus",
  "Wohnung",
  "Sonstiges"
];

const FREQUENCIES = [
  "Einmalig",
  "Wöchentlich",
  "Mehrmals pro Woche",
  "Nach jedem Gästewechsel",
  "Monatlich",
  "Nach Vereinbarung"
];

const STATUS_OPTIONS = [
  "Entwurf",
  "Erstellt",
  "Gesendet",
  "Angenommen",
  "Abgelehnt",
  "Abgelaufen"
];

const renderJustifiedParagraph = (
  doc: any,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) => {
  let currentY = y;
  const trimmed = text.replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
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
  return currentY; // returns next y
};

export default function AdminPrivateBnBOffers() {
  const [offers, setOffers] = useState<PrivateOffer[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const formRef = useRef<HTMLDivElement>(null);
  
  // Search and filter
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');
  const [selectedOfferId, setSelectedOfferId] = useState<string | null>(null);
  
  // Client selection mode
  const [clientSelectionMode, setClientSelectionMode] = useState<'existing' | 'new'>('existing');
  const [selectedClientId, setSelectedClientId] = useState('');
  
  // Form fields
  const [offerNumber, setOfferNumber] = useState(() => `AP-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerType, setCustomerType] = useState('Privatkunde');
  
  const [objectAddress, setObjectAddress] = useState('');
  const [roomsCount, setRoomsCount] = useState<number>(3);
  const [bathroomsCount, setBathroomsCount] = useState<number>(1);
  const [areaSqm, setAreaSqm] = useState<number>(80);
  const [averageGuestsCount, setAverageGuestsCount] = useState<number>(2);
  const [frequency, setFrequency] = useState('Einmalig');
  
  const [selectedServices, setSelectedServices] = useState<string[]>(["Grundreinigung", "Bodenreinigung", "Wischen", "Müllentsorgung"]);
  
  const [hourlyRateNet, setHourlyRateNet] = useState<number>(25);
  const [estimatedHours, setEstimatedHours] = useState<number>(3);
  
  const [issueDate, setIssueDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [validUntil, setValidUntil] = useState<string>(() => {
    const date = new Date();
    date.setDate(date.getDate() + 30);
    return date.toISOString().split('T')[0];
  });
  
  const [notes, setNotes] = useState('');
  const [specialConditions, setSpecialConditions] = useState('');
  const [preferredHours, setPreferredHours] = useState('');
  const [accessInfo, setAccessInfo] = useState('');
  
  const [status, setStatus] = useState('Entwurf');
  const [makeAvailableInPortal, setMakeAvailableInPortal] = useState(true);
  const [showHoursSimulation, setShowHoursSimulation] = useState<boolean>(false);

  // New flexible offer structure fields
  const [offerStructure, setOfferStructure] = useState<string>('einzel'); // 'einzel' | 'mehrere' | 'stunden'
  const [unitsCountString, setUnitsCountString] = useState<string>(''); 
  const [propertyType, setPropertyType] = useState<string>('Airbnb-Apartments'); // Airbnb-Apartments, Ferienwohnungen, BnB-Zimmer, Gästeapartments, Sonstiges
  const [onDemandCheckbox, setOnDemandCheckbox] = useState<boolean>(true);
  const [billingType, setBillingType] = useState<string>('Nach tatsächlich geleisteten Stunden');
  const [estimatedDurationString, setEstimatedDurationString] = useState<string>('');
  const [showObjectDataPdf, setShowObjectDataPdf] = useState<string>('showAll'); // 'showAll' | 'hideAll' | 'onlyGeneral'
  const [unitsBindingPdf, setUnitsBindingPdf] = useState<string>('adminOnly'); // 'adminOnly' | 'isPartOfOffer' | 'omitUnits'
  
  // Hours specific fields
  const [monthlyBilling, setMonthlyBilling] = useState<boolean>(true);
  const [photoProtocol, setPhotoProtocol] = useState<boolean>(true);
  const [materialIncluded, setMaterialIncluded] = useState<boolean>(true);
  const [accessCodeOption, setAccessCodeOption] = useState<string>('nach Absprache');

  // Load corporate data & lists
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const offersData = await fetchAPI('/api/private-offers');
      setOffers(offersData || []);
      
      const clientsData = await fetchAPI('/api/admin/clients');
      setClients(clientsData || []);
    } catch (err) {
      console.error("Fehler beim Laden der Angebotsdaten:", err);
    } finally {
      setIsLoading(false);
    }
  };

  // Pre-fill fields when selecting an existing client
  useEffect(() => {
    if (clientSelectionMode === 'existing' && selectedClientId) {
      const client = clients.find(c => c.id === selectedClientId);
      if (client) {
        setCustomerName(client.name || '');
        setCustomerEmail(client.email || '');
        setCustomerPhone(client.phone || '');
        setContactPerson(client.name || '');
        const street = client.address || '';
        const zip = client.zip_code || '';
        const cityValue = client.city || '';
        setCustomerAddress(`${street}${zip || cityValue ? `, ${zip} ${cityValue}` : ''}`.trim());
        setObjectAddress(client.address || '');
      }
    }
  }, [selectedClientId, clientSelectionMode, clients]);

  const resetForm = () => {
    setSelectedOfferId(null);
    setFormMode('create');
    setClientSelectionMode('existing');
    setSelectedClientId('');
    setOfferNumber(`AP-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`);
    setCustomerName('');
    setCustomerEmail('');
    setContactPerson('');
    setContactPerson('');
    setCustomerPhone('');
    setCustomerAddress('');
    setCustomerType('Privatkunde');
    setObjectAddress('');
    setRoomsCount(3);
    setBathroomsCount(1);
    setAreaSqm(80);
    setAverageGuestsCount(2);
    setFrequency('Einmalig');
    setSelectedServices(["Grundreinigung", "Bodenreinigung", "Wischen", "Müllentsorgung"]);
    setHourlyRateNet(25);
    setEstimatedHours(3);
    setIssueDate(new Date().toISOString().split('T')[0]);
    
    const validDate = new Date();
    validDate.setDate(validDate.getDate() + 30);
    setValidUntil(validDate.toISOString().split('T')[0]);
    
    setNotes('');
    setSpecialConditions('');
    setPreferredHours('');
    setAccessInfo('');
    setStatus('Entwurf');
    setMakeAvailableInPortal(true);
    setShowHoursSimulation(false);

    setOfferStructure('einzel');
    setUnitsCountString('');
    setPropertyType('Airbnb-Apartments');
    setOnDemandCheckbox(true);
    setBillingType('Nach tatsächlich geleisteten Stunden');
    setEstimatedDurationString('');
    setShowObjectDataPdf('showAll');
    setUnitsBindingPdf('adminOnly');
    setMonthlyBilling(true);
    setPhotoProtocol(true);
    setMaterialIncluded(true);
    setAccessCodeOption('nach Absprache');
  };

  const handleOpenCreate = () => {
    resetForm();
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleOpenEdit = (offer: PrivateOffer) => {
    resetForm();
    setFormMode('edit');
    setSelectedOfferId(offer.id || null);
    setOfferNumber(offer.offerNumber || `AP-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`);
    
    // Attempt matching client
    const clientExists = clients.some(c => c.id === offer.customerId);
    if (clientExists) {
      setClientSelectionMode('existing');
      setSelectedClientId(offer.customerId);
    } else {
      setClientSelectionMode('new');
    }

    setCustomerName(offer.customerName);
    setCustomerEmail(offer.customerEmail);
    setContactPerson(offer.contactPerson || '');
    setCustomerPhone(offer.customerPhone || '');
    setCustomerAddress(offer.customerAddress || '');
    setCustomerType(offer.customerType);
    setObjectAddress(offer.objectAddress);
    setRoomsCount(offer.roomsCount || 0);
    setBathroomsCount(offer.bathroomsCount || 0);
    setAreaSqm(offer.areaSqm || 0);
    setAverageGuestsCount(offer.averageGuestsCount || 0);
    setFrequency(offer.frequency);
    setSelectedServices(offer.selectedServices || []);
    setHourlyRateNet(offer.hourlyRateNet);
    setEstimatedHours(offer.estimatedHours);
    setIssueDate(offer.issueDate);
    setValidUntil(offer.validUntil);
    setNotes(offer.notes || '');
    setSpecialConditions(offer.specialConditions || '');
    setPreferredHours(offer.preferredHours || '');
    setAccessInfo(offer.accessInfo || '');
    setStatus(offer.status);
    setShowHoursSimulation(offer.showHoursSimulation || false);

    setOfferStructure(offer.offerStructure || 'einzel');
    setUnitsCountString(offer.unitsCountString || '');
    setPropertyType(offer.propertyType || 'Airbnb-Apartments');
    setOnDemandCheckbox(offer.onDemandCheckbox !== undefined ? offer.onDemandCheckbox : true);
    setBillingType(offer.billingType || 'Nach tatsächlich geleisteten Stunden');
    setEstimatedDurationString(offer.estimatedDurationString || '');
    setShowObjectDataPdf(offer.showObjectDataPdf || 'showAll');
    setUnitsBindingPdf(offer.unitsBindingPdf || 'adminOnly');
    setMonthlyBilling(offer.monthlyBilling !== undefined ? offer.monthlyBilling : true);
    setPhotoProtocol(offer.photoProtocol !== undefined ? offer.photoProtocol : true);
    setMaterialIncluded(offer.materialIncluded !== undefined ? offer.materialIncluded : true);
    setAccessCodeOption(offer.accessCodeOption || 'nach Absprache');
    
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleServiceToggle = (service: string) => {
    if (selectedServices.includes(service)) {
      setSelectedServices(selectedServices.filter(s => s !== service));
    } else {
      setSelectedServices([...selectedServices, service]);
    }
  };

  // Automated price calculations
  const calculatedVatAmount = Number((hourlyRateNet * 0.19).toFixed(2));
  const calculatedHourlyGross = Number((hourlyRateNet + calculatedVatAmount).toFixed(2));
  
  const estimatedTotalNet = Number((hourlyRateNet * estimatedHours).toFixed(2));
  const estimatedTotalGross = Number((calculatedHourlyGross * estimatedHours).toFixed(2));

  // Generate jsPDF offer document
  const generateOfferPDF = (offer: PrivateOffer): jsPDF => {
    const doc = new jsPDF();
    
    const brandBlue: [number, number, number] = [0, 119, 255];
    const brandDark: [number, number, number] = [15, 23, 42];
    const brandGray: [number, number, number] = [100, 116, 139];
    const borderGray: [number, number, number] = [226, 232, 240];

    const companyEmail = COMPANY_INFO.email || "kontaktcleaner@criattussolution.com";
    
    const addLogo = () => {
      try {
        doc.addImage(COMPANY_INFO.logo, 'PNG', 20, 18, 45, 18);
      } catch (e) {
        console.error("Logo could not be added", e);
      }
    };

    const addHeader = () => {
      // Top blue accent bar
      doc.setFillColor(brandBlue[0], brandBlue[1], brandBlue[2]);
      doc.rect(0, 0, 210, 15, 'F');
      
      addLogo();
      doc.setFontSize(14);
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.setFont("helvetica", "bold");
      doc.text(COMPANY_INFO.name, 190, 30, { align: 'right' });
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      doc.text("Schellingstraße 12 | 07548 Gera", 190, 35, { align: 'right' });
      doc.text(`Tel: ${COMPANY_INFO.phone} | ${companyEmail}`, 190, 39, { align: 'right' });
      doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
      doc.line(20, 50, 190, 50);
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

    // First page header
    addHeader();

    // 1. PDF Title
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.text("UNVERBINDLICHES REINIGUNGSANGEBOT", 20, y);
    y += 7;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
    doc.text(`Angebotsnummer: ${offer.offerNumber || '—'}`, 20, y);
    y += 5;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.text("Professionelles Angebot für Privatkunden und Ferienobjekte", 20, y);
    y += 12;

    // 2. Company vs Customer Box (Matching the contract style perfectly)
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
    doc.rect(20, y, 80, 42, 'DF');
    
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.text("Auftragnehmer (Dienstleister):", 24, y + 5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text([
      COMPANY_INFO.name,
      "Schellingstraße 12",
      "07548 Gera",
      `E-Mail: ${companyEmail}`,
      "Steuernummer: 161/220/05562",
      "Umsatzsteuer-ID: DE460467960"
    ], 24, y + 10);

    // Customer / Recipient Box on the right
    doc.setFillColor(248, 250, 252);
    doc.rect(110, y, 80, 42, 'DF');
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.text("Auftraggeber (Kunde):", 114, y + 5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);

    const clientInfoLines: string[] = [];
    if (offer.customerName) clientInfoLines.push(offer.customerName);
    if (offer.contactPerson) clientInfoLines.push(`z. Hd.: ${offer.contactPerson}`);
    if (offer.customerAddress) {
      const splitAddress = doc.splitTextToSize(offer.customerAddress, 72);
      if (splitAddress && splitAddress.length > 0) {
        clientInfoLines.push(splitAddress[0]);
        if (splitAddress[1]) clientInfoLines.push(splitAddress[1]);
      }
    }
    if (offer.customerPhone) clientInfoLines.push(`Tel: ${offer.customerPhone}`);
    if (offer.customerEmail) clientInfoLines.push(`E-Mail: ${offer.customerEmail}`);
    doc.text(clientInfoLines.slice(0, 6), 114, y + 10);

    y += 48;

    // 3. Metadata block
    checkNewPage(24);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.text("Angebotskonditionen und Spezifikationen:", 20, y);
    y += 6;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    
    doc.text(`Angebotsnummer:`, 20, y);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.text(offer.offerNumber || '—', 55, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    y += 5.5;

    doc.text(`Angebotsdatum:`, 20, y);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.text(formatDateGerman(offer.issueDate), 55, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);

    doc.text(`Gültig bis:`, 110, y);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.text(formatDateGerman(offer.validUntil), 145, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    y += 5.5;

    doc.text(`Kundenart:`, 20, y);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.text(offer.customerType, 55, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);

    doc.text(`Häufigkeit:`, 110, y);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.text(offer.frequency, 145, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    y += 8;

    // 4. Salutation and Intro
    checkNewPage(45);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
    
    let subjectText = "Betreff: Unverbindliches Angebot für professionelle Reinigung und Pflege";
    if (offer.offerStructure === 'mehrere') {
      subjectText = "Betreff: Unverbindliches Angebot für die flexible Reinigung und Betreuung mehrerer Airbnb-/Ferienobjekte nach Bedarf";
    } else if (offer.offerStructure === 'stunden') {
      subjectText = "Betreff: Unverbindliche stundenbasierte Objektbetreuung und Reinigung";
    }
    doc.text(subjectText, 20, y);
    y += 5;
    doc.setDrawColor(brandBlue[0], brandBlue[1], brandBlue[2]);
    doc.setLineWidth(0.5);
    doc.line(20, y, 190, y);
    y += 7;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    
    const clientGreetName = offer.contactPerson || offer.customerName || "Damen und Herren";
    const greeting = clientGreetName.includes("Damen und Herren") 
      ? "Sehr geehrte Damen und Herren," 
      : `Sehr geehrte/r Frau/Herr ${clientGreetName},`;
    doc.text(greeting, 20, y);
    y += 6;

    let intro1Text = "Vielen Dank für das angenehme Gespräch und Ihr Interesse an unseren Dienstleistungen. Als professioneller Partner für Reinigungs- und Instandhaltungsservice unterbreiten wir Ihnen gerne folgendes unverbindliche Angebot auf Stundenbasis für die Betreuung und Reinigung Ihres Objekts.";
    if (offer.offerStructure === 'mehrere') {
      intro1Text = "Vielen Dank für das angenehme Gespräch und Ihr Interesse an unseren Dienstleistungen. Als professioneller Partner für Reinigungs- und Instandhaltungsservice unterbreiten wir Ihnen gerne folgendes: Unverbindliches Angebot für die flexible Reinigung und Betreuung mehrerer Airbnb-/Ferienobjekte nach Bedarf.";
    }
    y = renderJustifiedParagraph(doc, intro1Text, 20, y, 170, 4.5);
    y += 4;

    let introText = offer.customerType.toLowerCase().includes("airbnb") || 
                     offer.customerType.toLowerCase().includes("bnb") || 
                     offer.customerType.toLowerCase().includes("ferienwohnung")
      ? "Wir wissen, dass im Beherbergungsbereich Sauberkeit, Pünktlichkeit und Flexibilität oberste Priorität haben, insbesondere in den kritischen Zeitfenstern zwischen Check-out and Check-in. Unser Team arbeitet sorgfältig und zuverlässig, damit sich Ihre Gäste wohlfühlen und Ihr Objekt professionell vorbereitet ist."
      : "Wir legen besonderen Wert auf eine zuverlässige, gründliche und sorgfältige Reinigung Ihres privaten Haushalts. Unser Ziel ist es, Ihnen im Alltag Entlastung zu bieten und für ein gepflegtes, sauberes Wohnumfeld zu sorgen.";
    
    if (offer.offerStructure === 'mehrere') {
      introText = "Dieses unverbindliche Angebot bezieht sich auf die flexible Reinigung und Betreuung von Airbnb-/Ferienobjekten nach tatsächlichem Bedarf. Die Einsätze erfolgen abhängig von Gästewechseln, Check-out- und Check-in-Zeiten sowie dem jeweils vereinbarten Leistungsumfang. Eine angegebene Anzahl von Apartments dient ausschließlich der internen Orientierung und stellt keine feste oder verpflichtende Anzahl pro Reinigungseinsatz dar. Die Abrechnung erfolgt nach den tatsächlich geleisteten Arbeitsstunden.";
    } else if (offer.offerStructure === 'stunden') {
      introText = "Dieses Angebot basiert auf einem vereinbarten Stundensatz. Die Abrechnung erfolgt nach tatsächlich geleisteten Arbeitsstunden. Die konkreten Einsatzorte, Aufgaben und Zeiträume werden jeweils individuell mit dem Auftraggeber abgestimmt.";
    }
    
    y = renderJustifiedParagraph(doc, introText, 20, y, 170, 4.5);
    y += 8;

    // 5. Angaben zum Objekt / Objektstruktur
    checkNewPage(45);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
    
    if (offer.offerStructure === 'mehrere') {
      doc.text("Angaben zur Objektstruktur und flexiblen Betreuung:", 20, y);
    } else if (offer.offerStructure === 'stunden') {
      doc.text("Angaben zur stundenbasierten Dienstleistung:", 20, y);
    } else {
      doc.text("Angaben zum Reinigungsobjekt:", 20, y);
    }
    y += 6;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    
    // Address of object (applicable for all, though maybe general in stunden)
    doc.text(`Einsatzadresse:`, 20, y);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    const splitObjAddress = doc.splitTextToSize(offer.objectAddress || "nach individueller Abstimmung", 130);
    doc.text(splitObjAddress, 55, y);
    y += splitObjAddress.length * 4.5 + 2;

    if (offer.offerStructure === 'mehrere') {
      // 1. Objektstruktur
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(`Objektstruktur:`, 20, y);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      
      const propText = offer.propertyType || "Airbnb-Apartments";
      doc.text(`Mehrere ${propText}, Reinigung nach Gästewechsel und tatsächlichem Bedarf.`, 55, y);
      y += 5.5;

      // 2. Specifications optionally based on showObjectDataPdf
      if (offer.showObjectDataPdf !== 'hideAll') {
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(71, 85, 105);
        doc.text(`Referenz-Spez.:`, 20, y);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        const specString = [
          offer.roomsCount ? `${offer.roomsCount} Zimmer` : '',
          offer.bathroomsCount ? `${offer.bathroomsCount} Badezimmer` : '',
          offer.areaSqm ? `${offer.areaSqm} m²` : '',
          offer.averageGuestsCount ? `Ø ${offer.averageGuestsCount} Gäste` : ''
        ].filter(Boolean).join(" | ");
        doc.text(specString || "Keine besonderen Angaben", 55, y);
        y += 5.5;
      }

      // 3. Units count and binding
      if (offer.unitsBindingPdf !== 'omitUnits' && offer.unitsCountString) {
        checkNewPage(25);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(71, 85, 105);
        doc.text(`Einheiten:`, 20, y);
        
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
        const unitsDesc = `Der Auftraggeber verfügt über ${offer.unitsCountString}. Die Reinigung erfolgt jedoch ausschließlich nach tatsächlichem Bedarf, Gästewechsel und vorheriger Abstimmung. Es besteht keine Verpflichtung, bei jedem Einsatz alle Apartments/Objekte zu reinigen.`;
        const splitUnits = doc.splitTextToSize(unitsDesc, 130);
        doc.text(splitUnits, 55, y);
        y += splitUnits.length * 4.5 + 1.5;
      }

      // 4. Automatic Notice on variable usage
      checkNewPage(25);
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8.5);
      doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
      const varNote = "Hinweis zur variablen Nutzung: Dieses Angebot bezieht sich auf die flexible Betreuung mehrerer Airbnb-/Ferienobjekte. Die angegebene Objektanzahl stellt keine verpflichtende Mindestanzahl pro Reinigungseinsatz dar. Die tatsächlichen Einsätze richten sich nach Gästewechsel, Check-out, Check-in, Belegung und individueller Abstimmung mit dem Auftraggeber.";
      const splitVarNote = doc.splitTextToSize(varNote, 164);
      doc.text(splitVarNote, 20, y);
      y += splitVarNote.length * 4.2 + 4;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
    } else if (offer.offerStructure === 'stunden') {
      // 1. Stundenbasierte Beschreibung
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(`Spezifikation:`, 20, y);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.text("Stundenbasierte Betreuung ohne feste Objektanzahl", 55, y);
      y += 5.5;

      // 2. Extra stunden parameters
      checkNewPage(30);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      
      const stundenDetails = [
        `Monatliche Abrechnung: ${offer.monthlyBilling ? "Ja" : "Nein"}`,
        `Foto-Protokoll: ${offer.photoProtocol ? "Ja" : "Nein"}`,
        `Material inklusive: ${offer.materialIncluded ? "Ja" : "Nein"}`,
        `Schlüssel/Zugangscode: ${offer.accessCodeOption || "nach Absprache"}`
      ].join("  |  ");
      
      doc.text("Optionen:", 20, y);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.text(stundenDetails, 55, y);
      y += 6.5;

      // 3. Hinweistext
      checkNewPage(25);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
      const stundenNote = "Dieses Angebot basiert auf einem vereinbarten Stundensatz. Die Abrechnung erfolgt nach tatsächlich geleisteten Arbeitsstunden. Die konkreten Einsatzorte, Aufgaben und Zeiträume werden jeweils individuell mit dem Auftraggeber abgestimmt.";
      const splitStundenNote = doc.splitTextToSize(stundenNote, 164);
      doc.text(splitStundenNote, 20, y);
      y += splitStundenNote.length * 4.2 + 4;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
    } else {
      // Traditional Einzelnes Objekt / feste Wohnung
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(71, 85, 105);
      doc.text(`Spezifikationen:`, 20, y);
      const specString = [
        offer.roomsCount ? `${offer.roomsCount} Zimmer` : '',
        offer.bathroomsCount ? `${offer.bathroomsCount} Badezimmer` : '',
        offer.areaSqm ? `${offer.areaSqm} m² Wohnfläche` : '',
        (offer.customerType.toLowerCase().includes("airbnb") && offer.averageGuestsCount) ? `Ø ${offer.averageGuestsCount} Gäste` : ''
      ].filter(Boolean).join(" | ");
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.text(specString || "Keine besonderen Angaben", 55, y);
      y += 10;
    }

    // 6. Cost breakdown table
    checkNewPage(70);
    doc.setFillColor(brandBlue[0], brandBlue[1], brandBlue[2]);
    doc.rect(20, y, 170, 7, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("KOSTENÜBERSICHT / GEBÜHRENKONDITIONEN", 24, y + 4.8);
    y += 7;

    // Price table outline box
    doc.setFillColor(252, 253, 254);
    doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
    doc.rect(20, y, 170, 52, 'DF');

    doc.setFontSize(9);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);

    const addPriceRow = (label: string, value: string, isBold = false) => {
      y += 8;
      if (isBold) {
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
      } else {
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      }
      doc.text(label, 24, y);
      doc.text(value, 186, y, { align: 'right' });
      y += 1;
      doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
      doc.line(20, y, 190, y);
    };

    const isVariable = offer.offerStructure === 'mehrere' || offer.offerStructure === 'stunden';
    const labelNet = isVariable ? "Beispielrechnung Netto pro Einsatz" : "Geschätzter Gesamtbetrag Netto pro Einsatz";
    const labelGross = isVariable ? "Beispielrechnung Brutto pro Einsatz" : "Geschätzter Gesamtbetrag Brutto pro Einsatz";

    addPriceRow("Stundensatz Netto", `${formatCurrency(offer.hourlyRateNet)} € / Std.`);
    addPriceRow("Zuzüglich 19% gesetzliche Umsatzsteuer (MwSt.)", `${formatCurrency(offer.vatAmount)} € / Std.`);
    addPriceRow("Stundensatz Brutto (Inklusive MwSt.)", `${formatCurrency(offer.hourlyRateGross)} € / Std.`, true);
    
    const durationText = (offer.offerStructure === 'mehrere' && offer.estimatedDurationString) 
      ? offer.estimatedDurationString 
      : `${offer.estimatedHours} Stunde(n)`;
    addPriceRow("Geschätzter zeitlicher Aufwand pro Reinigungseinsatz", durationText);
    addPriceRow(labelNet, `${formatCurrency(offer.estimatedTotalNet)} €`);
    addPriceRow(labelGross, `${formatCurrency(offer.estimatedTotalGross)} €`, true);

    y += 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
    const frequencyNote = offer.frequency === 'Einmalig' 
      ? "Umsatz wird nach tatsächlichem Arbeitsaufwand berechnet." 
      : `Häufigkeit: ${offer.frequency}. Die Abrechnung erfolgt monatlich nach tatsächlich geleisteten Arbeitsstunden.`;
    doc.text(`* Hinweis zur Abrechnung: ${frequencyNote}`, 20, y);
    
    if (isVariable) {
      y += 4;
      doc.text("* Die Beispielrechnung dient nur zur Orientierung. Der tatsächliche Rechnungsbetrag ergibt sich aus den dokumentierten Arbeitsstunden.", 20, y);
    }
    y += 12;

    // Stundensimulation (1 bis 10 Stunden)
    if (offer.showHoursSimulation) {
      checkNewPage(85);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
      doc.text("Simulation des Arbeitsaufwands (1 bis 10 Stunden):", 20, y);
      y += 6;

      // Header row
      doc.setFillColor(235, 243, 255); // light blue
      doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
      doc.rect(20, y, 170, 7, 'DF');

      doc.setFontSize(8.5);
      doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
      doc.setFont('helvetica', 'bold');
      doc.text("Arbeitszeit", 25, y + 4.8);
      doc.text("Netto", 70, y + 4.8, { align: 'right' });
      doc.text("Umsatzsteuer (19% MwSt.)", 125, y + 4.8, { align: 'right' });
      doc.text("Gesamt Brutto", 185, y + 4.8, { align: 'right' });
      y += 7;

      // Outer Box outline for the content rows (60mm high)
      doc.setFillColor(252, 253, 254);
      doc.rect(20, y, 170, 60, 'FD');

      doc.setFont('helvetica', 'normal');
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      for (let h = 1; h <= 10; h++) {
        const rowNet = Number((offer.hourlyRateNet * h).toFixed(2));
        const rowVat = Number((rowNet * 0.19).toFixed(2));
        const rowGross = Number((rowNet + rowVat).toFixed(2));

        if (h % 2 === 0) {
          doc.setFillColor(248, 250, 252); // soft alternating rows
          doc.rect(20.2, y + 0.2, 169.6, 5.6, 'F');
        }

        doc.setFont('helvetica', h === 1 || h === 2 || h === 5 || h === 10 ? 'bold' : 'normal');
        doc.text(`${h} Std.`, 25, y + 4.2);
        doc.text(`${formatCurrency(rowNet)} €`, 70, y + 4.2, { align: 'right' });
        doc.text(`${formatCurrency(rowVat)} €`, 125, y + 4.2, { align: 'right' });

        doc.setFont('helvetica', 'bold');
        doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
        doc.text(`${formatCurrency(rowGross)} €`, 185, y + 4.2, { align: 'right' });

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);

        y += 6;
        doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
        doc.line(20, y, 190, y);
      }
      y += 10;
    }

    // 7. Services List
    checkNewPage(65);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
    doc.text("Unser angebotenes Leistungsspektrum umfasst vor Ort:", 20, y);
    y += 7;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    
    const isBnB = offer.customerType.toLowerCase().includes("bnb") || 
                  offer.customerType.toLowerCase().includes("airbnb") || 
                  offer.customerType.toLowerCase().includes("ferienwohnung");

    const servicesText = isBnB ? [
      { t: "Professionelle Reinigung:", d: "Gründliche Reinigung von Wohnzimmerrn, Badküche und Schlafräumen nach vereinbartem Standard." },
      { t: "Bettenbeziehen & Wäschewechsel:", d: "Abziehen der gebrauchten Bettwäsche und frisches Beziehen mit der von Ihnen bereitgestellten Wäsche." },
      { t: "Auffüllen von Verbrauchsmaterial:", d: "Bedarfsorientierte Auffüllung von Toilettenpapier, Müllbeuteln, Küchenrollen sowie Seifen." },
      { t: "Müllentsorgung & Mülltrennung:", d: "Fachgerechte Entleerung aller Abfallbehälter und Entsorgung im dafür vorgesehenen Hausmüllbereich." },
      { t: "Sicherheit & Foto-Protokoll:", d: "Routinemäßige Überprüfung auf sichtbare Schäden, vergessene Gästewertsachen und Qualitätsfotosequenzen." }
    ] : [
      { t: "Professionelle Hausreinigung:", d: "Gründliche Pflege und Reinigung der vereinbarten bewohnten Wohnflächen." },
      { t: "Badezimmerpflege:", d: "Hygiene- und Kalkentfernung von Waschbecken, Toilettenschüsseln, Duschkabinen, Wannen und Spiegeln." },
      { t: "Küchenpflege:", d: "Arbeitsplatten- und Herdreinigungen sowie Entfernung von sichtbarem Fettbelag auf Herdfronten." },
      { t: "Boden- und Teppichpflege:", d: "Flächendeckendes Staubsaugen und gründliches Wischen aller Nass- und Holzbodenflächen." },
      { t: "Allgemeine Haushaltsordnung:", d: "Sorgfältige, vertrauliche und flexible Ausführung vereinbarter Zusatzaufgaben im Gebäudeinneren." }
    ];

    servicesText.forEach((item) => {
      // Check page overflow
      checkNewPage(15);

      // Bullet rect
      doc.setFillColor(brandBlue[0], brandBlue[1], brandBlue[2]);
      doc.rect(20, y - 2, 2, 2, 'F');
      
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
      doc.text(item.t, 25, y);
      
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      
      const splitDesc = doc.splitTextToSize(item.d, 110);
      doc.text(splitDesc, 80, y);
      
      const descHeight = splitDesc.length * 4.2;
      y += Math.max(6, descHeight + 2);
    });
    y += 4;

    // 8. Custom conditions & notes
    if (offer.notes || offer.specialConditions || offer.preferredHours || offer.accessInfo) {
      checkNewPage(25);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
      doc.text("Spezifische Vereinbarungen & Kundenoptionen:", 20, y);
      y += 6;

      doc.setFontSize(8.5);
      doc.setFont('helvetica', 'normal');

      if (offer.notes) {
        doc.setFont('helvetica', 'bold'); doc.text("Freie Notiz:", 20, y); doc.setFont('helvetica', 'normal');
        const notesSplit = doc.splitTextToSize(offer.notes, 135);
        doc.text(notesSplit, 55, y);
        y += notesSplit.length * 4 + 2;
      }
      if (offer.specialConditions) {
        doc.setFont('helvetica', 'bold'); doc.text("Besondere Kondition:", 20, y); doc.setFont('helvetica', 'normal');
        const condSplit = doc.splitTextToSize(offer.specialConditions, 135);
        doc.text(condSplit, 55, y);
        y += condSplit.length * 4 + 2;
      }
      if (offer.preferredHours) {
        doc.setFont('helvetica', 'bold'); doc.text("Wunscharbeitszeit:", 20, y); doc.setFont('helvetica', 'normal');
        const prefSplit = doc.splitTextToSize(offer.preferredHours, 135);
        doc.text(prefSplit, 55, y);
        y += prefSplit.length * 4 + 2;
      }
      if (offer.accessInfo) {
        doc.setFont('helvetica', 'bold'); doc.text("Zugangsinformationen:", 20, y); doc.setFont('helvetica', 'normal');
        const accessSplit = doc.splitTextToSize(offer.accessInfo, 135);
        doc.text(accessSplit, 55, y);
        y += accessSplit.length * 4 + 2;
      }
      y += 4;
    }

    // 9. Terms and conditions
    checkNewPage(45);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
    doc.text("Konditionen und allgemeine Hinweise:", 20, y);
    y += 6;

    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);

    const terms = [
      "Material und Arbeitsgeräte: Professionelle Reinigungsmittel sind im Stundensatz bereits voll enthalten, sofern vor Ort nichts anderes vereinbart wurde. Besondere Spezialmaschinen oder Sonderreinigungsfluide werden extra aufgeführt.",
      "Flexibilität: Einsätze werden nach partnerschaftlicher Abstimmung an Ihren Belegungsplan (Airbnb/BnB) bzw. Haushaltskalender angepasst.",
      "Preisbindungen: Das Angebot ist ab dem Ausstellungsdatum 30 Tage bindend. Nach dieser Frist erlischt die Gültigkeit automatisch.",
      "Zahlungsmodalitäten: Die Abrechnung erfolgt nach Abschluss der vereinbarten Einsätze am Ende des Abrechnungsmonats gemäß der tatsächlich geleisteten Arbeitszeit."
    ];

    terms.forEach((term) => {
      const splitTermEstimator = doc.splitTextToSize(term, 164);
      const estimatedHeight = (splitTermEstimator.length * 4.2) + 5;
      checkNewPage(estimatedHeight);
      
      doc.setFont('helvetica', 'normal');
      doc.text("•", 20, y);
      y = renderJustifiedParagraph(doc, term, 24, y, 164, 4.2);
      y += 2.5;
    });
    y += 4;

    // 10. Legal disclaimer
    const disclaimerText = "HINWEIS & RECHTLICHE KLARSTELLUNG: Dieses Dokument stellt keinen rechtsverbindlichen Vertrag dar, sondern lediglich ein unverbindliches Angebot. Die unterstehende Unterschrift dient ausschließlich als Bestätigung für den Erhalt und die Kenntnisnahme dieses Angebots sowie der darin aufgeführten Konditionen.";
    const splitDisclaimer = doc.splitTextToSize(disclaimerText, 158);
    const lineCount = splitDisclaimer.length;
    const padding = 4;
    const lineHeight = 3.8;
    const boxHeight = (lineCount * lineHeight) + (padding * 2);
    checkNewPage(boxHeight + 5);

    doc.setDrawColor(brandBlue[0], brandBlue[1], brandBlue[2]);
    doc.setFillColor(240, 247, 255);
    doc.setLineWidth(0.5);
    doc.rect(20, y, 170, boxHeight, 'DF');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
    doc.text(splitDisclaimer, 26, y + padding + 2.5);
    y += boxHeight + 8;

    // 11. Signatures
    checkNewPage(40);
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(brandBlue[0], brandBlue[1], brandBlue[2]);
    doc.text("UNTERSCHRIFTEN & BESTÄTIGUNG", 20, y);
    y += 5;
    doc.setLineWidth(0.2);
    doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
    doc.line(20, y, 190, y);
    y += 6;

    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
    doc.text("Dienstleister / Auftragnehmer:", 20, y);
    doc.text("Kunde / Angebotsempfänger:", 110, y);
    y += 5;

    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(71, 85, 105);
    doc.text([
      COMPANY_INFO.name,
      "Thayara Soares Ferreira / Nicholas Vianello"
    ], 20, y);

    doc.text([
      offer.customerName || "(Kunde)",
      "Nur zur Bestätigung des Erhaltes"
    ], 110, y);

    y += 18;
    doc.setDrawColor(brandGray[0], brandGray[1], brandGray[2]);
    doc.line(20, y, 90, y);
    doc.line(110, y, 180, y);

    y += 4;
    doc.setFontSize(7);
    doc.text("Datum, Unterschrift Auftragnehmer", 20, y);
    doc.text("Datum, Unterschrift Kunde (Erhaltbestätigung)", 110, y);

    // Dynamic header/footer adder loop over ALL pages to avoid duplicates or gaps
    const finalPageCount = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= finalPageCount; i++) {
      doc.setPage(i);
      
      // Paint header
      doc.setFillColor(brandBlue[0], brandBlue[1], brandBlue[2]);
      doc.rect(0, 0, 210, 15, 'F');
      addLogo();
      
      doc.setFontSize(14);
      doc.setTextColor(brandDark[0], brandDark[1], brandDark[2]);
      doc.setFont("helvetica", "bold");
      doc.text(COMPANY_INFO.name, 190, 30, { align: 'right' });
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(brandGray[0], brandGray[1], brandGray[2]);
      doc.text("Schellingstraße 12 | 07548 Gera", 190, 35, { align: 'right' });
      doc.text(`Tel: ${COMPANY_INFO.phone} | ${companyEmail}`, 190, 39, { align: 'right' });
      doc.setDrawColor(borderGray[0], borderGray[1], borderGray[2]);
      doc.line(20, 50, 190, 50);

      // Footers
      doc.setFontSize(8);
      doc.setTextColor(180, 180, 180);
      doc.text(`${COMPANY_INFO.name} | ${companyEmail} | Seite ${i} von ${finalPageCount}`, 105, 292, { align: 'center' });
    }

    return doc;
  };

  const handleDownloadPDF = (offer: PrivateOffer) => {
    try {
      const doc = generateOfferPDF(offer);
      doc.save(`Angebot_Criattus_Reinigung_${offer.customerName.replace(/[^a-z0-9]/gi, '_')}.pdf`);
    } catch (err) {
      console.error("Fehler beim PDF Download:", err);
      alert("Es kam zu einem PDF-Generierungsfehler.");
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !objectAddress.trim()) {
      alert("Bitte füllen Sie Name und Objektadresse aus.");
      return;
    }

    setIsSaving(true);
    try {
      let finalOfferNumber = offerNumber.trim();
      if (!finalOfferNumber) {
        finalOfferNumber = `AP-${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;
        setOfferNumber(finalOfferNumber);
      }

      let finalCustomerId = selectedClientId;
      
      // If we are quick-creating a new client:
      if (clientSelectionMode === 'new') {
        const emailTrimmed = customerEmail.trim();
        const checkClient = emailTrimmed ? clients.find(c => c.email && c.email.toLowerCase() === emailTrimmed.toLowerCase()) : null;
        if (checkClient) {
          finalCustomerId = checkClient.id;
        } else {
          // Quick create client in DB
          const newClientData = {
            name: customerName,
            email: emailTrimmed || '',
            company_name: customerType !== 'Privatkunde' ? customerName : '',
            address: objectAddress,
            phone: customerPhone,
            created_at: new Date().toISOString()
          };
          const createdClient = await fetchAPI('/api/admin/clients', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newClientData)
          });
          if (createdClient && createdClient.id) {
            finalCustomerId = createdClient.id;
          } else {
            finalCustomerId = 'temp_' + Date.now();
          }
        }
      }

      const offerPayLoad: PrivateOffer = {
        offerNumber: finalOfferNumber,
        customerId: finalCustomerId || 'temp_' + Date.now(),
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        contactPerson: contactPerson.trim(),
        customerPhone: customerPhone.trim(),
        customerAddress: customerAddress.trim(),
        customerType,
        objectAddress: objectAddress.trim(),
        roomsCount: Number(roomsCount) || 0,
        bathroomsCount: Number(bathroomsCount) || 0,
        areaSqm: Number(areaSqm) || 0,
        averageGuestsCount: Number(averageGuestsCount) || 0,
        frequency,
        selectedServices,
        hourlyRateNet: Number(hourlyRateNet) || 0,
        vatRate: 19,
        vatAmount: calculatedVatAmount,
        hourlyRateGross: calculatedHourlyGross,
        estimatedHours: Number(estimatedHours) || 0,
        estimatedTotalNet,
        estimatedTotalGross,
        issueDate,
        validUntil,
        notes: notes.trim(),
        specialConditions: specialConditions.trim(),
        preferredHours: preferredHours.trim(),
        accessInfo: accessInfo.trim(),
        status,
        showHoursSimulation,
        
        // New flexible structures
        offerStructure,
        unitsCountString: unitsCountString.trim(),
        propertyType,
        onDemandCheckbox,
        billingType,
        estimatedDurationString: estimatedDurationString.trim(),
        showObjectDataPdf,
        unitsBindingPdf,
        monthlyBilling,
        photoProtocol,
        materialIncluded,
        accessCodeOption: accessCodeOption.trim()
      };

      let saveResult;
      if (formMode === 'create') {
        saveResult = await fetchAPI('/api/private-offers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(offerPayLoad)
        });
      } else {
        saveResult = await fetchAPI(`/api/private-offers/${selectedOfferId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(offerPayLoad)
        });
      }

      // If make available in Kundenbereich, render PDF locally and upload to customer documents in background
      if (makeAvailableInPortal && finalCustomerId) {
        try {
          const offerWithId = { ...offerPayLoad, id: saveResult.id || selectedOfferId };
          const doc = generateOfferPDF(offerWithId);
          const pdfBlob = doc.output('blob');
          const pdfFile = new File([pdfBlob], `angebot_${issueDate}.pdf`, { type: 'application/pdf' });
          
          const formData = new FormData();
          formData.append('file', pdfFile);
          
          const uploadRes = await fetchAPI('/api/customer-documents/upload', {
            method: 'POST',
            body: formData
          });

          if (uploadRes.success) {
            await fetchAPI('/api/customer-documents', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                customerId: finalCustomerId,
                customerName: customerName,
                customerEmail: customerEmail,
                companyName: customerType !== 'Privatkunde' ? customerName : '',
                title: `Angebot Reinigung ${formatDateGerman(issueDate)}`,
                documentType: "Angebot",
                description: notes || "Unverbindliches Reinigung-Angebot",
                fileName: uploadRes.fileName,
                fileUrl: uploadRes.fileUrl,
                filePath: uploadRes.filePath,
                mimeType: uploadRes.mimeType,
                size: uploadRes.size,
                visibleToCustomer: true
              })
            });
          }
        } catch (uploadErr) {
          console.error("Visualisierung im Kundenbereich fehlgeschlagen:", uploadErr);
        }
      }

      setIsFormOpen(false);
      resetForm();
      alert(formMode === 'create' ? "Angebot erfolgreich erstellt!" : "Angebot erfolgreich aktualisiert!");
      await loadData();
    } catch (err: any) {
      console.error(err);
      alert(`Fehler beim Speichern: ${err.message || 'Serverfehler'}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDuplicate = async (offer: PrivateOffer) => {
    if (!window.confirm(`Möchten Sie das Angebot für ${offer.customerName} wirklich duplizieren?`)) return;
    try {
      const duplicatedPayLoad = {
        ...offer,
        issueDate: new Date().toISOString().split('T')[0],
        status: "Entwurf",
        notes: `${offer.notes || ''} (Kopie)`.trim()
      };
      delete duplicatedPayLoad.id;
      delete duplicatedPayLoad.createdAt;
      delete duplicatedPayLoad.updatedAt;

      await fetchAPI('/api/private-offers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(duplicatedPayLoad)
      });
      alert("Angebot dupliziert!");
      await loadData();
    } catch (err: any) {
      console.error(err);
      alert("Fehler beim Duplizieren.");
    }
  };

  const handleDelete = async (id: string | undefined) => {
    if (!id) return;
    if (!window.confirm("Sind Sie sicher, dass Sie dieses Angebot unwiderruflich löschen möchten?")) return;
    try {
      await fetchAPI(`/api/private-offers/${id}`, {
        method: 'DELETE'
      });
      alert("Angebot gelöscht.");
      await loadData();
    } catch (err) {
      console.error(err);
      alert("Fehler beim Löschen.");
    }
  };

  const filteredOffers = offers.filter(off => {
    const term = searchQuery.toLowerCase();
    const nameMatch = off.customerName?.toLowerCase().includes(term);
    const emailMatch = off.customerEmail?.toLowerCase().includes(term);
    const addressMatch = off.objectAddress?.toLowerCase().includes(term);
    const typeMatch = off.customerType?.toLowerCase().includes(term);
    
    const searchMatches = nameMatch || emailMatch || addressMatch || typeMatch;
    const statusMatches = statusFilter === '' || off.status === statusFilter;
    
    return searchMatches && statusMatches;
  });

  return (
    <div className="space-y-6">
      {/* Top Action Panel */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white border border-slate-100 p-6 rounded-2xl shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <Sparkles className="text-brand-blue" size={24} />
            Privat & BnB Angebote erstellen/verwalten
          </h2>
          <p className="text-xs text-slate-500 mt-1 max-w-xl">
            Generieren Sie direkt unverbindliche professionelle Angebote (PDF) für Privatpersonen, Ferienwohnungen, BnB-Objekte und Airbnb-Schnittstellen mit Echtzeit-Kundenbereitstellung.
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-black bg-indigo-600 hover:bg-indigo-500 text-white text-xs uppercase tracking-widest transition-colors shadow-lg shadow-indigo-600/30"
        >
          <Plus size={16} />
          Neues Angebot erstellen
        </button>
      </div>

      {/* Filter and Search Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 border border-slate-200/65 p-4 rounded-xl">
        <div className="relative">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-450">
            <Search size={18} />
          </span>
          <input
            type="text"
            placeholder="Suchen nach Kundenname, E-Mail, Adresse oder Typ..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-800 text-xs placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full py-3 px-4 bg-white border border-slate-200 rounded-xl text-slate-600 text-xs focus:outline-none focus:border-indigo-500"
          >
            <option value="">-- Alle Status --</option>
            {STATUS_OPTIONS.map(st => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Table View */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="animate-spin text-indigo-600 mb-2" size={40} />
          <p className="text-xs text-slate-500 font-mono">Angebote werden geladen...</p>
        </div>
      ) : filteredOffers.length === 0 ? (
        <div className="bg-white border border-slate-100 shadow-sm rounded-2xl py-16 text-center">
          <FileText className="text-slate-400 mx-auto mb-3" size={44} />
          <p className="text-slate-700 font-bold mb-1">Keine Angebote vorhanden</p>
          <p className="text-slate-500 text-xs">Erstellen Sie ein neues Angebot, um loszulegen.</p>
        </div>
      ) : (
        <div className="bg-white border border-slate-150 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-150 text-[10px] uppercase tracking-widest text-slate-555 font-black">
                  <th className="py-4 px-6 text-slate-500">Kunde / Typ</th>
                  <th className="py-4 px-6 text-slate-500">Adresse / Spezifikationen</th>
                  <th className="py-4 px-6 text-slate-500">Zeit / Frequenz</th>
                  <th className="py-4 px-6 text-slate-500">Preiskondition</th>
                  <th className="py-4 px-6 text-slate-500">Status / Gültigkeit</th>
                  <th className="py-4 px-6 text-slate-500 text-right">Aktionen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-650">
                {filteredOffers.map((off) => (
                  <tr key={off.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="py-4 px-6">
                      <span className="font-mono text-[9px] text-[#0077FF] font-black uppercase tracking-wider block mb-0.5">{off.offerNumber || '—'}</span>
                      <div className="font-bold text-slate-800 text-sm">{off.customerName}</div>
                      <div className="text-[10px] text-slate-450 font-mono">{off.customerEmail}</div>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-100">
                        {off.customerType}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="text-slate-700 line-clamp-1">{off.objectAddress}</div>
                      <div className="text-[10px] text-indigo-600 mt-1 font-mono">
                        {[
                          off.roomsCount ? `${off.roomsCount} Zi.` : '',
                          off.bathroomsCount ? `${off.bathroomsCount} Bad.` : '',
                          off.areaSqm ? `${off.areaSqm} m²` : ''
                        ].filter(Boolean).join(" | ")}
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-semibold text-slate-700">{off.frequency}</div>
                      <div className="text-[10px] text-slate-500 italic">Dauer: {off.estimatedHours} Std. / Eins.</div>
                    </td>
                    <td className="py-4 px-6">
                      <div className="font-black text-slate-800">{formatCurrency(off.estimatedTotalGross)} € <span className="text-[9px] text-slate-450 font-normal">Brutto</span></div>
                      <div className="text-[9px] text-slate-450 font-mono">Netto: {formatCurrency(off.estimatedTotalNet)} €</div>
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest ${getStatusStyle(off.status)}`}>
                        {off.status}
                      </span>
                      <div className="text-[10px] text-slate-500 mt-1">Bis: {formatDateGerman(off.validUntil)}</div>
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleDownloadPDF(off)}
                          title="Angebot PDF herunterladen"
                          className="p-2 rounded bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border border-indigo-100 transition-colors"
                        >
                          <Download size={14} />
                        </button>
                        <button
                          onClick={() => handleDuplicate(off)}
                          title="Angebot duplizieren"
                          className="p-2 rounded bg-slate-50 text-slate-655 hover:bg-slate-100 border border-slate-200 transition-colors"
                        >
                          <Copy size={14} />
                        </button>
                        <button
                          onClick={() => handleOpenEdit(off)}
                          title="Angebot bearbeiten"
                          className="p-2 rounded bg-sky-50 text-sky-655 hover:bg-sky-100 border border-sky-100 transition-colors"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(off.id)}
                          title="Angebot löschen"
                          className="p-2 rounded bg-red-50 text-red-650 hover:bg-red-100 border border-red-100 transition-colors"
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
        </div>
      )}        {/* CREATE/EDIT OFFER FORM - STATIC ON MAIN SCREEN */}
      <div ref={formRef} className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden scroll-mt-6">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-150 bg-slate-50/50">
          <h3 className="font-bold text-sm text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <FileText className="text-indigo-600" size={18} />
            {formMode === 'create' ? 'Neues Privat/BnB Angebot erstellen / Berechnen' : 'Privat/BnB Angebot bearbeiten'}
          </h3>
          {formMode === 'edit' && (
            <button
              type="button"
              onClick={() => {
                resetForm();
                setFormMode('create');
              }}
              className="px-3 py-1 rounded text-xs bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-250 transition-colors shadow-sm"
            >
              Abbrechen & Neuanlage
            </button>
          )}
        </div>

        {/* Form Content */}
        <form onSubmit={handleFormSubmit} className="p-6 space-y-6">
              
              {/* SECTION: CLIENT SELECTION */}
              <div>
                <h4 className="text-[11px] font-black uppercase text-indigo-600 tracking-wider mb-4 border-b border-slate-150 pb-1">1. DADOS DO CLIENTE / KUNDENDATEN</h4>
                
                {formMode === 'create' && (
                  <div className="flex gap-4 mb-4">
                    <button
                       type="button"
                       onClick={() => { setClientSelectionMode('existing'); resetClientFields(); }}
                       className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all border ${clientSelectionMode === 'existing' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-white text-slate-550 border-slate-200 hover:bg-slate-50 font-medium'}`}
                    >
                      Bestehenden Kunden wählen
                    </button>
                    <button
                       type="button"
                       onClick={() => { setClientSelectionMode('new'); resetClientFields(); }}
                       className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all border ${clientSelectionMode === 'new' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-white text-slate-550 border-slate-200 hover:bg-slate-50 font-medium'}`}
                    >
                      Schnellanlage Neukunde
                    </button>
                  </div>
                )}

                {clientSelectionMode === 'existing' ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Kunde Auswählen</label>
                      <select
                        value={selectedClientId}
                        onChange={(e) => setSelectedClientId(e.target.value)}
                        className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-indigo-500"
                        required={clientSelectionMode === 'existing'}
                      >
                        <option value="">-- Kunden auswählen --</option>
                        {clients.map(c => (
                          <option key={c.id} value={c.id}>{c.name} {c.company_name ? `(${c.company_name})` : ''}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Ansprechpartner / Name im PDF</label>
                      <input
                        type="text"
                        value={contactPerson}
                        onChange={(e) => setContactPerson(e.target.value)}
                        className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:border-indigo-500"
                        placeholder="Ansprechpartner"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Kundenname / Firma</label>
                      <input
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:border-indigo-500"
                        placeholder="z.B. Nicholas Vianello"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">E-Mail</label>
                      <input
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:border-indigo-500"
                        placeholder="z.B. service@cleaner.com"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Telefonnummer (optional)</label>
                      <input
                        type="text"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:border-indigo-500"
                        placeholder="Mobil- oder Festnetznummer"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Kundenanschrift (Rua, CEP, Cidade)</label>
                      <input
                        type="text"
                        value={customerAddress}
                        onChange={(e) => setCustomerAddress(e.target.value)}
                        className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:border-indigo-500"
                        placeholder="Straße, Nr., PLZ, Stadt"
                      />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Kundenart (Zugehörigkeit)</label>
                    <select
                      value={customerType}
                      onChange={(e) => setCustomerType(e.target.value)}
                      className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-indigo-500"
                    >
                      {CUSTOMER_TYPES.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* SECTION: OBJECT DETAILS */}
              <div>
                <h4 className="text-[11px] font-black uppercase text-indigo-600 tracking-wider mb-4 border-b border-slate-150 pb-1">2. DADOS DO OBJETO / OBJEKTPARAMETER</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Objektadresse (Einsatzadresse)</label>
                    <input
                      type="text"
                      value={objectAddress}
                      onChange={(e) => setObjectAddress(e.target.value)}
                      className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:border-indigo-500"
                      placeholder="Genaue Adresse des zu reinigenden Objekts"
                      required
                    />
                  </div>

                  {/* Art des Reinigungsobjekts / Angebotsstruktur Selector */}
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider pl-0.5">Art des Reinigungsobjekts / Angebotsstruktur</label>
                    <select
                      value={offerStructure}
                      onChange={(e) => {
                        const val = e.target.value;
                        setOfferStructure(val);
                        if (val === 'mehrere') {
                          setUnitsCountString('bis zu 6 Apartments');
                          setEstimatedDurationString('ca. 2 Stunden pro Reinigungseinsatz, abhängig vom Zustand und Umfang.');
                          setNotes('Dieses unverbindliche Angebot bezieht sich auf die flexible Reinigung und Betreuung von Airbnb-/Ferienobjekten nach tatsächlichem Bedarf. Die Einsätze erfolgen abhängig von Gästewechseln, Check-out- und Check-in-Zeiten sowie dem jeweils vereinbarten Leistungsumfang.');
                        } else if (val === 'stunden') {
                          setNotes('Dieses Angebot basiert auf einem vereinbarten Stundensatz. Die Abrechnung erfolgt nach tatsächlich geleisteten Arbeitsstunden. Die konkreten Einsatzorte, Aufgaben und Zeiträume werden jeweils individuell mit dem Auftraggeber abgestimmt.');
                        } else {
                          setNotes('');
                        }
                      }}
                      className="w-full mt-1.5 p-3 bg-indigo-50 border border-indigo-250 rounded-xl text-indigo-900 text-xs font-bold focus:outline-none focus:border-indigo-500"
                    >
                      <option value="einzel">1. Einzelnes Objekt / feste Wohnung</option>
                      <option value="mehrere">2. Mehrere Objekte / variable Airbnb-Betreuung</option>
                      <option value="stunden">3. Stundenbasierte Betreuung ohne feste Objektanzahl</option>
                    </select>
                  </div>

                  {/* OPTION 1: Einzelnes Objekt */}
                  {offerStructure === 'einzel' && (
                    <>
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Häufigkeit / Frequenz</label>
                        <select
                          value={frequency}
                          onChange={(e) => setFrequency(e.target.value)}
                          className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-indigo-500"
                        >
                          {FREQUENCIES.map(freq => (
                            <option key={freq} value={freq}>{freq}</option>
                          ))}
                        </select>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Zimmer</label>
                          <input
                            type="number"
                            min="0"
                            value={roomsCount}
                            onChange={(e) => setRoomsCount(Number(e.target.value))}
                            className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:border-indigo-500"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Bäder</label>
                          <input
                            type="number"
                            min="0"
                            value={bathroomsCount}
                            onChange={(e) => setBathroomsCount(Number(e.target.value))}
                            className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:border-indigo-500"
                          />
                        </div>
                        <div>
                          <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">Fläche (m²)</label>
                          <input
                            type="number"
                            min="0"
                            value={areaSqm}
                            onChange={(e) => setAreaSqm(Number(e.target.value))}
                            className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:border-indigo-500"
                          />
                        </div>
                      </div>

                      {(customerType === 'Airbnb' || customerType === 'B&B / BnB' || customerType === 'Ferienwohnung') && (
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Durchschnittliche Gästeanzahl (Airbnb/BnB)</label>
                          <input
                            type="number"
                            min="1"
                            value={averageGuestsCount}
                            onChange={(e) => setAverageGuestsCount(Number(e.target.value))}
                            className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:border-indigo-500"
                          />
                        </div>
                      )}
                    </>
                  )}

                  {/* OPTION 2: Mehrere Objekte / variable Airbnb-Betreuung */}
                  {offerStructure === 'mehrere' && (
                    <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 border border-slate-200 p-4 rounded-xl">
                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Anzahl der betreuten Einheiten / Apartments (optional)</label>
                        <input
                          type="text"
                          value={unitsCountString}
                          onChange={(e) => setUnitsCountString(e.target.value)}
                          className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:border-indigo-500"
                          placeholder="z.B. bis zu 6 Apartments"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Objektart</label>
                        <select
                          value={propertyType}
                          onChange={(e) => setPropertyType(e.target.value)}
                          className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-indigo-500"
                        >
                          <option value="Airbnb-Apartments">Airbnb-Apartments</option>
                          <option value="Ferienwohnungen">Ferienwohnungen</option>
                          <option value="BnB-Zimmer">BnB-Zimmer</option>
                          <option value="Gästeapartments">Gästeapartments</option>
                          <option value="Sonstiges">Sonstiges</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Abrechnungsart</label>
                        <select
                          value={billingType}
                          onChange={(e) => setBillingType(e.target.value)}
                          className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-indigo-500"
                        >
                          <option value="Nach tatsächlich geleisteten Stunden">Nach tatsächlich geleisteten Stunden</option>
                          <option value="Pauschale pro Einsatz">Pauschale pro Einsatz</option>
                          <option value="Monatliche Abrechnung nach Stunden">Monatliche Abrechnung nach Stunden</option>
                          <option value="Individuelle Vereinbarung">Individuelle Vereinbarung</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Geschätzte Dauer pro Einsatz (optional)</label>
                        <input
                          type="text"
                          value={estimatedDurationString}
                          onChange={(e) => setEstimatedDurationString(e.target.value)}
                          className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:border-indigo-500"
                          placeholder="z.B. ca. 2 Stunden pro Reinigungseinsatz, abhängig..."
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Objektdaten im PDF anzeigen?</label>
                        <select
                          value={showObjectDataPdf}
                          onChange={(e) => setShowObjectDataPdf(e.target.value)}
                          className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-indigo-500"
                        >
                          <option value="showAll">Ja, Zimmer/Badezimmer/m² (Referenz) anzeigen</option>
                          <option value="hideAll">Nein, ausblenden und flexible Beschreibung nutzen</option>
                          <option value="onlyGeneral">Nur allgemeine Bemerkung anzeigen</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Anzahl der Apartments verbindlich?</label>
                        <select
                          value={unitsBindingPdf}
                          onChange={(e) => setUnitsBindingPdf(e.target.value)}
                          className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-indigo-500"
                        >
                          <option value="adminOnly">Nein, nur administrative Information</option>
                          <option value="isPartOfOffer">Ja, Menge ist vertraglicher Teil des Angebots</option>
                          <option value="omitUnits">Anzahl gar nicht im PDF erwähnen</option>
                        </select>
                      </div>

                      <div className="md:col-span-2 flex items-center gap-2 mt-2">
                        <input
                          type="checkbox"
                          id="onDemandCheck"
                          checked={onDemandCheckbox}
                          onChange={(e) => setOnDemandCheckbox(e.target.checked)}
                          className="h-4 w-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                        />
                        <label htmlFor="onDemandCheck" className="text-xs font-semibold text-slate-700 cursor-pointer">
                          Einsatz nach Bedarf ("Die Reinigung erfolgt nach tatsächlichem Gästewechsel, Check-out, Check-in und Belegungsplan.")
                        </label>
                      </div>
                    </div>
                  )}

                  {/* OPTION 3: Stundenbasierte Betreuung ohne feste Objektanzahl */}
                  {offerStructure === 'stunden' && (
                    <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 bg-indigo-50/40 border border-indigo-200 p-4 rounded-xl">
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="monthlyBillingCheck"
                          checked={monthlyBilling}
                          onChange={(e) => setMonthlyBilling(e.target.checked)}
                          className="h-4 w-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                        />
                        <label htmlFor="monthlyBillingCheck" className="text-xs font-semibold text-slate-700 cursor-pointer">
                          Monatliche Abrechnung
                        </label>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="photoProtocolCheck"
                          checked={photoProtocol}
                          onChange={(e) => setPhotoProtocol(e.target.checked)}
                          className="h-4 w-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                        />
                        <label htmlFor="photoProtocolCheck" className="text-xs font-semibold text-slate-700 cursor-pointer">
                          Foto-Protokoll & Fotodokumentation
                        </label>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="materialIncludedCheck"
                          checked={materialIncluded}
                          onChange={(e) => setMaterialIncluded(e.target.checked)}
                          className="h-4 w-4 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                        />
                        <label htmlFor="materialIncludedCheck" className="text-xs font-semibold text-slate-700 cursor-pointer">
                          Material & Reinigungsgeräte inklusive
                        </label>
                      </div>

                      <div>
                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Schlüssel / Zugangscode</label>
                        <input
                          type="text"
                          value={accessCodeOption}
                          onChange={(e) => setAccessCodeOption(e.target.value)}
                          className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:border-indigo-500"
                          placeholder="z.B. nach Absprache oder Schlüsselbox"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* SECTION: SERVICES CHECKBOXES */}
              <div>
                <h4 className="text-[11px] font-black uppercase text-indigo-600 tracking-wider mb-2 border-b border-slate-150 pb-1">3. INKLUDIERTE SERVICES / LEISTUNGEN</h4>
                <p className="text-[11px] text-slate-500 mb-4 font-medium">Wählen Sie aus, welche Leistungsmodule im Angebot textlich aufgelistet werden sollen.</p>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-slate-50 p-4 border border-slate-100 rounded-xl">
                  {AVAILABLE_SERVICES.map(srv => {
                    const checked = selectedServices.includes(srv);
                    return (
                      <label key={srv} className={`flex items-center gap-2 p-2.5 rounded-xl border text-[11px] select-none cursor-pointer transition-all ${checked ? 'bg-indigo-50 text-indigo-750 border-indigo-200/60 font-semibold shadow-sm' : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-205 hover:border-slate-250'}`}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleServiceToggle(srv)}
                          className="h-3.5 w-3.5 text-indigo-600 rounded border-slate-300 focus:ring-0 focus:ring-offset-0 focus:outline-none accent-indigo-600"
                        />
                        {srv}
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* SECTION: PRICE & VALUES */}
              <div>
                <h4 className="text-[11px] font-black uppercase text-indigo-600 tracking-wider mb-4 border-b border-slate-150 pb-1">4. GEBÜHRENKONDITIONEN & KALKULATION</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-slate-50 p-4 border border-slate-100 rounded-xl">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Stundensatz Netto</label>
                    <div className="relative mt-1.5">
                      <input
                        type="number"
                        step="0.01"
                        min="1"
                        value={hourlyRateNet}
                        onChange={(e) => setHourlyRateNet(Number(e.target.value))}
                        className="w-full p-3 pr-8 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:border-indigo-500"
                        required
                      />
                      <span className="absolute right-3 top-3.5 text-slate-400 text-xs font-bold">€</span>
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Umsatzsteuer (19% MwSt)</label>
                    <div className="relative mt-1.5">
                      <input
                        type="text"
                        value={`${calculatedVatAmount} €`}
                        className="w-full p-3 bg-slate-100 border border-slate-200/80 rounded-xl text-slate-500 text-xs font-mono"
                        disabled
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Stundensatz Brutto</label>
                    <div className="relative mt-1.5">
                      <input
                        type="text"
                        value={`${calculatedHourlyGross} €`}
                        className="w-full p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl text-indigo-750 text-xs font-bold font-mono"
                        disabled
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Geschätzte Std. / Einsatz</label>
                    <input
                      type="number"
                      step="0.5"
                      min="0.5"
                      value={estimatedHours}
                      onChange={(e) => setEstimatedHours(Number(e.target.value))}
                      className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:border-indigo-500"
                      required
                    />
                  </div>
                </div>

                {/* Subtotals card */}
                <div className="mt-3 grid grid-cols-2 gap-4 border border-indigo-100 bg-indigo-50/30 p-4 rounded-xl text-xs font-mono text-slate-700">
                  <div className="space-y-1.5">
                    <p className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">Ergebnis Netto pro Einsatz</p>
                    <p className="text-sm font-black text-slate-800">{formatCurrency(estimatedTotalNet)} €</p>
                  </div>
                  <div className="space-y-1.5 border-l border-indigo-150 pl-4">
                    <p className="text-[9px] uppercase font-bold text-slate-500 tracking-wider">Ergebnis Brutto pro Einsatz</p>
                    <p className="text-sm font-black text-indigo-700">{formatCurrency(estimatedTotalGross)} €</p>
                  </div>
                </div>

                {/* Stundensimulation Toggle Option */}
                <div className="mt-4 p-4 border border-indigo-100 bg-indigo-50/10 rounded-2xl">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h5 className="text-[12px] font-bold text-slate-850">Stundensimulation (1 bis 10 Std.) im PDF anzeigen</h5>
                      <p className="text-[10px] text-slate-500 mt-1">Fügt dem Angebot eine strukturierte Simulationstabelle mit Stundensätzen plus Umsatzsteuer bei.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        checked={showHoursSimulation}
                        onChange={() => setShowHoursSimulation(!showHoursSimulation)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                    </label>
                  </div>

                  {showHoursSimulation && (
                    <div className="mt-4 border-t border-indigo-50 pt-3 animate-in fade-in duration-300">
                      <p className="text-[9px] font-black text-indigo-600 uppercase tracking-wider mb-2">Live-Vorschau der Stundensimulation (Brutto inkl. 19% MwSt.)</p>
                      <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
                        {Array.from({ length: 10 }, (_, i) => {
                          const h = i + 1;
                          const netVal = hourlyRateNet * h;
                          const grossVal = netVal * 1.19;
                          return (
                            <div key={h} className="bg-white p-2 border border-slate-150 rounded-xl text-center shadow-xs">
                              <p className="text-[9px] font-bold text-slate-500">{h} Std.</p>
                              <p className="text-[10px] font-black text-indigo-600 mt-0.5">{formatCurrency(grossVal)} €</p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* SECTION: VALIDITY AND SPECIAL OBS */}
              <div>
                <h4 className="text-[11px] font-black uppercase text-indigo-600 tracking-wider mb-4 border-b border-slate-150 pb-1">5. LAUFZEITEN, DIENSTPLÄNE & BEDINGUNGEN</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Angebotsnummer (Automatisch generiert)</label>
                    <input
                      type="text"
                      value={offerNumber}
                      onChange={(e) => setOfferNumber(e.target.value)}
                      className="w-full mt-1.5 p-3 bg-slate-50/80 border border-slate-200 rounded-xl text-slate-700 text-xs font-bold font-mono outline-none focus:border-indigo-500"
                      placeholder="wird automatisch generiert"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Ausstellungsdatum</label>
                    <input
                      type="date"
                      value={issueDate}
                      onChange={(e) => setIssueDate(e.target.value)}
                      className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:border-indigo-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Gültigkeit (Angebot gültig bis)</label>
                    <input
                      type="date"
                      value={validUntil}
                      onChange={(e) => setValidUntil(e.target.value)}
                      className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:border-indigo-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Gewünschtes Arbeitszeitfenster (optional)</label>
                    <input
                      type="text"
                      value={preferredHours}
                      onChange={(e) => setPreferredHours(e.target.value)}
                      className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:border-indigo-500"
                      placeholder="z.B. Montagvormittag ab 09:30 Uhr"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Besondere Bedingungen (optional)</label>
                    <input
                      type="text"
                      value={specialConditions}
                      onChange={(e) => setSpecialConditions(e.target.value)}
                      className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:border-indigo-500"
                      placeholder="z.B. Reinigungsmaterial wird vom Kunden gestellt"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Zusatzinformationen zum Objektzugang (optional)</label>
                    <input
                      type="text"
                      value={accessInfo}
                      onChange={(e) => setAccessInfo(e.target.value)}
                      className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:border-indigo-500"
                      placeholder="z.B. Schlüsselbox-Code befindet sich neben der Haustür..."
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Freie Notizen / Externe Sonderhinweise</label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={2}
                      className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:border-indigo-500"
                      placeholder="Individueller Angebotstext oder spezifische Anmerkungen"
                    />
                  </div>
                </div>
              </div>

              {/* STATUS OPTIONS & DISPONIBILIZAR */}
              <div className="border bg-slate-50/50 border-slate-200 p-4 rounded-xl space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="w-full md:w-1/3">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider pl-0.5">Belegungsstatus des Angebots</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="w-full mt-1.5 p-3 bg-white border border-slate-250 rounded-xl text-slate-800 text-xs focus:outline-none focus:border-indigo-500"
                    >
                      {STATUS_OPTIONS.map(st => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-3 mt-4 md:mt-0 select-none">
                    <input
                      type="checkbox"
                      id="makeAvailable"
                      checked={makeAvailableInPortal}
                      onChange={(e) => setMakeAvailableInPortal(e.target.checked)}
                      className="h-4 w-4 text-indigo-600 rounded border-slate-300 focus:outline-none accent-indigo-600 cursor-pointer"
                    />
                    <label htmlFor="makeAvailable" className="cursor-pointer text-xs font-bold text-slate-705">
                      Im Kundenportal (Meine Dokumente) bereitstellen
                    </label>
                  </div>
                </div>
              </div>

              {/* Form Actions */}
              <div className="px-6 py-4 border-t border-slate-150 flex justify-end gap-3 bg-slate-50/20">
                {formMode === 'edit' && (
                  <button
                    type="button"
                    onClick={() => {
                      resetForm();
                      setFormMode('create');
                    }}
                    className="px-5 py-2.5 rounded-lg border border-slate-250 font-bold hover:bg-slate-50 text-slate-655 text-xs uppercase tracking-widest transition-colors cursor-pointer"
                    disabled={isSaving}
                  >
                    Abbrechen
                  </button>
                )}
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-lg font-black bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs uppercase tracking-widest shadow-lg hover:shadow-indigo-100 transition-colors cursor-pointer animate-in fade-in"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="animate-spin" size={14} />
                      Speichern...
                    </>
                  ) : (
                    'Dokument Generieren & Sichern'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      );

  function resetClientFields() {
    setSelectedClientId('');
    setCustomerName('');
    setCustomerEmail('');
    setContactPerson('');
    setCustomerPhone('');
    setCustomerAddress('');
    setObjectAddress('');
  }
}

// ----------------------------------------------------
// UTILITY FUNCTIONS For UI Formatting
// ----------------------------------------------------
function formatCurrency(v: number): string {
  if (isNaN(v)) return "0,00";
  return v.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDateGerman(dateStr: string): string {
  if (!dateStr) return '';
  const [year, month, day] = dateStr.split("-");
  if (!day || !month || !year) return dateStr;
  return `${day}.${month}.${year}`;
}

function getStatusStyle(st: string): string {
  switch (st) {
    case 'Entwurf': return 'bg-slate-50 text-slate-600 border border-slate-200';
    case 'Erstellt': return 'bg-sky-50 text-sky-700 border border-sky-100/80';
    case 'Gesendet': return 'bg-indigo-50 text-indigo-700 border border-indigo-100';
    case 'Angenommen': return 'bg-emerald-50 text-emerald-700 border border-emerald-150';
    case 'Abgelehnt': return 'bg-red-50 text-red-705 border border-red-150';
    case 'Abgelaufen': return 'bg-amber-50 text-amber-705 border border-amber-150';
    default: return 'bg-slate-50 text-slate-600';
  }
}

function DarkGrayIndex(colorArray: number[]): number {
  return 0; // consistent color representation helper
}
