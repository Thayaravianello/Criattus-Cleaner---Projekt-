import { firestoreService } from "./data-service.js";
import { sendEmail } from "./email.js";

// Bulletproof Berlin time retriever using Intl
function getBerlinTimeParts() {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Berlin",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  });
  
  const parts = formatter.formatToParts(now);
  const partMap = parts.reduce((acc, part) => {
    acc[part.type] = part.value;
    return acc;
  }, {} as Record<string, string>);
  
  const year = parseInt(partMap.year, 10);
  const month = parseInt(partMap.month, 10);
  const day = parseInt(partMap.day, 10);
  const hour = parseInt(partMap.hour, 10);
  const minute = parseInt(partMap.minute, 10);
  const second = parseInt(partMap.second, 10);
  
  const berlinNow = new Date(year, month - 1, day, hour, minute, second);
  return { berlinNow, year, month, day, hour, minute, second };
}

// Format date to YYYY-MM-DD
function formatDate(y: number, m: number, d: number): string {
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

async function checkAndSendAlerts() {
  try {
    const { berlinNow, year, month, day, hour } = getBerlinTimeParts();
    const todayDateStr = formatDate(year, month, day);
    
    const tomorrow = new Date(berlinNow.getTime() + 24 * 60 * 60 * 1000);
    const tomorrowDateStr = formatDate(tomorrow.getFullYear(), tomorrow.getMonth() + 1, tomorrow.getDate());
    
    // Fetch all personal agenda events
    const events = await firestoreService.getAll("personal_agenda");
    if (!events || events.length === 0) return;
    
    const targetEmail = "termin@criattussolution.com";
    
    for (const event of events) {
      // We only alert for non-completed events
      if (event.done) continue;
      
      const eventDate = event.date; // YYYY-MM-DD
      const startTime = event.startTime || "08:00"; // HH:MM
      
      // Calculate appointment start Date in Berlin timezone
      const eventParts = eventDate.split("-");
      if (eventParts.length !== 3) continue;
      
      const eventYear = parseInt(eventParts[0], 10);
      const eventMonth = parseInt(eventParts[1], 10);
      const eventDay = parseInt(eventParts[2], 10);
      
      const timeParts = startTime.split(":");
      const eventHour = timeParts.length > 0 ? parseInt(timeParts[0], 10) : 8;
      const eventMinute = timeParts.length > 1 ? parseInt(timeParts[1], 10) : 0;
      
      const eventStart = new Date(eventYear, eventMonth - 1, eventDay, eventHour, eventMinute, 0);
      
      // 1. One Day Before Alert
      if (eventDate === tomorrowDateStr) {
        const alertId = `${event.id}_oneDay`;
        const alreadySent = await firestoreService.getById("agenda_alert_sent", alertId);
        if (!alreadySent) {
          console.log(`Sending 'one day before' alert for event: ${event.title}`);
          await sendEmailNotification(
            targetEmail,
            `🔔 Lembrete: Seu Compromisso Amanhã – ${event.title}`,
            event,
            "Amanhã"
          );
          await firestoreService.setWithId("agenda_alert_sent", alertId, { sentAt: new Date().toISOString() });
        }
      }
      
      // 2. Day of, at 8:00 AM Alert
      if (eventDate === todayDateStr && hour >= 8) {
        const alertId = `${event.id}_dayOf`;
        const alreadySent = await firestoreService.getById("agenda_alert_sent", alertId);
        if (!alreadySent) {
          console.log(`Sending 'day of at 8am' alert for event: ${event.title}`);
          await sendEmailNotification(
            targetEmail,
            `⏰ Hoje: ${event.title} – Agenda Criattus Solutions`,
            event,
            "Hoje às 08:00"
          );
          await firestoreService.setWithId("agenda_alert_sent", alertId, { sentAt: new Date().toISOString() });
        }
      }
      
      // 3. 30 Minutes Before Alert
      const diffMs = eventStart.getTime() - berlinNow.getTime();
      const thirtyMinMs = 30 * 60 * 1000;
      if (diffMs > 0 && diffMs <= thirtyMinMs) {
        const alertId = `${event.id}_30Min`;
        const alreadySent = await firestoreService.getById("agenda_alert_sent", alertId);
        if (!alreadySent) {
          console.log(`Sending '30 minutes before' alert for event: ${event.title}`);
          await sendEmailNotification(
            targetEmail,
            `🚨 Começa em 30 min: ${event.title} – Lembrete`,
            event,
            "Em 30 minutos"
          );
          await firestoreService.setWithId("agenda_alert_sent", alertId, { sentAt: new Date().toISOString() });
        }
      }
    }
  } catch (err: any) {
    console.error("Error in checkAndSendAlerts scheduler:", err.message || err);
  }
}

async function sendEmailNotification(to: string, subject: string, event: any, alertType: string) {
  const formattedDate = event.date.split("-").reverse().join("/");
  const timeInfo = event.type === "appointment" 
    ? `${event.startTime}${event.endTime ? ` - ${event.endTime}` : ""}` 
    : "Dia inteiro";
    
  const typeLabel = event.type === "appointment" ? "Compromisso (Termin)" : "Nota / Lembrete";
  
  const html = `
    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #e2e8f0; border-radius: 20px; background-color: #ffffff; color: #1e293b; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
      <div style="text-align: center; margin-bottom: 25px; border-bottom: 1px solid #f1f5f9; padding-bottom: 15px;">
        <h1 style="color: #0284c7; margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">CRIATTUS SOLUTIONS</h1>
        <p style="color: #64748b; margin: 5px 0 0 0; font-size: 11px; text-transform: uppercase; font-weight: bold; letter-spacing: 1.5px;">Agenda Pessoal do Administrador</p>
      </div>
      
      <div style="background-color: #f0f9ff; border: 1px solid #e0f2fe; border-radius: 12px; padding: 15px 20px; margin-bottom: 20px; text-align: center;">
        <span style="font-size: 14px; font-weight: bold; color: #0369a1; text-transform: uppercase; letter-spacing: 0.5px;">
          Lembrete: ${alertType}
        </span>
      </div>
      
      <h2 style="font-size: 18px; color: #0f172a; margin-top: 0; margin-bottom: 15px; font-weight: 700;">
        ${event.title}
      </h2>
      
      <div style="background-color: #f8fafc; border: 1px solid #f1f5f9; border-radius: 12px; padding: 20px; margin-bottom: 25px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Tipo</div>
              <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">${typeLabel}</div>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Data</div>
              <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">${formattedDate}</div>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; ${event.notes ? 'border-bottom: 1px solid #f1f5f9;' : ''}">
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Horário</div>
              <div style="font-size: 14px; font-weight: bold; color: #0284c7; word-break: break-word;">${timeInfo}</div>
            </td>
          </tr>
          ${event.notes ? `
          <tr>
            <td style="padding: 8px 0;">
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Anotações</div>
              <div style="font-size: 14px; color: #334155; line-height: 1.5; white-space: pre-line; word-break: break-word;">${event.notes}</div>
            </td>
          </tr>
          ` : ""}
        </table>
      </div>
      
      <div style="text-align: center; margin-top: 25px; border-top: 1px solid #f1f5f9; padding-top: 15px;">
        <p style="margin: 0; font-size: 11px; color: #94a3b8;">
          Este é um alerta automático gerado pelo sistema Criattus Solutions Cleaner.
        </p>
      </div>
    </div>
  `;
  
  await sendEmail(to, subject, html);
}

export function startAgendaScheduler() {
  console.log("Starting Personal Agenda reminder scheduler...");
  
  // Run once immediately on startup
  setTimeout(() => {
    checkAndSendAlerts();
    checkAndSendCustomerAppointmentAlerts();
    checkAndSendInvoicePaymentReminders().catch(err => console.error("Error in initial payment reminder check:", err));
    sendTestEmails().catch(err => console.error("Error sending test emails on startup:", err));
  }, 10000); // Wait 10 seconds to allow Firestore db initialization
  
  // Run every 60 seconds
  setInterval(() => {
    checkAndSendAlerts();
    checkAndSendCustomerAppointmentAlerts();
    checkAndSendInvoicePaymentReminders().catch(err => console.error("Error in periodic payment reminder check:", err));
  }, 60 * 1000);
}

export async function sendTestEmails() {
  console.log("Initializing test email sending to admincleaner@criattussolution.com and termin@criattussolution.com...");
  
  const personalSubject = "🧪 Teste de Alerta: Agenda Pessoal do Administrador (Termin)";
  const personalHtml = `
    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #e2e8f0; border-radius: 20px; background-color: #ffffff; color: #1e293b; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
      <div style="text-align: center; margin-bottom: 25px; border-bottom: 1px solid #f1f5f9; padding-bottom: 15px;">
        <h1 style="color: #0284c7; margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">CRIATTUS SOLUTIONS</h1>
        <p style="color: #64748b; margin: 5px 0 0 0; font-size: 11px; text-transform: uppercase; font-weight: bold; letter-spacing: 1.5px;">Teste de Integração de E-mail</p>
      </div>
      
      <div style="background-color: #f0f9ff; border: 1px solid #e0f2fe; border-radius: 12px; padding: 15px 20px; margin-bottom: 20px; text-align: center;">
        <span style="font-size: 14px; font-weight: bold; color: #0369a1; text-transform: uppercase; letter-spacing: 0.5px;">
          Status de Conexão: OK 🟢
        </span>
      </div>
      
      <h2 style="font-size: 18px; color: #0f172a; margin-top: 0; margin-bottom: 15px; font-weight: 700;">
        Olá! Este é um envio de teste bem-sucedido
      </h2>
      
      <p style="font-size: 14px; line-height: 1.6; color: #334155;">
        Este e-mail serve para demonstrar e testar o funcionamento do sistema de alertas automáticos para a sua <strong>Agenda Pessoal (Termin)</strong>.
      </p>
      
      <div style="background-color: #f8fafc; border: 1px solid #f1f5f9; border-radius: 12px; padding: 20px; margin-bottom: 25px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Destinatário</div>
              <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-all;">termin@criattussolution.com</div>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Finalidade</div>
              <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">Alertas de Compromissos (1 dia antes, no dia às 8h, e 30 minutos antes)</div>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0;">
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Data do Teste</div>
              <div style="font-size: 14px; font-weight: bold; color: #0284c7; word-break: break-word;">${new Date().toLocaleString("pt-BR", { timeZone: "Europe/Berlin" })} (Hora de Berlim)</div>
            </td>
          </tr>
        </table>
      </div>
      
      <div style="text-align: center; margin-top: 25px; border-top: 1px solid #f1f5f9; padding-top: 15px;">
        <p style="margin: 0; font-size: 11px; color: #94a3b8;">
          Criattus Solutions Cleaner – Sistema de Gestão de Alertas Automáticos.
        </p>
      </div>
    </div>
  `;
  
  const customerSubject = "🧪 Teste de Alerta: Kalender Kundenbereich (Kunden-Termine)";
  const customerHtml = `
    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #e2e8f0; border-radius: 20px; background-color: #ffffff; color: #1e293b; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
      <div style="text-align: center; margin-bottom: 25px; border-bottom: 1px solid #f1f5f9; padding-bottom: 15px;">
        <h1 style="color: #0284c7; margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">CRIATTUS SOLUTIONS</h1>
        <p style="color: #64748b; margin: 5px 0 0 0; font-size: 11px; text-transform: uppercase; font-weight: bold; letter-spacing: 1.5px;">Teste de Integração de E-mail do Administrador</p>
      </div>
      
      <div style="background-color: #f0f9ff; border: 1px solid #e0f2fe; border-radius: 12px; padding: 15px 20px; margin-bottom: 20px; text-align: center;">
        <span style="font-size: 14px; font-weight: bold; color: #0369a1; text-transform: uppercase; letter-spacing: 0.5px;">
          Status de Conexão: OK 🟢
        </span>
      </div>
      
      <h2 style="font-size: 18px; color: #0f172a; margin-top: 0; margin-bottom: 15px; font-weight: 700;">
        Alerta de Teste para Kalender Kundenbereich
      </h2>
      
      <p style="font-size: 14px; line-height: 1.6; color: #334155;">
        Este e-mail serve para demonstrar e testar o funcionamento dos lembretes automáticos enviados para o administrador sobre os compromissos dos clientes agendados no <strong>Kalender Kundenbereich</strong>.
      </p>
      
      <div style="background-color: #f8fafc; border: 1px solid #f1f5f9; border-radius: 12px; padding: 20px; margin-bottom: 25px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Destinatário</div>
              <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-all;">admincleaner@criattussolution.com</div>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Finalidade</div>
              <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">Lembrete de compromisso do cliente (enviado 1 dia antes às 18h)</div>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0;">
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Data do Teste</div>
              <div style="font-size: 14px; font-weight: bold; color: #0284c7; word-break: break-word;">${new Date().toLocaleString("pt-BR", { timeZone: "Europe/Berlin" })} (Hora de Berlim)</div>
            </td>
          </tr>
        </table>
      </div>
      
      <div style="text-align: center; margin-top: 25px; border-top: 1px solid #f1f5f9; padding-top: 15px;">
        <p style="margin: 0; font-size: 11px; color: #94a3b8;">
          Criattus Solutions Cleaner – Sistema de Gestão de Alertas Automáticos.
        </p>
      </div>
    </div>
  `;
  
  await sendEmail("termin@criattussolution.com", personalSubject, personalHtml);
  await sendEmail("admincleaner@criattussolution.com", customerSubject, customerHtml);

  // Simulated Personal Agenda cancellation/deletion test email
  const personalCancelSubject = "🧪 Teste de Cancelamento: Agenda Pessoal - Gelöschter Termin";
  const personalCancelHtml = `
    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #ef4444; border-radius: 20px; background-color: #ffffff; color: #1e293b; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
      <div style="text-align: center; margin-bottom: 25px; border-bottom: 1px solid #f1f5f9; padding-bottom: 15px;">
        <h1 style="color: #ef4444; margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">GELÖSCHTER TERMIN</h1>
        <p style="color: #64748b; margin: 5px 0 0 0; font-size: 11px; text-transform: uppercase; font-weight: bold; letter-spacing: 1.5px;">Agenda Pessoal / Personale (Teste)</p>
      </div>
      
      <p style="font-size: 15px; line-height: 1.6; color: #334155;">
        Dies ist ein <strong>Simulierter Test-E-Mail</strong> für die Absage eines persönlichen Termins:
      </p>
      
      <div style="background-color: #fef2f2; border: 1px solid #fee2e2; border-radius: 12px; padding: 20px; margin: 25px 0;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #fee2e2;">
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Titel</div>
              <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">Wichtige Besprechung (TEST)</div>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #fee2e2;">
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Datum</div>
              <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">15/07/2026</div>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #fee2e2;">
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Uhrzeit</div>
              <div style="font-size: 14px; font-weight: bold; color: #ef4444; word-break: break-word;">10:00 Uhr</div>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0;">
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Art</div>
              <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">Besprechung</div>
            </td>
          </tr>
        </table>
      </div>
    </div>
  `;
  await sendEmail("termin@criattussolution.com", personalCancelSubject, personalCancelHtml);

  // Simulated Customer Appointment cancellation/deletion test email for Admin
  const customerCancelSubject = "🧪 Teste de Cancelamento: Kalender Kundenbereich - Stornierter Termin (Admin)";
  const customerCancelHtml = `
    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #ef4444; border-radius: 20px; background-color: #ffffff; color: #1e293b; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
      <div style="text-align: center; margin-bottom: 25px; border-bottom: 1px solid #f1f5f9; padding-bottom: 15px;">
        <h1 style="color: #ef4444; margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">CRIATTUS SOLUTIONS</h1>
        <p style="color: #64748b; margin: 5px 0 0 0; font-size: 11px; text-transform: uppercase; font-weight: bold; letter-spacing: 1.5px;">STORNIERTER TERMIN (Admin-Vorschau Test)</p>
      </div>
      
      <div style="background-color: #fef2f2; border: 1px solid #fee2e2; border-radius: 12px; padding: 15px 20px; margin-bottom: 20px; text-align: center;">
        <span style="font-size: 14px; font-weight: bold; color: #b91c1c; text-transform: uppercase; letter-spacing: 0.5px;">
          SIMULIERTER TEST: Termin auf 'Abgelehnt' (storniert) gesetzt
        </span>
      </div>
      
      <h2 style="font-size: 18px; color: #0f172a; margin-top: 0; margin-bottom: 15px; font-weight: 700;">
        Kunde: Max Mustermann (TEST)
      </h2>
      
      <div style="background-color: #f8fafc; border: 1px solid #f1f5f9; border-radius: 12px; padding: 20px; margin-bottom: 25px;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Dienstleistung</div>
              <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">Unterhaltsreinigung (TEST)</div>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Datum</div>
              <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">16/07/2026</div>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Uhrzeit</div>
              <div style="font-size: 14px; font-weight: bold; color: #ef4444; word-break: break-word;">08:00 - 11:00 Uhr</div>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Adresse</div>
              <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">📍 Teststraße 123, Berlin</div>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0;">
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">E-Mail</div>
              <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-all;">thayarasoaresferreira@gmail.com</div>
            </td>
          </tr>
        </table>
      </div>
    </div>
  `;
  await sendEmail("admincleaner@criattussolution.com", customerCancelSubject, customerCancelHtml);

  // Simulated Customer Appointment cancellation/deletion test email for Client
  const clientCancelSubject = "🧪 Teste de Cancelamento: Kalender Kundenbereich - Absage (Kunden-Vorschau)";
  const clientCancelHtml = `
    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #ef4444; border-radius: 20px; background-color: #ffffff; color: #1e293b; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
      <div style="text-align: center; margin-bottom: 25px; border-bottom: 1px solid #f1f5f9; padding-bottom: 15px;">
        <h1 style="color: #0284c7; margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">CRIATTUS SOLUTIONS</h1>
        <p style="color: #64748b; margin: 5px 0 0 0; font-size: 11px; text-transform: uppercase; font-weight: bold; letter-spacing: 1.5px;">Gebäudereinigung & Dienstleistungen (Teste)</p>
      </div>
      
      <p style="font-size: 16px; line-height: 1.6; color: #334155;">Sehr geehrte/r Frau/Herr <strong>Max Mustermann (TEST)</strong>,</p>
      <p style="font-size: 15px; line-height: 1.6; color: #334155;">
        wir bedauern Ihnen mitteilen zu müssen, dass Ihr geplanter Reinigungstermin am <strong>16/07/2026</strong> storniert/abgesagt wurde.
      </p>
      
      <div style="background-color: #fef2f2; border: 1px solid #fee2e2; border-radius: 12px; padding: 20px; margin: 25px 0;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #fee2e2;">
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Dienstleistung</div>
              <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">Unterhaltsreinigung (TEST)</div>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #fee2e2;">
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Datum</div>
              <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">16/07/2026</div>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #fee2e2;">
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Uhrzeit</div>
              <div style="font-size: 14px; font-weight: bold; color: #ef4444; word-break: break-word;">08:00 - 11:00 Uhr</div>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0;">
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Adresse</div>
              <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">📍 Teststraße 123, Berlin</div>
            </td>
          </tr>
        </table>
      </div>
      
      <p style="font-size: 14px; line-height: 1.6; color: #334155;">
        Sollten Sie Fragen haben oder einen neuen Termin vereinbaren möchten, können Sie uns jederzeit kontaktieren oder ein neues Zeitfenster über Ihr Kundenportal anfragen.
      </p>
      
      <div style="margin-top: 30px; border-top: 1px solid #f1f5f9; padding-top: 20px; text-align: center;">
        <p style="margin: 0; font-size: 13px; color: #64748b;">Mit freundlichen Grüßen,</p>
        <p style="margin: 5px 0 0 0; font-size: 14px; font-weight: bold; color: #1e293b;">Ihr Criattus Solutions Team</p>
      </div>
    </div>
  `;
  await sendEmail("thayarasoaresferreira@gmail.com", clientCancelSubject, clientCancelHtml);

  console.log("Test emails sent successfully to both addresses!");
}

async function checkAndSendCustomerAppointmentAlerts() {
  try {
    const { berlinNow, year, month, day, hour } = getBerlinTimeParts();
    
    // Check one day before at 18:00 (6 PM) Berlin time
    if (hour < 18) return;
    
    const tomorrow = new Date(berlinNow.getTime() + 24 * 60 * 60 * 1000);
    const tomorrowDateStr = formatDate(tomorrow.getFullYear(), tomorrow.getMonth() + 1, tomorrow.getDate());
    
    const appointments = await firestoreService.getAll("customer_appointments");
    if (!appointments || appointments.length === 0) return;
    
    const adminEmail = "admincleaner@criattussolution.com";
    
    for (const app of appointments) {
      // Skip if status is Abgelehnt (Rejected) or Erledigt (Done)
      if (app.status === "Abgelehnt" || app.status === "Erledigt") continue;
      
      // Check if appointment date is tomorrow
      if (app.date === tomorrowDateStr) {
        const alertId = `cust_app_oneDay_${app.id}`;
        const alreadySent = await firestoreService.getById("agenda_alert_sent", alertId);
        
        if (!alreadySent) {
          console.log(`Sending 1-day-before reminder at 18h for customer appointment ${app.id} to client & admin...`);
          
          const formattedDate = app.date.split("-").reverse().join("/");
          const timeInfo = `${app.startTime}${app.endTime ? ` - ${app.endTime}` : ""}`;
          
          // 1. Send admin email
          const adminSubject = `🔔 Admin-Erinnerung: Kundentermin morgen – ${app.customerName || "Kunde"}`;
          const adminHtml = `
            <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #e2e8f0; border-radius: 20px; background-color: #ffffff; color: #1e293b; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
              <div style="text-align: center; margin-bottom: 25px; border-bottom: 1px solid #f1f5f9; padding-bottom: 15px;">
                <h1 style="color: #0284c7; margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">CRIATTUS SOLUTIONS</h1>
                <p style="color: #64748b; margin: 5px 0 0 0; font-size: 11px; text-transform: uppercase; font-weight: bold; letter-spacing: 1.5px;">Morgiger Kundentermin (Erinnerung)</p>
              </div>
              
              <div style="background-color: #f0f9ff; border: 1px solid #e0f2fe; border-radius: 12px; padding: 15px 20px; margin-bottom: 20px; text-align: center;">
                <span style="font-size: 14px; font-weight: bold; color: #0369a1; text-transform: uppercase; letter-spacing: 0.5px;">
                  Termin am ${formattedDate} um ${timeInfo} Uhr
                </span>
              </div>
              
              <h2 style="font-size: 18px; color: #0f172a; margin-top: 0; margin-bottom: 15px; font-weight: 700;">
                Kunde: ${app.customerName || "Nicht angegeben"}
              </h2>
              
              <div style="background-color: #f8fafc; border: 1px solid #f1f5f9; border-radius: 12px; padding: 20px; margin-bottom: 25px;">
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
                      <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Dienstleistung</div>
                      <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">${app.serviceType || "-"}</div>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
                      <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Datum/Zeit</div>
                      <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">${formattedDate} um ${timeInfo} Uhr</div>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
                      <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Dauer</div>
                      <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">⏱️ ${app.durationHours || 3} Std. ${app.durationInWords ? `(${app.durationInWords})` : ""}</div>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
                      <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Adresse</div>
                      <div style="font-size: 14px; font-weight: bold; color: #0284c7; word-break: break-word;">📍 ${app.objectAddress || "Keine"}</div>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
                      <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">E-Mail</div>
                      <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-all;">${app.customerEmail || "-"}</div>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; ${app.notes ? 'border-bottom: 1px solid #f1f5f9;' : ''}">
                      <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Status</div>
                      <div style="font-size: 14px; font-weight: bold; color: #0284c7; word-break: break-word;">${app.status || "Angefragt"}</div>
                    </td>
                  </tr>
                  ${app.notes ? `
                  <tr>
                    <td style="padding: 8px 0;">
                      <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Notizen</div>
                      <div style="font-size: 14px; color: #334155; line-height: 1.5; white-space: pre-line; word-break: break-word;">${app.notes}</div>
                    </td>
                  </tr>
                  ` : ""}
                </table>
              </div>
              
              <div style="text-align: center; margin-top: 25px; border-top: 1px solid #f1f5f9; padding-top: 15px;">
                <p style="margin: 0; font-size: 11px; color: #94a3b8;">
                  Automatischer Alarm für Criattus Solutions Administrator.
                </p>
              </div>
            </div>
          `;
          
          await sendEmail(adminEmail, adminSubject, adminHtml);
          
          // 2. Send customer email directly
          if (app.customerEmail) {
            const clientSubject = `⏰ Erinnerung: Ihr Reinigungstermin morgen – Criattus Solutions Cleaner`;
            const clientHtml = `
              <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #e2e8f0; border-radius: 20px; background-color: #ffffff; color: #1e293b; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
                <div style="text-align: center; margin-bottom: 25px; border-bottom: 1px solid #f1f5f9; padding-bottom: 15px;">
                  <h1 style="color: #0284c7; margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">CRIATTUS SOLUTIONS</h1>
                  <p style="color: #64748b; margin: 5px 0 0 0; font-size: 11px; text-transform: uppercase; font-weight: bold; letter-spacing: 1.5px;">Gebäudereinigung & Dienstleistungen</p>
                </div>
                
                <p style="font-size: 16px; line-height: 1.6; color: #334155;">Sehr geehrte/r Frau/Herr <strong>${app.customerName || "Kunde"}</strong>,</p>
                <p style="font-size: 15px; line-height: 1.6; color: #334155;">dies ist eine freundliche Erinnerung an Ihren Reinigungstermin am morgigen Tag:</p>
                
                <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin: 25px 0;">
                  <table style="width: 100%; border-collapse: collapse;">
                    <tr>
                      <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0;">
                        <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Dienstleistung</div>
                        <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">${app.serviceType || "-"}</div>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0;">
                        <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Datum</div>
                        <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">${formattedDate}</div>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0;">
                        <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Uhrzeit</div>
                        <div style="font-size: 14px; font-weight: bold; color: #0284c7; word-break: break-word;">${timeInfo} Uhr</div>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0; border-bottom: 1px solid #e2e8f0;">
                        <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Dauer</div>
                        <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">⏱️ ${app.durationHours || 3} Std. ${app.durationInWords ? `(${app.durationInWords})` : ""}</div>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding: 8px 0;">
                        <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Adresse</div>
                        <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">📍 ${app.objectAddress || "Keine"}</div>
                      </td>
                    </tr>
                  </table>
                </div>
                
                <p style="font-size: 14px; line-height: 1.6; color: #334155;">
                  Sollten Sie Fragen haben oder den Termin verschieben müssen, kontaktieren Sie uns bitte rechtzeitig.
                </p>
                
                <div style="margin-top: 30px; border-top: 1px solid #f1f5f9; padding-top: 20px; text-align: center;">
                  <p style="margin: 0; font-size: 13px; color: #64748b;">Mit freundlichen Grüßen,</p>
                  <p style="margin: 5px 0 0 0; font-size: 14px; font-weight: bold; color: #1e293b;">Ihr Criattus Solutions Team</p>
                </div>
              </div>
            `;
            await sendEmail(app.customerEmail, clientSubject, clientHtml);
          }
          
          await firestoreService.setWithId("agenda_alert_sent", alertId, { sentAt: new Date().toISOString() });
        }
      }
    }
  } catch (err: any) {
    console.error("Error in checkAndSendCustomerAppointmentAlerts scheduler:", err.message || err);
  }
}

async function checkAndSendInvoicePaymentReminders() {
  try {
    console.log("Checking for unpaid invoices that require 7-day payment reminder...");
    const invoices = await firestoreService.getAll("invoices");
    if (!invoices || invoices.length === 0) {
      return;
    }

    const { berlinNow } = getBerlinTimeParts();
    const sevenDaysInMs = 7 * 24 * 60 * 60 * 1000;

    for (const invoice of invoices) {
      // Check status: we only alert for unpaid/pending/offen invoices
      const status = (invoice.status || "").toLowerCase();
      if (status === "paid" || status === "bezahlt" || status === "cancelled" || status === "storniert" || status === "draft" || status === "entwurf") {
        continue;
      }

      // Calculate time elapsed since emission
      let invoiceEmissionDate: Date | null = null;
      if (invoice.date) {
        invoiceEmissionDate = new Date(invoice.date);
      }
      
      // Fallback to created_at if date is invalid or missing
      if (!invoiceEmissionDate || isNaN(invoiceEmissionDate.getTime())) {
        const createdAt = invoice.created_at || invoice.createdAt;
        if (createdAt) {
          if (typeof createdAt.toDate === "function") {
            invoiceEmissionDate = createdAt.toDate();
          } else {
            invoiceEmissionDate = new Date(createdAt);
          }
        }
      }

      if (!invoiceEmissionDate || isNaN(invoiceEmissionDate.getTime())) {
        continue;
      }

      const diffMs = berlinNow.getTime() - invoiceEmissionDate.getTime();
      
      // Check if 7 days or more have passed since emission
      if (diffMs >= sevenDaysInMs) {
        const alertId = `invoice_unpaid_7days_${invoice.id}`;
        const alreadySent = await firestoreService.getById("agenda_alert_sent", alertId);

        if (!alreadySent) {
          // Get customer email and name
          let targetEmail = invoice.client_email || invoice.customerEmail;
          let targetName = invoice.client_name || invoice.customerName || "Kunde";

          // Fallback to fetch client document if client_id is present
          if (!targetEmail && invoice.client_id) {
            const client = await firestoreService.getById("clients", invoice.client_id);
            if (client) {
              targetEmail = client.email;
              targetName = client.name || targetName;
            }
          }

          if (!targetEmail) {
            continue;
          }

          console.log(`Sending 7-day payment reminder for invoice ${invoice.invoice_number || invoice.id} to ${targetEmail}...`);

          const invoiceNumber = invoice.invoice_number || "Ohne Nummer";
          const formattedInvoiceDate = invoice.date 
            ? invoice.date.split("-").reverse().join("/") 
            : invoiceEmissionDate.toLocaleDateString("de-DE");
            
          const formattedDueDate = invoice.due_date 
            ? invoice.due_date.split("-").reverse().join("/") 
            : "";

          const amount = invoice.amount || 0;
          const formattedAmount = amount.toLocaleString("de-DE", { style: "currency", currency: "EUR" });

          // Subject in German
          const subject = `Zahlungserinnerung: Rechnung #${invoiceNumber} - Criattus Solutions`;

          // Professional German text requested by the user, beautifully styled in our CRM design
          const html = `
            <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #e2e8f0; border-radius: 20px; background-color: #ffffff; color: #1e293b; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
              <div style="text-align: center; margin-bottom: 25px; border-bottom: 1px solid #f1f5f9; padding-bottom: 15px;">
                <h1 style="color: #0284c7; margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">CRIATTUS SOLUTIONS</h1>
                <p style="color: #64748b; margin: 5px 0 0 0; font-size: 11px; text-transform: uppercase; font-weight: bold; letter-spacing: 1.5px;">Gebäudereinigung & Dienstleistungen</p>
              </div>
              
              <div style="background-color: #fffbeb; border: 1px solid #fef3c7; border-radius: 12px; padding: 15px 20px; margin-bottom: 20px; text-align: center;">
                <span style="font-size: 14px; font-weight: bold; color: #d97706; text-transform: uppercase; letter-spacing: 0.5px;">
                  ⚠️ Zahlungserinnerung / Payment Reminder
                </span>
              </div>
              
              <p style="font-size: 16px; line-height: 1.6; color: #334155;">Sehr geehrte Damen und Herren,</p>
              
              <p style="font-size: 15px; line-height: 1.6; color: #334155;">
                wir möchten Sie freundlich daran erinnern, dass die Rechnung noch nicht bezahlt wurde. Falls die Zahlung bereits erfolgt ist, ignorieren Sie bitte diese Nachricht.
              </p>
              
              <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin: 25px 0;">
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
                      <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Rechnungsnummer</div>
                      <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-all;">${invoiceNumber}</div>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
                      <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Rechnungsdatum</div>
                      <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">${formattedInvoiceDate}</div>
                    </td>
                  </tr>
                  ${formattedDueDate ? `
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
                      <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Fälligkeitsdatum</div>
                      <div style="font-size: 14px; font-weight: bold; color: #ef4444; word-break: break-word;">${formattedDueDate}</div>
                    </td>
                  </tr>
                  ` : ""}
                  <tr>
                    <td style="padding: 12px 0 0 0;">
                      <div style="font-size: 11px; font-weight: bold; color: #1e293b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Offener Gesamtbetrag</div>
                      <div style="font-size: 20px; font-weight: 900; color: #ef4444; font-family: monospace; word-break: break-word;">${formattedAmount}</div>
                    </td>
                  </tr>
                </table>
              </div>
              
              <p style="font-size: 14px; line-height: 1.6; color: #475569;">
                Sollten Sie Fragen zur Rechnung oder zur Zahlung haben, stehen wir Ihnen gerne zur Verfügung.
              </p>
              
              <div style="margin-top: 30px; border-top: 1px solid #f1f5f9; padding-top: 20px; text-align: center;">
                <p style="margin: 0; font-size: 13px; color: #64748b;">Mit freundlichen Grüßen,</p>
                <p style="margin: 5px 0 0 0; font-size: 14px; font-weight: bold; color: #1e293b;">Ihr Criattus Solutions Team</p>
              </div>
            </div>
          `;

          await sendEmail(targetEmail, subject, html);
          await firestoreService.setWithId("agenda_alert_sent", alertId, { sentAt: new Date().toISOString() });
          console.log(`Payment reminder email sent successfully to ${targetEmail} for invoice ID ${invoice.id}.`);
        }
      }
    }
  } catch (err: any) {
    console.error("Error in checkAndSendInvoicePaymentReminders scheduler:", err.message || err);
  }
}
