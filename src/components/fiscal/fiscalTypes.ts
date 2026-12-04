export interface FiscalRecord {
  id?: string;
  date: string; // ISO date YYYY-MM-DD
  client_name: string;
  invoice_number: string;
  description: string;
  brutto: number;
  netto: number;
  iva_amount: number;
  iva_rate: '0' | '7' | '19' | '13b' | 'exempt'; // 0%, 7%, 19%, §13b, Exempt
  payment_method: 'cash' | 'transfer' | 'card' | 'other' | 'paypal';
  status: 'paid' | 'pending' | 'partial' | 'cancelled' | 'expected';
  notes: string;
  included_in_report: boolean;
  pdfFileUrl?: string;
  pdfFileName?: string;
  pdfFileSize?: number;
  pdfUploadedAt?: string;
  client_id?: string;
  client_address_snapshot?: string;
  client_email_snapshot?: string;
  client_phone_snapshot?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Client {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  tax_id?: string;
  client_number?: string;
  client_type?: 'private' | 'company';
}

export type LangType = 'PT' | 'DE' | 'IT';
