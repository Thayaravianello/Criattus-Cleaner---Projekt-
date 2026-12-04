import { supabaseService } from './supabase.service.js';
import { generateVoucherCode } from '../utils/generateVoucherCode.js';

// Valid service matches for '1 Stunde Reinigung kostenlos' (Private/Quick gigs)
const HOURLY_VALID_SERVICES = [
  'private haushaltsreinigung',
  'airbnb-reinigung',
  'ferienwohnung-reinigung',
  'büroreinigung',
  'praxisreinigung',
  'apothekenreinigung',
  'grundreinigung',
  'einmalige reinigung',
  'privat',
  'ferien',
  'büro',
  'praxis',
  'apotheke'
];

// Valid service matches for '10% Rabatt im ersten Monat' (Contracts/Properties)
const CONTRACT_VALID_SERVICES = [
  'hausverwaltung',
  'mehrfamilienhaus',
  'wohnanlage',
  'regelmäßige treppenhausreinigung',
  'monatliche reinigungsverträge',
  'treppenhaus',
  'monatsvertrag',
  'gewerbekunde'
];

export const voucherService = {
  /**
   * Generates a new voucher, saving it to database/mock storage
   */
  async createVoucher(data) {
    const code = data.code || generateVoucherCode();
    
    const voucherData = {
      code: code.toUpperCase(),
      voucher_type: data.voucher_type,
      status: data.status || 'noch_nicht_aktiviert',
      customer_id: data.customer_id || null,
      customer_name: data.customer_name || '',
      customer_email: data.customer_email || '',
      customer_phone: data.customer_phone || '',
      company_name: data.company_name || '',
      service_type: data.service_type || '',
      discount_type: data.voucher_type === '10% Rabatt im ersten Monat' ? 'Percentage' : 'Hour',
      discount_value: data.voucher_type === '10% Rabatt im ersten Monat' ? 10 : 1,
      valid_until: data.valid_until || null,
      internal_notes: data.internal_notes || '',
    };

    return await supabaseService.createVoucher(voucherData);
  },

  /**
   * Validates a voucher for a given service category
   */
  async validateVoucher(code, serviceType = '') {
    if (!code) {
      return { isValid: false, error: 'Bitte geben Sie einen Gutschein-Code ein.' };
    }

    const voucher = await supabaseService.getVoucherByCode(code.toUpperCase());
    
    if (!voucher) {
      return { isValid: false, error: 'Der eingegebene Gutscheincode ist ungültig oder existiert nicht.' };
    }

    // Check status
    if (voucher.status === 'noch_nicht_aktiviert') {
      return { isValid: false, error: 'Dieser Gutschein ist noch nicht aktiviert. Bitte kontaktieren Sie den Support.' };
    }
    if (voucher.status === 'benutzt') {
      return { isValid: false, error: 'Dieser Gutschein-Code wurde bereits eingelöst.' };
    }
    if (voucher.status === 'abgelaufen') {
      return { isValid: false, error: 'Dieser Gutschein-Code ist leider bereits abgelaufen.' };
    }
    if (voucher.status === 'storniert') {
      return { isValid: false, error: 'Dieser Gutschein wurde storniert.' };
    }

    // Check expiration date
    if (voucher.valid_until) {
      const today = new Date();
      const expiry = new Date(voucher.valid_until);
      // Strip hours to compare dates only
      today.setHours(0,0,0,0);
      expiry.setHours(0,0,0,0);
      
      if (today > expiry) {
        // Update status in DB as expired asynchronously
        supabaseService.updateVoucher(voucher.id, { status: 'abgelaufen' }).catch(console.error);
        return { isValid: false, error: 'Dieser Gutschein-Code ist leider abgelaufen.' };
      }
    }

    // Verify service category eligibility if serviceType is specified
    if (serviceType) {
      const normalizedService = serviceType.toLowerCase();
      
      if (voucher.voucher_type === '1 Stunde Reinigung kostenlos') {
        const isCompatible = HOURLY_VALID_SERVICES.some(s => normalizedService.includes(s));
        if (!isCompatible) {
          return { 
            isValid: false, 
            error: 'Dieser Gutschein für "1 Stunde kostenlos" gilt nur für Kurzzeitreinigungen, private Haushalte, Airbnb, Ferienwohnungen, Praxen und Apotheken.' 
          };
        }
      } else if (voucher.voucher_type === '10% Rabatt im ersten Monat') {
        const isCompatible = CONTRACT_VALID_SERVICES.some(s => normalizedService.includes(s));
        if (!isCompatible) {
          return { 
            isValid: false, 
            error: 'Dieser Gutschein für "10% Rabatt" gilt nur für Hausverwaltungen, Mehrfamilienhäuser und regelmäßige Treppenhausreinigungen.' 
          };
        }
      }
    }

    return {
      isValid: true,
      voucher: {
        id: voucher.id,
        code: voucher.code,
        voucher_type: voucher.voucher_type,
        status: voucher.status,
        discount_type: voucher.discount_type,
        discount_value: voucher.discount_value,
        customer_name: voucher.customer_name,
        company_name: voucher.company_name,
        valid_until: voucher.valid_until
      }
    };
  },

  /**
   * Redeems a voucher code, marking it as used
   */
  async redeemVoucher(code) {
    const check = await this.validateVoucher(code);
    if (!check.isValid) {
      throw new Error(check.error);
    }

    const { voucher } = check;
    return await supabaseService.updateVoucher(voucher.id, {
      status: 'benutzt',
      used_at: new Date().toISOString()
    });
  }
};
