import { Package } from './types';

export const COMPANY_INFO = {
  name: 'Criattus Solutions Cleaner GbR',
  address: 'Schellingstr. 12, 07548 Gera, Deutschland',
  phone: '+49 176 61366249',
  whatsapp: '+49 178 5180708',
  email: 'kontaktcleaner@criattussolution.com',
  logo: '/logo.png', // Path to the logo in the public folder
  bankName: 'DKB BANK',
  iban: 'DE03 1203 0000 1082 6412 32',
  bic: 'BYLADEM1001',
};

export const PACKAGES: Package[] = [
  {
    id: 'A',
    name: 'Paket A — Nur Treppen',
    description: 'Grundreinigung des Treppenhauses: Stufen fegen & wischen, Handläufe, Spinnweben, Fußleisten, Lichtkontrolle & Lüften.',
    basePrice: 110,
    features: [
      'Fegen und feuchtes Wischen der Treppenstufen',
      'Reinigung der Handläufe und Geländer',
      'Entfernung von Spinnweben an Wänden und Decken',
      'Reinigung der Fußleisten',
      'Kontrolle der Beleuchtung',
      'Lüften des Treppenhauses'
    ],
  },
  {
    id: 'B',
    name: 'Paket B — Treppen + Eingang',
    description: 'Erweiterte Reinigung: Treppenhausreinigung plus Fensterbänke, Eingangstür, Briefkästen, Klingelanlage & Schmutzfangmatten.',
    basePrice: 160,
    features: [
      'Fegen und feuchtes Wischen der Treppenstufen',
      'Reinigung der Handläufe und Geländer',
      'Entfernung von Spinnweben an Wänden und Decken',
      'Reinigung der Fußleisten',
      'Kontrolle der Beleuchtung',
      'Lüften des Treppenhauses',
      'Reinigung der Fensterbänke im Treppenhaus',
      'Reinigung der Hauseingangstür (Glas und Rahmen)',
      'Reinigung der Briefkastenanlage',
      'Säuberung der Klingel- und Sprechanlage',
      'Ausschütteln/Absaugen der Schmutzfangmatten'
    ],
  },
  {
    id: 'C',
    name: 'Paket C — Treppen Komplett',
    description: 'Komplettreinigung Innen: Alle Leistungen aus Paket B plus Fensterreinigung, Heizkörper, Lichtschalter & Gemeinschaftstüren.',
    basePrice: 210,
    features: [
      'Fegen und feuchtes Wischen der Treppenstufen',
      'Reinigung der Handläufe und Geländer',
      'Entfernung von Spinnweben an Wänden und Decken',
      'Reinigung der Fußleisten',
      'Kontrolle der Beleuchtung',
      'Lüften des Treppenhauses',
      'Reinigung der Fensterbänke im Treppenhaus',
      'Reinigung der Hauseingangstür (Glas und Rahmen)',
      'Reinigung der Briefkastenanlage',
      'Säuberung der Klingel- und Sprechanlage',
      'Ausschütteln/Absaugen der Schmutzfangmatten',
      'Reinigung der Treppenhausfenster (beidseitig)',
      'Reinigung der Heizkörper im Treppenhaus',
      'Abwischen der Lichtschalter und Steckdosen',
      'Reinigung der Kellertüren und Gemeinschaftstüren'
    ],
  },
  {
    id: 'D',
    name: 'Paket D — Komplettpflege',
    description: 'Rundum-Sorglos-Paket: Komplette Innenreinigung plus Außenwege, Müllplatz, Unkraut, Laub & Grünanlagen.',
    basePrice: 290,
    features: [
      'Fegen und feuchtes Wischen der Treppenstufen',
      'Reinigung der Handläufe und Geländer',
      'Entfernung von Spinnweben an Wänden und Decken',
      'Reinigung der Fußleisten',
      'Kontrolle der Beleuchtung',
      'Lüften des Treppenhauses',
      'Reinigung der Fensterbänke im Treppenhaus',
      'Reinigung der Hauseingangstür (Glas und Rahmen)',
      'Reinigung der Briefkastenanlage',
      'Säuberung der Klingel- und Sprechanlage',
      'Ausschütteln/Absaugen der Schmutzfangmatten',
      'Reinigung der Treppenhausfenster (beidseitig)',
      'Reinigung der Heizkörper im Treppenhaus',
      'Abwischen der Lichtschalter und Steckdosen',
      'Reinigung der Kellertüren und Gemeinschaftstüren',
      'Kehren der Außenwege und des Müllplatzes',
      'Entfernung von Unkraut in den Fugen der Gehwege',
      'Laubbeseitigung im Herbst',
      'Kontrolle und Austausch von Leuchtmitteln',
      'Wässerung der Grünanlagen bei Bedarf'
    ],
  },
];

export const CHECKLIST_DATA = {
  A: [
    { category: 'Treppenhaus', tasks: ['Fegen und feuchtes Wischen der Treppenstufen', 'Reinigung der Handläufe und Geländer', 'Entfernung von Spinnweben an Wänden und Decken', 'Reinigung der Fußleisten'] },
    { category: 'Allgemein', tasks: ['Kontrolle der Beleuchtung', 'Lüften des Treppenhauses'] }
  ],
  B: [
    { category: 'Treppenhaus', tasks: ['Fegen und feuchtes Wischen der Treppenstufen', 'Reinigung der Handläufe und Geländer', 'Entfernung von Spinnweben an Wänden und Decken', 'Reinigung der Fußleisten', 'Kontrolle der Beleuchtung', 'Lüften des Treppenhauses', 'Reinigung der Fensterbänke im Treppenhaus'] },
    { category: 'Eingangsbereich', tasks: ['Reinigung der Hauseingangstür (Glas und Rahmen)', 'Reinigung der Briefkastenanlage', 'Säuberung der Klingel- und Sprechanlage', 'Ausschütteln/Absaugen der Schmutzfangmatten'] }
  ],
  C: [
    { category: 'Treppenhaus & Eingang', tasks: ['Fegen und feuchtes Wischen der Treppenstufen', 'Reinigung der Handläufe und Geländer', 'Entfernung von Spinnweben an Wänden und Decken', 'Reinigung der Fußleisten', 'Kontrolle der Beleuchtung', 'Lüften des Treppenhauses', 'Reinigung der Fensterbänke im Treppenhaus', 'Reinigung der Hauseingangstür (Glas und Rahmen)', 'Reinigung der Briefkastenanlage', 'Säuberung der Klingel- und Sprechanlage', 'Ausschütteln/Absaugen der Schmutzfangmatten'] },
    { category: 'Zusatzleistungen Innen', tasks: ['Reinigung der Treppenhausfenster (beidseitig)', 'Reinigung der Heizkörper im Treppenhaus', 'Abwischen der Lichtschalter und Steckdosen', 'Reinigung der Kellertüren und Gemeinschaftstüren'] }
  ],
  D: [
    { category: 'Innenreinigung Komplett', tasks: ['Fegen und feuchtes Wischen der Treppenstufen', 'Reinigung der Handläufe und Geländer', 'Entfernung von Spinnweben an Wänden und Decken', 'Reinigung der Fußleisten', 'Kontrolle der Beleuchtung', 'Lüften des Treppenhauses', 'Reinigung der Fensterbänke im Treppenhaus', 'Reinigung der Hauseingangstür (Glas und Rahmen)', 'Reinigung der Briefkastenanlage', 'Säuberung der Klingel- und Sprechanlage', 'Ausschütteln/Absaugen der Schmutzfangmatten', 'Reinigung der Treppenhausfenster (beidseitig)', 'Reinigung der Heizkörper im Treppenhaus', 'Abwischen der Lichtschalter und Steckdosen', 'Reinigung der Kellertüren und Gemeinschaftstüren'] },
    { category: 'Außenpflege', tasks: ['Kehren der Außenwege und des Müllplatzes', 'Entfernung von Unkraut in den Fugen der Gehwege', 'Laubbeseitigung im Herbst', 'Kontrolle und Austausch von Leuchtmitteln', 'Wässerung der Grünanlagen bei Bedarf'] }
  ]
};

export const FAQ_DATA = [
  {
    question: "Muss ich während der Reinigung anwesend sein?",
    answer: "Nein, das ist nicht erforderlich. Die meisten unserer Kunden stellen uns einen Schlüssel zur Verfügung. Unsere Mitarbeiter sind absolut zuverlässig und diskret. Bei Erstterminen oder Besichtigungen ist es jedoch oft hilfreich, wenn jemand vor Ort ist."
  },
  {
    question: "Welche Reinigungsmittel verwenden Sie?",
    answer: "Wir verwenden ausschließlich professionelle, umweltfreundliche und biologisch abbaubare Reinigungsmittel. Diese sind materialschonend und gesundheitlich unbedenklich für Mensch und Haustier."
  },
  {
    question: "Wie funktioniert die Stornierung oder Terminverschiebung?",
    answer: "Sie können Termine bis zu 24 Stunden im Voraus kostenlos verschieben oder stornieren. Dies kann einfach per WhatsApp, E-Mail oder über unser Kundenportal erfolgen."
  },
  {
    question: "Sind Ihre Mitarbeiter versichert?",
    answer: "Ja, alle unsere Mitarbeiter sind fest angestellt und über unsere Betriebshaftpflichtversicherung umfassend gegen Personen- und Sachschäden versichert. Sie können also ganz unbesorgt sein."
  },
  {
    question: "Muss ich Wasser oder Strom zur Verfügung stellen?",
    answer: "Für die Treppenhausreinigung benötigen wir Zugang zu einem Wasseranschluss. Wichtiger Hinweis: Für Pakete, die die Müllplatzreinigung oder die Reinigung von Innenhöfen/Terrassen beinhalten (insbesondere bei der Entfernung von Moos und Algen von Steinen), muss vom Gebäude ein funktionsfähiger Wasseranschluss bereitgestellt werden."
  }
];

export const SERVICE_AREAS = [
  { city: "Gera", neighborhoods: ["Zentrum", "Lusan", "Bieblach", "Untermhaus", "Debschwitz", "Zwötzen", "Langenberg"] }
];

export const LANGUAGES = [
  { code: 'de', label: 'DE', flag: 'DE' },
  { code: 'pt', label: 'PT', flag: 'PT' },
];

export const TAX_NOTES = {
  standard: 'Alle Preise verstehen sich zzgl. der gesetzlichen Mehrwertsteuer.',
  reverse_charge: 'Die Steuerschuldnerschaft geht auf den Leistungsempfänger über (Reverse-Charge-Verfahren gemäß § 13b UStG).',
  small_business: 'Gemäß § 19 UStG wird keine Umsatzsteuer berechnet.',
};
