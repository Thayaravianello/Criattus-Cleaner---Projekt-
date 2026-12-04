import { contactFormSchema } from '../utils/validation.js';
import { supabaseService } from '../services/supabase.service.js';
import { resendService } from '../services/resend.service.js';

export async function handleContactRequest(req, res, next) {
  try {
    // 1. Validate payload
    const validatedData = contactFormSchema.parse(req.body);

    // 2. Register contact in Database
    const savedContact = await supabaseService.createContactRequest(validatedData);

    // 3. Dispatch emails asynchronously via Resend
    try {
      await resendService.sendContactEmail(validatedData);
    } catch (emailError) {
      console.error('[Contact Controller] Email failed to send:', emailError.message);
      // We don't fail the whole user response if email service drops out, but we flag it
    }

    return res.status(201).json({
      success: true,
      message: 'Vielen Dank! Ihre Kontaktanfrage wurde erfolgreich übermittelt.',
      data: savedContact
    });
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({
        success: false,
        error: 'Fehler bei der Datenüberprüfung.',
        details: error.errors.map(e => e.message)
      });
    }
    next(error);
  }
}
