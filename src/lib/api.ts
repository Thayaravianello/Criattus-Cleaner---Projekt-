
import { QuoteData } from "../types";

// Prefer relative paths to avoid multi-domain / CORS / www vs non-www issues
const API_BASE_URL = '';

export async function fetchAPI(endpoint: string, options: RequestInit = {}) {
  let token = localStorage.getItem('admin_token');
  
  // Fallback for development if configured
  if (!token && endpoint.startsWith('/api/admin/')) {
    token = import.meta.env.VITE_ADMIN_TOKEN || null;
  }

  const isLocalHost = typeof window !== 'undefined' && 
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  // In development, if VITE_API_URL is set, we can use it to hit the local backend or remote test server.
  // In production, we always use relative URLs to support multi-domain correctly.
  let apiBase = '';
  if (isLocalHost && import.meta.env.VITE_API_URL) {
    apiBase = import.meta.env.VITE_API_URL;
    if (apiBase.endsWith('/')) {
      apiBase = apiBase.slice(0, -1);
    }
  }

  // Ensure clean format of endpoint
  let cleanPath = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  if (!endpoint.startsWith('http') && !cleanPath.startsWith('/api') && !cleanPath.startsWith('/uploads')) {
    cleanPath = `/api${cleanPath}`;
  }
  const finalUrl = endpoint.startsWith('http') ? endpoint : `${apiBase}${cleanPath}`;

  const headers: Record<string, string> = {
    ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...options.headers,
  } as any;

  // Log requests securely
  if (endpoint.includes('/api/auth/admin/login')) {
    console.log("Admin login request URL:", finalUrl);
    console.log("Admin token exists:", Boolean(import.meta.env.VITE_ADMIN_TOKEN));
  }

  try {
    const response = await fetch(finalUrl, {
      ...options,
      headers,
    });

    if (!response.ok) {
      // Robust error parsing
      const errorText = await response.text().catch(() => 'An unknown error occurred');
      let errorMessage = errorText;
      try {
        const parsed = JSON.parse(errorText);
        errorMessage = parsed.error || parsed.message || errorText;
      } catch (e) {
        // Not a JSON
      }
      throw new Error(errorMessage || `API error ${response.status}`);
    }

    return response.json();
  } catch (error: any) {
    console.error("API request failed:", finalUrl, error);
    throw error;
  }
}

export const api = {
  // Public
  async health() {
    return fetchAPI('/api/health');
  },
  
  async sendContactForm(data: any) {
    return fetchAPI('/api/contact', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  
  async sendAppointmentForm(data: any) {
    return fetchAPI('/api/appointments', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  
  async sendQuoteForm(data: any) {
    return fetchAPI('/api/quotes', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  // Auth
  async adminLogin(data: any) {
    const result = await fetchAPI('/api/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (result.success && result.token) {
      localStorage.setItem('admin_token', result.token);
    }
    return result;
  },

  // Admin
  async getAdminDashboard() {
    return fetchAPI('/api/admin/dashboard');
  },
  
  async getAdminAppointments() {
    return fetchAPI('/api/admin/appointments');
  },
  
  async getAdminContacts() {
    return fetchAPI('/api/admin/contact');
  },
  
  async getAdminClients() {
    return fetchAPI('/api/admin/clients');
  },
  
  async createAdminClient(data: any) {
    return fetchAPI('/api/admin/clients', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
  
  async updateAdminClient(id: string, data: any) {
    return fetchAPI(`/api/admin/clients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },
  
  async deleteAdminClient(id: string) {
    return fetchAPI(`/api/admin/clients/${id}`, {
      method: 'DELETE',
    });
  },

  async getSepaClients() {
    return fetchAPI('/api/admin/sepa-clients');
  },

  async createSepaClient(data: any) {
    return fetchAPI('/api/admin/sepa-clients', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateSepaClient(id: string, data: any) {
    return fetchAPI(`/api/admin/sepa-clients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  async deleteSepaClient(id: string) {
    return fetchAPI(`/api/admin/sepa-clients/${id}`, {
      method: 'DELETE',
    });
  },

  async sendPortalAccess(id: string) {
    return fetchAPI(`/api/admin/clients/${id}/send-portal-access`, {
      method: 'POST',
    });
  },

  async getAdminQuotes() {
    return fetchAPI('/api/admin/quotes');
  },

  async getEmailLogs() {
    return fetchAPI('/api/admin/email-logs');
  },

  async getBookedDates() {
    return fetchAPI('/api/availability');
  },

  async getAvailability(date: string) {
    return fetchAPI(`/api/availability?date=${date}`);
  },
  
  async updateAppointmentStatus(id: string, status: string) {
    return fetchAPI(`/api/admin/appointments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  async sendReferral(data: any) {
    return fetchAPI('/api/referrals', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async validateVoucher(code: string, serviceType?: string) {
    return fetchAPI('/api/vouchers/validate', {
      method: 'POST',
      body: JSON.stringify({ code, serviceType }),
    });
  },

  async redeemVoucher(code: string) {
    return fetchAPI('/api/vouchers/redeem', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  },

  async getAdminReferrals() {
    return fetchAPI('/api/admin/referrals');
  },

  async createAdminReferral(data: any) {
    return fetchAPI('/api/admin/referrals', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  async updateAdminReferral(id: string, data: any) {
    return fetchAPI(`/api/admin/referrals/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  async deleteAdminReferral(id: string) {
    return fetchAPI(`/api/admin/referrals/${id}`, {
      method: 'DELETE',
    });
  }
};
