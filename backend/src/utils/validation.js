import { z } from 'zod';

// Contact request schema
export const contactFormSchema = z.object({
  name: z.string().min(2, 'Name muss mindestens 2 Zeichen lang sein.'),
  email: z.string().email('Ungültige E-Mail-Adresse.'),
  phone: z.string().optional(),
  serviceType: z.string().optional(),
  message: z.string().min(10, 'Nachricht muss mindestens 10 Zeichen lang sein.')
});

// Quote request schema
export const quoteFormSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  address: z.string().min(5),
  serviceType: z.string(),
  propertySize: z.coerce.number().positive(),
  rooms: z.coerce.number().nonnegative().optional(),
  bathrooms: z.coerce.number().nonnegative().optional(),
  frequency: z.string(),
  message: z.string().optional(),
  estimatedPrice: z.coerce.number().optional()
});

// Booking schema
export const bookingSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string(),
  serviceType: z.string(),
  address: z.string().min(5),
  date: z.string(),
  time: z.string(),
  notes: z.string().optional(),
  voucherCode: z.string().optional(),
  customerId: z.string().optional(),
  status: z.enum(['pending', 'confirmed', 'completed', 'canceled']).default('pending')
});

// Client create schema
export const customerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  company_name: z.string().optional(),
  customer_type: z.string().optional(),
  address: z.string().optional()
});

// Voucher create/edit schema
export const voucherSchema = z.object({
  code: z.string().optional(),
  voucher_type: z.enum(['1 Stunde Reinigung kostenlos', '10% Rabatt im ersten Monat']),
  status: z.enum(['aktiv', 'noch_nicht_aktiviert', 'benutzt', 'abgelaufen', 'storniert']).default('noch_nicht_aktiviert'),
  customer_id: z.string().uuid().optional().nullable(),
  customer_name: z.string().optional().nullable(),
  customer_email: z.string().optional().nullable(),
  customer_phone: z.string().optional().nullable(),
  company_name: z.string().optional().nullable(),
  service_type: z.string().optional().nullable(),
  discount_type: z.string().optional().nullable(),
  discount_value: z.coerce.number().optional().nullable(),
  valid_until: z.string().optional().nullable(),
  internal_notes: z.string().optional().nullable()
});
