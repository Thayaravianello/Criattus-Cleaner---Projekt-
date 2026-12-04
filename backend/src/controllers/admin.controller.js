import { supabaseService } from '../services/supabase.service.js';
import { customerSchema } from '../utils/validation.js';

/**
 * Serves aggregated stat summaries for the main Admin dashboard components
 */
export async function getDashboardStats(req, res, next) {
  try {
    const customers = await supabaseService.getCustomers();
    const vouchers = await supabaseService.getVouchers();
    const bookings = await supabaseService.getBookings();

    // Aggregates dashboard analytics safely
    const totalCustomers = customers.length;
    const totalVouchers = vouchers.length;
    
    const activeVouchers = vouchers.filter(v => v.status === 'aktiv').length;
    const redeemedVouchers = vouchers.filter(v => v.status === 'benutzt').length;
    
    const pendingBookings = bookings.filter(b => b.status === 'pending').length;

    return res.status(200).json({
      success: true,
      stats: {
        totalCustomers,
        totalVouchers,
        activeVouchers,
        redeemedVouchers,
        pendingBookings,
        recentBookingsCount: bookings.length
      }
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Fetch list of registered customers
 */
export async function listCustomers(req, res, next) {
  try {
    const data = await supabaseService.getCustomers();
    return res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Create a new customer manually from Admin Portal
 */
export async function createCustomer(req, res, next) {
  try {
    const validated = customerSchema.parse(req.body);
    const newCustomer = await supabaseService.createCustomer(validated);
    
    return res.status(201).json({
      success: true,
      message: 'Kunde wurde erfolgreich registriert.',
      data: newCustomer
    });
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({
        success: false,
        error: 'Datenüberprüfung fehlgeschlagen.',
        details: error.errors.map(e => e.message)
      });
    }
    next(error);
  }
}

/**
 * Edit an existing customer
 */
export async function updateCustomer(req, res, next) {
  try {
    const { id } = req.params;
    const updated = await supabaseService.updateCustomer(id, req.body);
    
    return res.status(200).json({
      success: true,
      message: 'Kundeninformationen erfolgreich aktualisiert.',
      data: updated
    });
  } catch (error) {
    next(error);
  }
}
