import { LucideIcon } from 'lucide-react';

export type Language = 'pt' | 'de' | 'es' | 'it' | 'fr' | 'en';

export interface NavItem {
  label: string;
  path: string;
}

export interface Package {
  id: 'A' | 'B' | 'C' | 'D';
  name: string;
  description: string;
  basePrice: number;
  features: string[];
}

export interface QuoteData {
  packageId: string;
  frequency: number; // times per week
  floors: number;
  apartments: number;
  condition: 'new' | 'maintained' | 'neglected';
}
