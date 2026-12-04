import { voucherService } from '../services/voucher.service.js';
import { supabaseService } from '../services/supabase.service.js';
import { resendService } from '../services/resend.service.js';

/**
 * Handle public validation of the voucher code before checkout/booking
 */
export async function validateVoucher(req, res, next) {
  try {
    const { code, serviceType } = req.body;
    
    if (!code) {
      return res.status(400).json({
        success: false,
        error: 'Der Gutschein-Code ist erforderlich.'
      });
    }

    const result = await voucherService.validateVoucher(code, serviceType);
    
    if (!result.isValid) {
      return res.status(400).json({
        success: false,
        error: result.error
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Gutschein ist aktiv und gültig!',
      voucher: result.voucher
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Redeems/consumes a voucher code
 */
export async function redeemVoucher(req, res, next) {
  try {
    const { code } = req.body;
    
    if (!code) {
      return res.status(400).json({
        success: false,
        error: 'Gutscheincode ist erforderlich.'
      });
    }

    const updatedVoucher = await voucherService.redeemVoucher(code);

    return res.status(200).json({
      success: true,
      message: 'Gutschein erfolgreich eingelöst.',
      data: updatedVoucher
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      error: error.message || 'Einlösung fehlgeschlagen.'
    });
  }
}

/**
 * Create a brand new voucher code
 */
export async function createVoucher(req, res, next) {
  try {
    const newVoucher = await voucherService.createVoucher(req.body);

    // If client email exists, notify them directly with details
    if (newVoucher.customer_email && newVoucher.status === 'aktiv') {
      try {
        await resendService.sendVoucherCodeEmail({
          customerName: newVoucher.customer_name || 'Sehr geehrter Kunde',
          customerEmail: newVoucher.customer_email,
          voucherCode: newVoucher.code,
          voucherType: newVoucher.voucher_type,
          validUntil: newVoucher.valid_until
        });
      } catch (emailError) {
        console.error('[Voucher Controller] Notification email failed:', emailError.message);
      }
    }

    return res.status(201).json({
      success: true,
      message: 'Der Gutschein wurde erfolgreich angelegt.',
      data: newVoucher
    });
  } catch (error) {
    next(error);
  }
}

/**
 * List all generated vouchers in database
 */
export async function listVouchers(req, res, next) {
  try {
    const list = await supabaseService.getVouchers();
    return res.status(200).json({
      success: true,
      data: list
    });
  } catch (error) {
    next(error);
  }
}
