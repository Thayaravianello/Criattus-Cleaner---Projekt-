import { createClient } from '@supabase/supabase-js';

let supabaseClient = null;

/**
 * Lazily configures and retrieves the Supabase client to support local development
 * even if environment variables are not yet populated.
 */
export function getSupabase() {
  if (!supabaseClient) {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      console.warn('[Supabase Service] WARNING: SUPABASE_URL or keys are missing. Running in mock-fallback database state.');
      return null;
    }
    
    supabaseClient = createClient(supabaseUrl, supabaseKey);
  }
  return supabaseClient;
}

/**
 * Service orchestrating Supabase queries
 */
export const supabaseService = {
  // Customers DB operations
  async getCustomers() {
    const db = getSupabase();
    if (!db) return mockDatabase.customers;

    const { data, error } = await db
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  async createCustomer(customerData) {
    const db = getSupabase();
    if (!db) {
      const newCustomer = { id: crypto.randomUUID(), ...customerData, created_at: new Date().toISOString() };
      mockDatabase.customers.unshift(newCustomer);
      return newCustomer;
    }

    const { data, error } = await db
      .from('customers')
      .insert([customerData])
      .select();

    if (error) throw error;
    return data[0];
  },

  async updateCustomer(id, customerData) {
    const db = getSupabase();
    if (!db) {
      const idx = mockDatabase.customers.findIndex(c => c.id === id);
      if (idx !== -1) {
        mockDatabase.customers[idx] = { ...mockDatabase.customers[idx], ...customerData, updated_at: new Date().toISOString() };
        return mockDatabase.customers[idx];
      }
      throw new Error('Kunde nicht gefunden.');
    }

    const { data, error } = await db
      .from('customers')
      .update(customerData)
      .eq('id', id)
      .select();

    if (error) throw error;
    return data[0];
  },

  // Vouchers DB operations
  async getVouchers() {
    const db = getSupabase();
    if (!db) return mockDatabase.vouchers;

    const { data, error } = await db
      .from('vouchers')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  async getVoucherByCode(code) {
    const db = getSupabase();
    if (!db) {
      return mockDatabase.vouchers.find(v => v.code.toUpperCase() === code.toUpperCase()) || null;
    }

    const { data, error } = await db
      .from('vouchers')
      .select('*')
      .eq('code', code.toUpperCase())
      .single();

    if (error && error.code !== 'PGRST116') throw error; // PGRST116 means no records found
    return data;
  },

  async createVoucher(voucherData) {
    const db = getSupabase();
    if (!db) {
      const newVoucher = { id: crypto.randomUUID(), ...voucherData, created_at: new Date().toISOString() };
      mockDatabase.vouchers.unshift(newVoucher);
      return newVoucher;
    }

    const { data, error } = await db
      .from('vouchers')
      .insert([voucherData])
      .select();

    if (error) throw error;
    return data[0];
  },

  async updateVoucher(id, voucherData) {
    const db = getSupabase();
    if (!db) {
      const idx = mockDatabase.vouchers.findIndex(v => v.id === id);
      if (idx !== -1) {
        mockDatabase.vouchers[idx] = { ...mockDatabase.vouchers[idx], ...voucherData, updated_at: new Date().toISOString() };
        return mockDatabase.vouchers[idx];
      }
      throw new Error('Gutschein nicht gefunden');
    }

    const { data, error } = await db
      .from('vouchers')
      .update(voucherData)
      .eq('id', id)
      .select();

    if (error) throw error;
    return data[0];
  },

  // Contact requests DB
  async createContactRequest(contactData) {
    const db = getSupabase();
    if (!db) return { id: crypto.randomUUID(), ...contactData, created_at: new Date().toISOString() };

    const { data, error } = await db
      .from('contact_requests')
      .insert([contactData])
      .select();

    if (error) throw error;
    return data[0];
  },

  // Quote requests DB
  async createQuoteRequest(quoteData) {
    const db = getSupabase();
    if (!db) return { id: crypto.randomUUID(), ...quoteData, created_at: new Date().toISOString() };

    const { data, error } = await db
      .from('quote_requests')
      .insert([quoteData])
      .select();

    if (error) throw error;
    return data[0];
  },

  // Bookings DB
  async createBooking(bookingData) {
    const db = getSupabase();
    if (!db) return { id: crypto.randomUUID(), ...bookingData, created_at: new Date().toISOString() };

    const { data, error } = await db
      .from('bookings')
      .insert([bookingData])
      .select();

    if (error) throw error;
    return data[0];
  },

  async getBookings() {
    const db = getSupabase();
    if (!db) return mockDatabase.bookings;

    const { data, error } = await db
      .from('bookings')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }
};

// --- Mock Fallback Database ---
const mockDatabase = {
  customers: [
    {
      id: 'cust-1',
      name: 'Michael Schmidt',
      email: 'm.schmidt@berlin-verwaltung.de',
      phone: '+49 172 9876543',
      company_name: 'Schmidt Hausverwaltungen GmbH',
      customer_type: 'Gewerbekunde',
      address: 'Kurfürstendamm 102, 10711 Berlin',
      created_at: new Date().toISOString()
    },
    {
      id: 'cust-2',
      name: 'Sabine Weber',
      email: 'sabine.weber@gmx.de',
      phone: '+49 151 1234567',
      company_name: '',
      customer_type: 'Privatkunde',
      address: 'Müllerstraße 45, 13353 Berlin',
      created_at: new Date().toISOString()
    }
  ],
  vouchers: [
    {
      id: 'vouch-1',
      code: 'GESCHENK-2026-X7K92',
      voucher_type: '1 Stunde Reinigung kostenlos',
      status: 'aktiv',
      customer_name: 'Sabine Weber',
      customer_email: 'sabine.weber@gmx.de',
      customer_phone: '+49 151 1234567',
      company_name: '',
      service_type: 'Private Haushaltsreinigung',
      discount_type: 'Hour',
      discount_value: 1,
      valid_until: '2026-12-31',
      internal_notes: 'Empfehlungsprämie für Sabine Weber'
    },
    {
      id: 'vouch-2',
      code: 'GESCHENK-2026-RAB10',
      voucher_type: '10% Rabatt im ersten Monat',
      status: 'noch_nicht_aktiviert',
      customer_name: 'Michael Schmidt',
      customer_email: 'm.schmidt@berlin-verwaltung.de',
      customer_phone: '+49 172 9876543',
      company_name: 'Schmidt Hausverwaltungen GmbH',
      service_type: 'Regelmäßige Treppenhausreinigung',
      discount_type: 'Percentage',
      discount_value: 10,
      valid_until: '2026-09-30',
      internal_notes: 'Neukundengewinnung Treppenhaus'
    }
  ],
  bookings: []
};
