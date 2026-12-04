import { bookingSchema } from '../utils/validation.js';
import { supabaseService } from '../services/supabase.service.js';
import { voucherService } from '../services/voucher.service.js';
import { resendService } from '../services/resend.service.js';

export async function handleBookingRequest(req, res, next) {
  try {
    // 1. Validate payload
    const validatedData = bookingSchema.parse(req.body);

    let voucherInfo = null;

    // 2. Optional Coupon validation and application
    if (validatedData.voucherCode) {
      const voucherCheck = await voucherService.validateVoucher(
        validatedData.voucherCode, 
        validatedData.serviceType
      );

      if (!voucherCheck.isValid) {
        return res.status(400).json({
          success: false,
          error: `Gutscheinfehler: ${voucherCheck.error}`
        });
      }
      
      voucherInfo = voucherCheck.voucher;
    }

    // 3. Register booking in Database
    const savedBooking = await supabaseService.createBooking(validatedData);

    // 4. Mark voucher as used if applicable
    if (voucherInfo) {
      try {
        await voucherService.redeemVoucher(validatedData.voucherCode);
      } catch (redeemErr) {
        console.error('[Booking Controller] Failed to mark voucher as used:', redeemErr.message);
      }
    }

    // 5. Trigger Resend emails asynchronously
    try {
      await resendService.sendBookingEmail({
        ...validatedData,
        estimatedPrice: req.body.estimatedPrice
      });
    } catch (emailError) {
      console.error('[Booking Controller] Despatch emails failed:', emailError.message);
    }

    return res.status(201).json({
      success: true,
      message: 'Ihre Buchung wurde erfolgreich registriert und wird nun geprüft!',
      data: savedBooking
    });
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({
        success: false,
        error: 'Fehler bei den Buchungsdaten.',
        details: error.errors.map(e => e.message)
      });
    }
    next(error);
  }
}
