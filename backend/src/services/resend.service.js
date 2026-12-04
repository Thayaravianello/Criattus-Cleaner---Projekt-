import { Resend } from 'resend';

let resendClient = null;

/**
 * Lazily gets or builds the Resend SDK client to prevent startup failures.
 */
function getResend() {
  if (!resendClient) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      console.warn('[Resend Service] WARNING: RESEND_API_KEY is not configured in .env file.');
      return null;
    }
    resendClient = new Resend(apiKey);
  }
  return resendClient;
}

/**
 * Sends a generic HTML email utilizing Resend
 */
async function sendEmail({ to, subject, html }) {
  const client = getResend();
  const fromEmail = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
  
  if (!client) {
    console.log(`[Resend Mock Email Log]
      To: ${to}
      From: ${fromEmail}
      Subject: ${subject}
      Body Snippet: ${html.substring(0, 300)}...
    `);
    return { success: true, mock: true, message: 'Resend API Key missing, email logged in console.' };
  }

  try {
    const data = await client.emails.send({
      from: `Criattus Solutions <${fromEmail}>`,
      to,
      subject,
      html,
    });
    console.log('[Resend Service] Email sent successfully:', data.id);
    return { success: true, id: data.id };
  } catch (error) {
    console.error('[Resend Service] Failed to dispatch email:', error);
    throw error;
  }
}

export const resendService = {
  /**
   * 1. Send Contact Message confirmation to client & notification to Admin
   */
  async sendContactEmail(contactData) {
    const { name, email, phone, serviceType, message } = contactData;
    
    // Client Email HTML
    const clientHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #2563eb;">Vielen Dank für Ihre Kontaktanfrage!</h2>
        <p>Hallo <strong>${name}</strong>,</p>
        <p>Wir haben Ihre Anfrage erhalten und werden uns so schnell wie möglich bei Ihnen melden.</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;"/>
        <h3>Zusammenfassung Ihrer Daten:</h3>
        <ul style="list-style: none; padding: 0;">
          <li><strong>Dienstleistung:</strong> ${serviceType || 'Allgemeine Anfrage'}</li>
          <li><strong>E-Mail:</strong> ${email}</li>
          <li><strong>Telefon:</strong> ${phone || 'Nicht angegeben'}</li>
          <li><strong>Ihre Nachricht:</strong><br/><span style="font-style: italic; color: #4b5563;">"${message}"</span></li>
        </ul>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;"/>
        <p style="font-size: 12px; color: #64748b;">Criattus Solutions Cleaner &bull; Gewerbliche &amp; private Dienstleistungen</p>
      </div>
    `;

    // Admin Notifier HTML
    const adminHtml = `
      <div style="font-family: Arial, sans-serif; background-color: #f8fafc; padding: 30px;">
        <div style="background-color: white; max-width: 600px; margin: 0 auto; padding: 20px; border-radius: 8px; border: 1px solid #e2e8f0;">
          <h2 style="color: #0f172a; border-bottom: 2px solid #2563eb; padding-bottom: 10px;">NEUE KONTAKTANFRAGE</h2>
          <p><strong>Name des Absenders:</strong> ${name}</p>
          <p><strong>E-Mail-Adresse:</strong> ${email}</p>
          <p><strong>Telefonnummer:</strong> ${phone || 'Keine Angabe'}</p>
          <p><strong>Gewünschter Service:</strong> ${serviceType || 'Allgemeine Anfrage'}</p>
          <p><strong>Nachricht:</strong></p>
          <div style="background-color: #f1f5f9; padding: 15px; border-radius: 6px; font-style: italic;">
            ${message}
          </div>
        </div>
      </div>
    `;

    // Send emails
    await sendEmail({ to: email, subject: 'Bestätigung Ihrer Kontaktanfrage', html: clientHtml });
    
    const adminEmail = process.env.ADMIN_RECEIVER_EMAIL;
    if (adminEmail) {
      await sendEmail({ to: adminEmail, subject: `🚨 NEUE ANFRAGE - ${name} - ${serviceType || 'Allgemein'}`, html: adminHtml });
    }
  },

  /**
   * 2. Send Quotation/Quote Offer Confirmation and Admin Alert (Anfrage für Reinigung)
   */
  async sendQuoteRequestEmail(quoteData) {
    const { name, email, phone, address, serviceType, propertySize, frequency, estimatedPrice, message } = quoteData;

    const clientHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #2563eb;">Ihr unverbindliches Angebot liegt bereit!</h2>
        <p>Sehr geehrte(r) <strong>${name}</strong>,</p>
        <p>Vielen Dank für das Vertrauen. Wir haben Ihre Daten analysiert und ein erstes Angebot berechnet.</p>
        
        <div style="background-color: #f8fafc; border-left: 4px solid #2563eb; padding: 15px; margin: 20px 0; border-radius: 0 8px 8px 0;">
          <h3 style="margin-top: 0; color: #1e3a8a;">Geschätzte Investition:</h3>
          <p style="font-size: 24px; font-weight: bold; color: #2563eb; margin: 5px 0;">ca. ${estimatedPrice ? `${estimatedPrice} €` : 'Auf Anfrage'}</p>
          <p style="font-size: 12px; color: #64748b; margin-bottom: 0;">*Dieser Preis ist ein Richtwert basierend auf Ihren Angaben.</p>
        </div>

        <h3>Angebotseinzelheiten:</h3>
        <table style="width: 100%; border-collapse: collapse;">
          <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 8px; font-weight: bold;">Leistungsart:</td><td style="padding: 8px;">${serviceType}</td></tr>
          <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 8px; font-weight: bold;">Fläche / Objekt:</td><td style="padding: 8px;">${propertySize} m²</td></tr>
          <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 8px; font-weight: bold;">Häufigkeit:</td><td style="padding: 8px;">${frequency}</td></tr>
          <tr style="border-bottom: 1px solid #f1f5f9;"><td style="padding: 8px; font-weight: bold;">Adresse:</td><td style="padding: 8px;">${address}</td></tr>
        </table>

        ${message ? `<p><strong>Ihre Anmerkungen:</strong> ${message}</p>` : ''}

        <p style="margin-top:25px;">Ein Experte aus unserem Team wird sich in den nächsten 24 Stunden telefonisch oder per E-Mail bei Ihnen melden, um Details zu besprechen.</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 25px 0;"/>
        <p style="font-size: 11px; color: #94a3b8; text-align: center;">Criattus Solutions Cleaner &bull; Service &amp; Vertrauen</p>
      </div>
    `;

    const adminEmail = process.env.ADMIN_RECEIVER_EMAIL;
    if (adminEmail) {
      const adminHtml = `
        <div style="font-family: Arial, sans-serif; background-color: #f1f5f9; padding: 25px;">
          <div style="background-color: white; max-width: 600px; margin: 0 auto; padding: 25px; border-radius: 8px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
            <h2 style="color: #b45309; border-bottom: 2px solid #b45309; padding-bottom: 10px;">📈 BRANDNEUE ANGEBOTSANFRAGE</h2>
            <p><strong>Name des Leads:</strong> ${name}</p>
            <p><strong>E-Mail:</strong> ${email}</p>
            <p><strong>Telefon:</strong> ${phone || 'Keine Angabe'}</p>
            <p><strong>Objekt-Adresse:</strong> ${address}</p>
            <p><strong>Reinigungskategorie:</strong> ${serviceType}</p>
            <p><strong>Grundstücksgröße:</strong> ${propertySize} m²</p>
            <p><strong>Intervall:</strong> ${frequency}</p>
            <p><strong>Vorkalkulierter Preis:</strong> ${estimatedPrice} €</p>
            <p><strong>Interne Nachricht:</strong> ${message || 'Keine'}</p>
          </div>
        </div>
      `;
      await sendEmail({ to: adminEmail, subject: `💰 NEUES ANGEBOT - ${propertySize}m² ${serviceType} von ${name}`, html: adminHtml });
    }

    await sendEmail({ to: email, subject: 'Ihr kostenloses Preisangebot - Criattus Solutions', html: clientHtml });
  },

  /**
   * 3. Send Booking/Appointment schedule detail (Termin / Buchungsanfrage) & Airbnb-specific flows
   */
  async sendBookingEmail(bookingData) {
    const { name, email, phone, serviceType, address, date, time, notes, voucherCode, estimatedPrice } = bookingData;
    
    // Check if it's Airbnb
    const isAirbnb = serviceType.toLowerCase().includes('airbnb') || serviceType.toLowerCase().includes('b&b');

    const clientHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e1e8ed; border-radius: 12px; background: linear-gradient(180deg, #ffffff 0%, #fcfdfe 100%);">
        <div style="text-align: center; margin-bottom: 20px;">
          <span style="background-color: #dbeafe; color: #1e40af; font-size: 11px; font-weight: bold; padding: 6px 12px; border-radius: 20px; uppercase; tracking: 1px;">
            ${isAirbnb ? 'Airbnb-Reinigungsservice' : 'Reinigungs-Terminanfrage'}
          </span>
        </div>
        
        <h2>Bestätigung Ihrer Terminanfrage!</h2>
        <p>Hallo <strong>${name}</strong>,</p>
        <p>Wir freuen uns, den folgenden Termin für Sie vorzubereiten. Ein Mitarbeiter wird die Buchung prüfen und zeitnah freischalten.</p>
        
        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; margin: 20px 0;">
          <h4 style="margin: 0 0 10px 0; color: #0f172a; text-transform: uppercase;">Termindaten:</h4>
          <p style="margin: 4px 0;">📅 <strong>Datum:</strong> ${date.split('-').reverse().join('.')}</p>
          <p style="margin: 4px 0;">🕒 <strong>Zeitfenster:</strong> ca. ${time} Uhr</p>
          <p style="margin: 4px 0;">📍 <strong>Adresse:</strong> ${address}</p>
          <p style="margin: 4px 0;">🧼 <strong>Dienstleistung:</strong> ${serviceType}</p>
          ${voucherCode ? `<p style="margin: 4px 0; color:#16a34a;">🎟️ <strong>Gutscheincode:</strong> ${voucherCode} (Wird bei Rechnungsstellung berücksichtigt)</p>` : ''}
        </div>

        ${notes ? `<p><strong>Wichtige Anweisungen:</strong> "${notes}"</p>` : ''}

        <div style="background-color:#eff6ff; border-radius:8px; padding:15px; text-align:center;">
          <p style="margin:0; font-size:13px; color:#1e40af;">Haben Sie Fragen? Kontaktieren Sie unseren Kundenservice per Whatsapp oder Telefon.</p>
        </div>
      </div>
    `;

    const adminEmail = process.env.ADMIN_RECEIVER_EMAIL;
    if (adminEmail) {
      const subjectTag = isAirbnb ? '🧹 AIRBNB REINIGUNG' : '📅 NEUE BUCHUNG';
      const adminHtml = `
        <div style="font-family: Arial, sans-serif; background-color: #0f172a; padding: 30px; color: #f1f5f9;">
          <div style="background-color: #1e293b; max-width: 600px; margin: 0 auto; padding: 25px; border-radius: 12px; border: 1px solid #334155;">
            <h2 style="color: #38bdf8; border-bottom: 1px solid #334155; padding-bottom: 10px; margin-top:0;">${subjectTag}</h2>
            <p><strong>Aktion von:</strong> ${name}</p>
            <p><strong>Telefon:</strong> ${phone}</p>
            <p><strong>E-Mail:</strong> ${email}</p>
            <p><strong>Datum:</strong> ${date}</p>
            <p><strong>Uhrzeit:</strong> ${time}</p>
            <p><strong>Adresse:</strong> ${address}</p>
            <p><strong>Kategorie:</strong> ${serviceType}</p>
            <p><strong>Gutschein:</strong> ${voucherCode || 'Keiner'}</p>
            <p><strong>Kundennotizen:</strong> ${notes || 'Keine'}</p>
          </div>
        </div>
      `;
      await sendEmail({ to: adminEmail, subject: `${subjectTag} am ${date.split('-').reverse().join('.')} - ${name}`, html: adminHtml });
    }

    await sendEmail({ to: email, subject: `Termin-Bestätigung: ${serviceType} am ${date.split('-').reverse().join('.')}`, html: clientHtml });
  },

  /**
   * 4. Confirmation of referral (Empfehlung erhalten)
   */
  async sendReferralConfirmationEmail(referralData) {
    const { referrerName, referrerEmail, referredCustomerName, serviceType } = referralData;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #16a34a;">Vielen Dank für Ihre Empfehlung! 🌸</h2>
        <p>Hallo <strong>${referrerName}</strong>,</p>
        <p>Wir freuen uns sehr, dass Sie uns an <strong>${referredCustomerName}</strong> weiterempfohlen haben.</p>
        <p>Sobald die erste Reinigung für das empfohlene Objekt abgeschlossen und bezahlt ist, aktivieren wir Ihren persönlichen Gutschein für die Gratisstunde oder den Treppenhausreinigung-Rabatt.</p>
        
        <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 15px; margin: 20px 0;">
          <p style="margin: 0; color: #166534; font-weight: bold;">Der Status Ihrer Prämie steht aktuell auf: "Wartet auf Aktivierung"</p>
        </div>

        <p>Vielen Dank für Ihre großartige Unterstützung!</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;"/>
        <p style="font-size: 12px; color: #64748b;">Criattus Solutions Cleaner Team</p>
      </div>
    `;

    await sendEmail({ to: referrerEmail, subject: 'Registrierung Ihrer Empfehlung - Criattus Solutions', html });
  },

  /**
   * 5. Send Gutschein-Code to client (Gutschein erstellt)
   */
  async sendVoucherCodeEmail(voucherData) {
    const { customerName, customerEmail, voucherCode, voucherType, validUntil } = voucherData;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #2563eb; border-radius: 12px; text-align: center; background-color: #fafafa;">
        <div style="padding: 20px 0;">
          <span style="font-size: 40px;">🎁</span>
        </div>
        <h2 style="color: #2563eb; margin-top: 0;">Ihr Gutschein ist da!</h2>
        <p>Hallo <strong>${customerName}</strong>,</p>
        <p>Als Dankeschön für Ihr Vertrauen oder Ihre erfolgreiche Empfehlung senden wir Ihnen Ihren persönlichen Gutschein-Code zu:</p>
        
        <div style="background-color: #ffffff; border: 2px dashed #2563eb; border-radius: 8px; padding: 15px 30px; margin: 25px auto; display: inline-block;">
          <span style="font-size: 11px; text-transform: uppercase; color: #64748b; font-weight: bold; letter-spacing: 1px; display: block;">Ihr Gutscheincode:</span>
          <span style="font-family: monospace; font-size: 22px; font-weight: bold; color: #1e3a8a; letter-spacing: 3px; display: block; margin-top: 5px;">${voucherCode}</span>
        </div>

        <div style="max-width: 400px; margin: 0 auto; text-align: left; background: #fff; padding: 15px; border-radius: 6px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
          <p style="margin: 4px 0; font-size: 13px;">🎯 <strong>Gutschein-Vorteil:</strong> ${voucherType}</p>
          <p style="margin: 4px 0; font-size: 13px;">📅 <strong>Gültig bis:</strong> ${validUntil ? validUntil.split('-').reverse().join('.') : 'Unbegrenzt'}</p>
        </div>

        <p style="font-size: 12px; color: #475569; margin-top: 25px;">Geben Sie diesen Code einfach bei Ihrer nächsten Buchung oder direkt Ihrem Reinigungsteam an.</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;"/>
        <p style="font-size: 11px; color: #94a3b8;">Criattus Solutions &bull; Ihr zuverlässiger Partner</p>
      </div>
    `;

    await sendEmail({ to: customerEmail, subject: `Ihr Gutscheincode: ${voucherCode} liegt für Sie bereit`, html });
  },

  /**
   * 6. Administrative alerts / Email alerts for backend actions
   */
  async sendAdminNotification({ subject, content }) {
    const adminEmail = process.env.ADMIN_RECEIVER_EMAIL;
    if (!adminEmail) return;

    const html = `
      <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f8fafc;">
        <div style="background-color: white; border-top: 4px solid #ef4444; padding: 20px; border-radius: 0 0 6px 6px;">
          <h3 style="color: #0f172a; margin-top: 0;">Systembenachrichtigung Criattus</h3>
          <p>${content}</p>
          <hr style="border: none; border-top: 1px solid #f1f5f9; margin: 20px 0;"/>
          <p style="font-size: 11px; color: #94a3b8;">Zeitpunkt: ${new Date().toLocaleString()}</p>
        </div>
      </div>
    `;

    await sendEmail({ to: adminEmail, subject: `⚠️ Criattus Admin: ${subject}`, html });
  }
};
