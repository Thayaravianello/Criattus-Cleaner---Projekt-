import { quoteFormSchema } from '../utils/validation.js';
import { supabaseService } from '../services/supabase.service.js';
import { resendService } from '../services/resend.service.js';

export async function handleQuoteRequest(req, res, next) {
  try {
    // 1. Parse schemas
    const validatedData = quoteFormSchema.parse(req.body);

    // 2. Persist in DB
    const savedQuote = await supabaseService.createQuoteRequest(validatedData);

    // 3. Email client and administrative channels
    try {
      await resendService.sendQuoteRequestEmail(validatedData);
    } catch (emailError) {
      console.error('[Quote Controller] Failed to dispatch Resend quote email:', emailError.message);
    }

    return res.status(201).json({
      success: true,
      message: 'Ihr unverbindliches Angebot wurde berechnet und per E-Mail versendet.',
      data: savedQuote
    });
  } catch (error) {
    if (error.name === 'ZodError') {
      return res.status(400).json({
        success: false,
        error: 'Fehlende oder ungültige Parameter für das Angebot.',
        details: error.errors.map(e => e.message)
      });
    }
    next(error);
  }
}
