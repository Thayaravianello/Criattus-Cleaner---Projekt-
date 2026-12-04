/**
 * Central integration service for frontend -> backend communication.
 * This service connects to the Express Node.js backend deployed at VITE_API_BASE_URL.
 */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

/**
 * Helper to fetch with JSON support and Bearer Authentication
 */
async function request(endpoint, options = {}) {
  const token = localStorage.getItem('admin_token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    const parsedData = await response.json().catch(() => ({}));
    
    if (!response.ok) {
      throw new Error(parsedData.error || response.statusText || 'An error occurred during communication.');
    }

    return parsedData;
  } catch (err) {
    console.error(`[API client error on ${endpoint}]:`, err);
    throw err;
  }
}

/**
 * Central API client
 */
export const api = {
  // 1. Submit contact form message
  async sendContactForm(data) {
    return request('/api/contact', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // 2. Submit pricing estimate/offer request 
  async sendQuoteRequest(data) {
    return request('/api/quote', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // 3. Submit cleaning booking appointment reservation
  async sendBookingRequest(data) {
    return request('/api/booking', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // 4. Create new voucher code (Admin Portal)
  async createVoucher(data) {
    return request('/api/vouchers/create', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // 5. Check if coupon fits restrictions & validity
  async validateVoucher(code, serviceType = '') {
    return request('/api/vouchers/validate', {
      method: 'POST',
      body: JSON.stringify({ code, serviceType }),
    });
  },

  // 6. Redeem/Consume voucher code
  async redeemVoucher(code) {
    return request('/api/vouchers/redeem', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  },

  // 7. Get all generated vouchers
  async getVouchers() {
    return request('/api/vouchers');
  },

  // 8. Fetch registered customer list
  async getCustomers() {
    return request('/api/admin/customers');
  },

  // 9. Manually save new customer credentials
  async createCustomer(data) {
    return request('/api/admin/customers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // 10. Update editable client variables
  async updateCustomer(id, data) {
    return request(`/api/admin/customers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }
};
export default api;
