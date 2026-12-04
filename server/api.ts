import express from "express";
import { firestoreService, clientsService, settingsService, adminsService, quotesService } from "./data-service.js";
import { sendEmail } from "./email.js";
import { sanitizeUser } from "./utils.js";
import bcrypt from "bcryptjs";
import { GoogleGenAI } from "@google/genai";
import path from "path";
import fs from "fs";
import { upload } from "./upload.js";
import { uploadToR2, deleteFromR2 } from "./storage.js";

const router = express.Router();

// Admin Auth Middleware
const adminAuth = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: "Missing or invalid authorization header" });
  }

  const token = authHeader.split(' ')[1];
  const expectedToken = process.env.ADMIN_TOKEN || "criattus_admin_placeholder_token";

  if (token !== expectedToken) {
    return res.status(403).json({ error: "Invalid token" });
  }

  next();
};

// Apply middleware to all /admin/* routes
router.use("/admin", (req, res, next) => {
  // Allow OPTIONS preflight
  if (req.method === "OPTIONS") return next();
  
  // Public admin routes (if any)
  // For now, all /admin/ routes are protected
  adminAuth(req, res, next);
});

// Public Gallery
router.get("/test-emails", async (req, res) => {
  try {
    const { sendTestEmails } = await import("./scheduler.js");
    await sendTestEmails();
    res.json({ message: "Test emails dispatched successfully to termin@criattussolution.com and admincleaner@criattussolution.com!" });
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to send test emails" });
  }
});

router.get("/gallery", async (req, res) => {
  try {
    const items = await firestoreService.getAll("public_gallery");
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch gallery" });
  }
});

// Footer/Site Gallery (photos and videos)
router.get("/footer-gallery", async (req, res) => {
  try {
    const items = await firestoreService.getAll("footer_gallery", "created_at");
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch footer gallery" });
  }
});

router.post("/admin/footer-gallery", upload.single("media"), async (req: any, res) => {
  const { title, description } = req.body;
  const mediaFile = req.file;

  if (!mediaFile) {
    return res.status(400).json({ error: "Media file is required" });
  }

  try {
    const mediaUrl = await uploadToR2(mediaFile);
    const mediaType = mediaFile.mimetype.startsWith('video') ? 'video' : 'image';

    const id = await firestoreService.create("footer_gallery", {
      title: title || '',
      description: description || '',
      url: mediaUrl,
      type: mediaType,
      created_at: new Date().toISOString()
    });
    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to save footer gallery item" });
  }
});

router.delete("/admin/footer-gallery/:id", async (req, res) => {
  try {
    const item = await firestoreService.getById("footer_gallery", req.params.id);
    if (item && item.url) {
      await deleteFromR2(item.url);
    }
    await firestoreService.delete("footer_gallery", req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete footer gallery item" });
  }
});

router.post("/admin/gallery", upload.fields([{ name: 'before', maxCount: 1 }, { name: 'after', maxCount: 1 }]), async (req: any, res) => {
  const { title, description, category } = req.body;
  const beforeFile = req.files?.['before']?.[0];
  const afterFile = req.files?.['after']?.[0];

  if (!beforeFile || !afterFile) {
    return res.status(400).json({ error: "Both images are required" });
  }

  try {
    const beforeUrl = await uploadToR2(beforeFile);
    const afterUrl = await uploadToR2(afterFile);

    const beforeType = beforeFile.mimetype.startsWith('video') ? 'video' : 'image';
    const afterType = afterFile.mimetype.startsWith('video') ? 'video' : 'image';

    const id = await firestoreService.create("public_gallery", {
      title, description, category, before_url: beforeUrl, after_url: afterUrl, before_type: beforeType, after_type: afterType
    });
    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to save gallery item" });
  }
});

router.delete("/admin/gallery/:id", async (req, res) => {
  try {
    const item = await firestoreService.getById("public_gallery", req.params.id);
    if (item) {
      await deleteFromR2(item.before_url);
      await deleteFromR2(item.after_url);
    }
    await firestoreService.delete("public_gallery", req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete" });
  }
});

// Video Gallery Endpoints (Public & Admin)
router.get("/videos", async (req, res) => {
  try {
    const items = await firestoreService.getAll("public_videos");
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch videos" });
  }
});

router.post("/admin/videos", upload.single("video"), async (req: any, res) => {
  const { title, description, externalUrl } = req.body;
  const videoFile = req.file;

  try {
    let videoUrl = externalUrl || "";
    if (videoFile) {
      videoUrl = await uploadToR2(videoFile);
    }

    if (!videoUrl) {
      return res.status(400).json({ error: "Entweder eine Videodatei hochladen oder eine externe URL angeben." });
    }

    const id = await firestoreService.create("public_videos", {
      title: title || '',
      description: description || '',
      video_url: videoUrl,
      created_at: new Date().toISOString()
    });
    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to save video item" });
  }
});

router.delete("/admin/videos/:id", async (req, res) => {
  try {
    const item = await firestoreService.getById("public_videos", req.params.id);
    if (item && item.video_url && !item.video_url.includes("youtube.com") && !item.video_url.includes("youtu.be")) {
      await deleteFromR2(item.video_url);
    }
    await firestoreService.delete("public_videos", req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete video item" });
  }
});

// Service Areas
router.get("/service-areas", async (req, res) => {
  try {
    const areas = await firestoreService.getAll("service_areas", "city");
    res.json(areas.map((a: any) => ({
      ...a,
      neighborhoods: typeof a.neighborhoods === 'string' ? JSON.parse(a.neighborhoods || '[]') : (a.neighborhoods || [])
    })));
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch service areas" });
  }
});

router.post("/admin/service-areas", async (req, res) => {
  const { city, neighborhoods } = req.body;
  try {
    const id = await firestoreService.create("service_areas", {
      city, neighborhoods: neighborhoods || []
    });
    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to save service area" });
  }
});

router.delete("/admin/service-areas/:id", async (req, res) => {
  try {
    await firestoreService.delete("service_areas", req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete" });
  }
});

// Public Settings
router.get("/settings", async (req, res) => {
  try {
    const settings = await settingsService.getAll();
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch settings" });
  }
});

// Clients (Admin)
router.get("/admin/clients", async (req, res) => {
  try {
    const clients = await clientsService.getAll();
    res.json(clients.map(sanitizeUser));
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch clients" });
  }
});

router.get("/admin/clients/:id", async (req, res) => {
  try {
    const client = await clientsService.getById(req.params.id);
    if (!client) {
      return res.status(404).json({ error: "Kunde nicht gefunden" });
    }
    res.json(sanitizeUser(client));
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch client" });
  }
});

router.post("/admin/clients", async (req, res) => {
  const { name, email, phone, address, tax_id, client_type } = req.body;
  
  try {
    // Generate automatic password
    const generatedPassword = Math.random().toString(36).slice(-8);
    
    // Generate unique client number: KD-1001-XXXX (based on highest existing number)
    const clients = await clientsService.getAll();
    let maxNum = 1000;
    clients.forEach((c: any) => {
      if (c.client_number) {
        const parts = c.client_number.split('-');
        if (parts.length > 0) {
          const lastPart = parts[parts.length - 1];
          const num = parseInt(lastPart, 10);
          if (!isNaN(num) && num > maxNum) {
            maxNum = num;
          }
        }
      }
    });

    let nextNumber = maxNum + 1;
    let clientNumber = `KD-1001-${nextNumber}`;

    // Safety check: ensure that the generated clientNumber does not already exist
    while (clients.some((c: any) => c.client_number === clientNumber)) {
      nextNumber++;
      clientNumber = `KD-1001-${nextNumber}`;
    }

    const clientId = await clientsService.create({
      name, 
      email, 
      password: await bcrypt.hash(generatedPassword, 10), 
      phone, 
      address, 
      tax_id, 
      client_number: clientNumber, 
      client_type: client_type || 'private', 
      status: 'active'
    });

    // Notify client and admin
    const isSandbox = (process.env.RESEND_FROM || "").includes("onboarding@resend.dev");
    const adminEmail = process.env.ADMIN_EMAIL || process.env.RESEND_TO || "kontaktcleaner@criattussolution.com";

    // Validate email configuration first
    let emailStatus = "sent";
    let emailError = null;
    if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM) {
      emailStatus = "not_configured";
      emailError = "Resend ist nicht konfiguriert. Bitte RESEND_API_KEY und RESEND_FROM prüfen.";
    }

    // 1. Send detailed email to client (with credentials)
    if (email && emailStatus !== "not_configured") {
      try {
        console.log("Sending customer portal email to:", email);
        await sendEmail(email, "Ihr Zugang zum Kundenportal – Criattus Solutions Cleaner", `
          <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px; line-height: 1.6;">
            <h2 style="color: #0d9488; margin-bottom: 20px;">Ihr Zugang zum Kundenportal – Criattus Solutions Cleaner</h2>
            <p>Sehr geehrte/r <strong>${name}</strong>,</p>
            <p>Ihr Kundenkonto bei Criattus Solutions Cleaner wurde erstellt.</p>
            <p>Sie können sich ab sofort in unserem Kundenportal anmelden.</p>
            
            <p style="margin: 20px 0;">
              <strong>Portal-Link:</strong><br>
              <a href="${process.env.APP_URL || 'http://localhost:3000'}/kundenbereich" style="color: #0d9488; font-weight: bold; text-decoration: underline;">
                ${process.env.APP_URL || 'http://localhost:3000'}/kundenbereich
              </a>
            </p>

            <div style="background: #f4f6f8; padding: 18px; border-radius: 6px; border-left: 4px solid #0d9488; margin: 20px 0;">
              <h3 style="margin-top: 0; font-size: 16px; color: #1e293b;">Ihre Zugangsdaten:</h3>
              <p style="margin: 6px 0;"><strong>E-Mail:</strong> ${email}</p>
              <p style="margin: 6px 0;"><strong>Temporäres Passwort:</strong> <code style="background: #ffffff; padding: 3px 6px; border: 1px solid #cbd5e1; border-radius: 4px; font-weight: bold; font-family: monospace; font-size: 14px;">${generatedPassword}</code></p>
            </div>

            <p style="color: #475569; font-size: 14px;">
              <em>Bitte ändern Sie Ihr Passwort nach dem ersten Login unter den Einstellungen im Kundenportal für maximale Sicherheit.</em>
            </p>

            <p>Im Kundenportal können Sie Ihre Termine, Angebote, Rechnungen und Reinigungsinformationen einsehen.</p>
            
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 25px 0;">
            
            <p style="color: #64748b; font-size: 14px; margin-bottom: 0;">
              Mit freundlichen Grüßen<br>
              <strong>Criattus Solutions Cleaner</strong>
            </p>
          </div>
        `, adminEmail);
      } catch (err: any) {
        emailStatus = "error";
        emailError = err.message || err;
        console.error("Failed to send customer portal email:", err);
      }
    }

    // 2. Send notification to admin (WITHOUT password)
    try {
      const subject = isSandbox ? `[SANDBOX REDIRECT] Neuer Kunde: ${name}` : "Benachrichtigung: Neuer Kunde registriert";
      await sendEmail(adminEmail, subject, `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
          <h2 style="color: #0052CC;">Neuer Kunde registriert</h2>
          <p>Ein neuer Kunde wurde im Admin Portal angelegt.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
                <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Name</div>
                <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">${name}</div>
              </td>
            </tr>
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
                <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">E-Mail</div>
                <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-all;">${email}</div>
              </td>
            </tr>
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
                <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Kundennummer</div>
                <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">${clientNumber}</div>
              </td>
            </tr>
            <tr>
              <td style="padding: 8px 0;">
                <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Status</div>
                <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">Aktiv</div>
              </td>
            </tr>
          </table>
          <p style="margin-top: 20px; color: #999; font-size: 12px;">Aus Sicherheitsgründen wird das Passwort nicht in dieser E-Mail angezeigt.</p>
        </div>
      `);
    } catch (err) {
      console.error("Failed to send admin notification email:", err);
    }

    res.json({ 
      success: true, 
      id: clientId, 
      clientNumber,
      emailStatus,
      emailError,
      generatedPassword
    });
  } catch (error: any) {
    console.error("Failed to create client. Full error:", error);
    res.status(500).json({ error: "Failed to create client", details: error.message });
  }
});

router.put("/admin/clients/:id", async (req, res) => {
  const { name, email, phone, address, tax_id, client_number, client_type, status } = req.body;
  try {
    await firestoreService.update("clients", req.params.id, {
      name, email, phone, address, tax_id, client_number, client_type, status
    });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update client" });
  }
});

router.delete("/admin/clients/:id", async (req, res) => {
  try {
    await firestoreService.delete("clients", req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete client" });
  }
});

// SEPA Clients (Admin)
router.get("/admin/sepa-clients", async (req, res) => {
  try {
    const list = await firestoreService.getAll("sepa_clients");
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch SEPA clients" });
  }
});

router.post("/admin/sepa-clients", async (req, res) => {
  try {
    const id = await firestoreService.create("sepa_clients", req.body);
    res.json({ id, ...req.body });
  } catch (error) {
    res.status(500).json({ error: "Failed to create SEPA client" });
  }
});

router.put("/admin/sepa-clients/:id", async (req, res) => {
  try {
    await firestoreService.update("sepa_clients", req.params.id, req.body);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update SEPA client" });
  }
});

router.delete("/admin/sepa-clients/:id", async (req, res) => {
  try {
    await firestoreService.delete("sepa_clients", req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete SEPA client" });
  }
});

// Personal Agenda (Admin)
router.get("/admin/personal-agenda", async (req, res) => {
  try {
    const list = await firestoreService.getAll("personal_agenda");
    // Sort descending by date, then startTime
    list.sort((a: any, b: any) => {
      const dateCompare = (b.date || "").localeCompare(a.date || "");
      if (dateCompare !== 0) return dateCompare;
      return (b.startTime || "").localeCompare(a.startTime || "");
    });
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch personal agenda" });
  }
});

router.post("/admin/personal-agenda", async (req, res) => {
  try {
    const data = {
      ...req.body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const id = await firestoreService.create("personal_agenda", data);
    res.json({ id, ...data });
  } catch (error) {
    res.status(500).json({ error: "Failed to create personal agenda entry" });
  }
});

router.put("/admin/personal-agenda/:id", async (req, res) => {
  try {
    const data = {
      ...req.body,
      updatedAt: new Date().toISOString()
    };
    await firestoreService.update("personal_agenda", req.params.id, data);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update personal agenda entry" });
  }
});

router.delete("/admin/personal-agenda/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const existing = await firestoreService.getById("personal_agenda", id);
    await firestoreService.delete("personal_agenda", id);
    
    if (existing) {
      try {
        const formattedDate = existing.date ? existing.date.split("-").reverse().join("/") : "-";
        const timeInfo = existing.startTime ? `${existing.startTime}${existing.endTime ? ` - ${existing.endTime}` : ""}` : "-";
        const emailSubject = `❌ Terminkalender gelöscht: ${existing.title || "Termin"}`;
        const emailHtml = `
          <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #ef4444; border-radius: 20px; background-color: #ffffff; color: #1e293b; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
            <div style="text-align: center; margin-bottom: 25px; border-bottom: 1px solid #f1f5f9; padding-bottom: 15px;">
              <h1 style="color: #ef4444; margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">GELÖSCHTER TERMIN</h1>
              <p style="color: #64748b; margin: 5px 0 0 0; font-size: 11px; text-transform: uppercase; font-weight: bold; letter-spacing: 1.5px;">Agenda Pessoal / Personale</p>
            </div>
            
            <p style="font-size: 15px; line-height: 1.6; color: #334155;">
              Ein Termin aus der <strong>Agenda Pessoal</strong> wurde gelöscht/abgesagt:
            </p>
            
            <div style="background-color: #fef2f2; border: 1px solid #fee2e2; border-radius: 12px; padding: 20px; margin: 25px 0;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; border-bottom: 1px solid #fee2e2;">
                    <div style="font-size: 11px; font-weight: bold; color: #ef4444; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Titel</div>
                    <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">${existing.title || "-"}</div>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; border-bottom: 1px solid #fee2e2;">
                    <div style="font-size: 11px; font-weight: bold; color: #ef4444; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Datum</div>
                    <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">${formattedDate}</div>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; border-bottom: 1px solid #fee2e2;">
                    <div style="font-size: 11px; font-weight: bold; color: #ef4444; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Uhrzeit</div>
                    <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">${timeInfo} Uhr</div>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; ${existing.notes ? 'border-bottom: 1px solid #fee2e2;' : ''}">
                    <div style="font-size: 11px; font-weight: bold; color: #ef4444; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Art</div>
                    <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">${existing.type || "appointment"}</div>
                  </td>
                </tr>
                ${existing.notes ? `
                <tr>
                  <td style="padding: 8px 0;">
                    <div style="font-size: 11px; font-weight: bold; color: #ef4444; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Notizen</div>
                    <div style="font-size: 14px; color: #334155; line-height: 1.5; white-space: pre-line; word-break: break-word;">${existing.notes}</div>
                  </td>
                </tr>
                ` : ""}
              </table>
            </div>
          </div>
        `;
        await sendEmail("termin@criattussolution.com", emailSubject, emailHtml);
        console.log(`Deleted event notification email sent to termin@criattussolution.com for ID ${id}`);
      } catch (emailErr) {
        console.error("Failed to send deleted event notification email:", emailErr);
      }
    }
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete personal agenda entry" });
  }
});

const handleSendPortalAccess = async (req: express.Request, res: express.Response) => {
  const { id } = req.params;
  try {
    const client = await clientsService.getById(id);
    if (!client) {
      return res.status(404).json({ error: "Kunde nicht gefunden" });
    }

    if (!client.email) {
      return res.status(400).json({ error: "Keine E-Mail-Adresse für diesen Kunden hinterlegt." });
    }

    if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM) {
      return res.status(400).json({ 
        error: "Resend ist nicht konfiguriert. Bitte RESEND_API_KEY und RESEND_FROM prüfen." 
      });
    }

    // Generate automatic password
    const generatedPassword = Math.random().toString(36).slice(-8);
    const hashedPassword = await bcrypt.hash(generatedPassword, 10);
    
    // Update password in database
    await clientsService.update(id, { password: hashedPassword });

    const adminEmail = process.env.ADMIN_EMAIL || process.env.RESEND_TO || "kontaktcleaner@criattussolution.com";

    console.log("Sending customer portal email to:", client.email);
    await sendEmail(client.email, "Ihr Zugang zum Kundenportal – Criattus Solutions Cleaner", `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px; line-height: 1.6;">
        <h2 style="color: #0d9488; margin-bottom: 20px;">Ihr Zugang zum Kundenportal – Criattus Solutions Cleaner</h2>
        <p>Sehr geehrte/r <strong>${client.name}</strong>,</p>
        <p>Ihr Kundenkonto bei Criattus Solutions Cleaner wurde erstellt.</p>
        <p>Sie können sich ab sofort in unserem Kundenportal anmelden.</p>
        
        <p style="margin: 20px 0;">
          <strong>Portal-Link:</strong><br>
          <a href="${process.env.APP_URL || 'http://localhost:3000'}/kundenbereich" style="color: #0d9488; font-weight: bold; text-decoration: underline;">
            ${process.env.APP_URL || 'http://localhost:3000'}/kundenbereich
          </a>
        </p>

        <div style="background: #f4f6f8; padding: 18px; border-radius: 6px; border-left: 4px solid #0d9488; margin: 20px 0;">
          <h3 style="margin-top: 0; font-size: 16px; color: #1e293b;">Ihre Zugangsdaten:</h3>
          <p style="margin: 6px 0;"><strong>E-Mail:</strong> ${client.email}</p>
          <p style="margin: 6px 0;"><strong>Temporäres Passwort:</strong> <code style="background: #ffffff; padding: 3px 6px; border: 1px solid #cbd5e1; border-radius: 4px; font-weight: bold; font-family: monospace; font-size: 14px;">${generatedPassword}</code></p>
        </div>

        <p style="color: #475569; font-size: 14px;">
          <em>Bitte ändern Sie Ihr Passwort nach dem ersten Login unter den Einstellungen im Kundenportal für maximale Sicherheit.</em>
        </p>

        <p>Im Kundenportal können Sie Ihre Termine, Angebote, Rechnungen und Reinigungsinformationen einsehen.</p>
        
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 25px 0;">
        
        <p style="color: #64748b; font-size: 14px; margin-bottom: 0;">
          Mit freundlichen Grüßen<br>
          <strong>Criattus Solutions Cleaner</strong>
        </p>
      </div>
    `, adminEmail);

    res.json({ success: true, emailStatus: "sent" });
  } catch (error: any) {
    console.error("Failed to send customer portal email:", error);
    res.status(500).json({ error: "Zugangsdaten konnten leider nicht gesendet werden.", details: error.message });
  }
};

router.post("/admin/clients/:id/send-portal-access", handleSendPortalAccess);
router.post("/admin/customers/:id/send-portal-access", handleSendPortalAccess);

// Suppliers
router.get("/suppliers", async (req, res) => {
  try {
    const suppliers = await firestoreService.getAll("suppliers");
    res.json(suppliers);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch suppliers" });
  }
});

router.post("/suppliers", async (req, res) => {
  const { name, email, phone, address, category, tax_id } = req.body;
  try {
    const id = await firestoreService.create("suppliers", {
      name, email, phone, address, category, tax_id, status: 'active'
    });
    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to create supplier" });
  }
});

router.put("/suppliers/:id", async (req, res) => {
  const { name, email, phone, address, category, tax_id, status } = req.body;
  try {
    await firestoreService.update("suppliers", req.params.id, {
      name, email, phone, address, category, tax_id, status
    });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update supplier" });
  }
});

router.delete("/suppliers/:id", async (req, res) => {
  try {
    await firestoreService.delete("suppliers", req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete supplier" });
  }
});

// Appointments
router.get("/admin/appointments", async (req, res) => {
  try {
    const appointments = await firestoreService.getAll("appointments", "date");
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch appointments" });
  }
});

router.post("/appointments", async (req, res) => {
  const { name, email, phone, date, time, packageId, clientId, notes } = req.body;
  try {
    const id = await firestoreService.create("appointments", {
      client_id: clientId || null, client_name: name, client_email: email, client_phone: phone, date, time, package_id: packageId, notes: notes || null, status: 'pending'
    });
    
    const adminEmail = process.env.RESEND_TO || "kontaktcleaner@criattussolution.com";

    // Send email to client if provided
    if (email) {
      try {
        await sendEmail(email, "Terminbestätigung - Criattus Solutions", `
          <h1>Vielen Dank für Ihre Buchung!</h1>
          <p>Hallo ${name},</p>
          <p>Wir haben Ihre Terminanfrage für eine Besichtigung erhalten.</p>
          <p><strong>Datum:</strong> ${new Date(date).toLocaleDateString('de-DE')}</p>
          <p><strong>Uhrzeit:</strong> ${time} Uhr</p>
          <p><strong>Paket:</strong> ${packageId}</p>
          <p>Wir werden uns in Kürze bei Ihnen melden, um den Termin zu bestätigen.</p>
          <br>
          <p>Mit freundlichen Grüßen,</p>
          <p>Ihr Criattus Solutions Team</p>
        `, adminEmail);
      } catch (err) {
        console.error("Failed to send client email:", err);
      }
    }

    // Send email to admin
    try {
      await sendEmail(adminEmail, "Neue Terminbuchung", `
        <h1>Neue Terminbuchung erhalten</h1>
        <p><strong>Kunde:</strong> ${name}</p>
        <p><strong>E-Mail:</strong> ${email}</p>
        <p><strong>Telefon:</strong> ${phone}</p>
        <p><strong>Datum:</strong> ${new Date(date).toLocaleDateString('de-DE')}</p>
        <p><strong>Uhrzeit:</strong> ${time} Uhr</p>
        <p><strong>Paket:</strong> ${packageId}</p>
        <p><strong>Anmerkungen:</strong> ${notes || 'Keine'}</p>
      `, email);
    } catch (err) {
      console.error("Failed to send admin email:", err);
    }

    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to book appointment" });
  }
});

router.put("/admin/appointments/:id", async (req, res) => {
  const { date, time, package_id, notes, status } = req.body;
  try {
    await firestoreService.update("appointments", req.params.id, {
      date, time, package_id, notes, status
    });

    // Send email to client about the update
    try {
      const appointment = await firestoreService.getById("appointments", req.params.id);
      if (appointment && appointment.client_id) {
        const client = await clientsService.getById(appointment.client_id);
        if (client) {
          await sendEmail(client.email, "Update zu Ihrem Termin - Criattus Solutions", `
            <h1>Ihr Termin wurde aktualisiert</h1>
            <p>Hallo ${client.name},</p>
            <p>Es gibt eine Änderung an Ihrem Termin.</p>
            <p><strong>Neues Datum:</strong> ${new Date(date).toLocaleDateString('de-DE')}</p>
            <p><strong>Neue Uhrzeit:</strong> ${time} Uhr</p>
            <p><strong>Paket:</strong> ${package_id}</p>
            <p><strong>Status:</strong> ${status === 'confirmed' ? 'Bestätigt' : status === 'cancelled' ? 'Storniert' : 'In Bearbeitung'}</p>
            <p>Sie können alle Details in Ihrem <a href="${process.env.APP_URL}/kundenbereich">Kundenbereich</a> einsehen.</p>
            <br>
            <p>Mit freundlichen Grüßen,</p>
            <p>Ihr Criattus Solutions Team</p>
          `, process.env.RESEND_TO || "kontaktcleaner@criattussolution.com");
        }
      }
    } catch (err) {
      console.error("Failed to send appointment update email:", err);
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update appointment" });
  }
});

router.delete("/admin/appointments/:id", async (req, res) => {
  try {
    await firestoreService.delete("appointments", req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete appointment" });
  }
});

// Invoices
router.get("/admin/invoices", async (req, res) => {
  try {
    const invoices = await firestoreService.getAll("invoices");
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch invoices" });
  }
});

router.post("/admin/invoices", async (req, res) => {
  const { clientId, invoiceNumber, date, dueDate, status, subtotal, discount, netAmount, vatTotal, amount, notes, items, isVatExempt, paymentType, clientName, clientAddress, clientNumber, clientEmail } = req.body;
  try {
    const invoiceId = await firestoreService.create("invoices", {
      invoice_number: invoiceNumber, 
      client_id: clientId || null, 
      client_name: clientName || null,
      client_address: clientAddress || null,
      client_number: clientNumber || null,
      client_email: clientEmail || null,
      subtotal, 
      discount: discount || 0, 
      net_amount: netAmount, 
      vat_total: vatTotal, 
      amount, 
      date, 
      due_date: dueDate, 
      status, 
      notes, 
      is_vat_exempt: !!isVatExempt, 
      payment_type: paymentType || 'standard', 
      items: items || [], 
      taxNote: req.body.taxNote || null
    });

    // Send email to client about the new invoice
    try {
      const client = clientId ? await clientsService.getById(clientId) : null;
      const targetEmail = client ? client.email : clientEmail;
      const targetName = client ? client.name : clientName;
      if (targetEmail) {
        const settings = (await settingsService.getAll() || {}) as any;
        const companyName = settings.company_name || "Criattus Solutions Cleaner";
        const companyAddress = settings.company_address || "Schellingstr. 12, 07548 Gera";
        const companyPhone = settings.company_phone || "";
        const companyEmail = settings.company_email || "kontaktcleaner@criattussolution.com";
        const appUrl = process.env.APP_URL || "https://criattussolution.com";

        await sendEmail(
          targetEmail,
          `Neue Rechnungsnummer #${invoiceNumber} – ${companyName}`,
          `
          <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #e2e8f0; border-radius: 20px; background-color: #ffffff; color: #1e293b; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
            <div style="text-align: center; margin-bottom: 30px; border-bottom: 1px solid #f1f5f9; padding-bottom: 20px;">
              <h1 style="color: #0077ff; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">${companyName.toUpperCase()}</h1>
              <p style="color: #64748b; margin: 5px 0 0 0; font-size: 11px; text-transform: uppercase; font-weight: bold; letter-spacing: 1.5px;">Gebäudereinigung & Dienstleistungen</p>
            </div>
            
            <p style="font-size: 16px; line-height: 1.6; color: #334155;">Hallo <strong>${targetName || 'Kunde'}</strong>,</p>
            
            <p style="font-size: 15px; line-height: 1.6; color: #334155;">Vielen Dank für das uns entgegengebrachte Vertrauen. Es wurde soeben eine neue Rechnung für Sie erstellt und hinterlegt.</p>
            
            <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin: 25px 0;">
              <table style="width: 100%; border-collapse: collapse;">
                <tr>
                  <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
                    <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Rechnungsnummer</div>
                    <div style="font-size: 15px; font-weight: bold; color: #0077ff; font-family: monospace; word-break: break-all;">${invoiceNumber}</div>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
                    <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Rechnungsdatum</div>
                    <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">${new Date(date || Date.now()).toLocaleDateString('de-DE')}</div>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
                    <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Fälligkeitsdatum</div>
                    <div style="font-size: 14px; font-weight: bold; color: #ef4444; word-break: break-word;">${new Date(dueDate).toLocaleDateString('de-DE')}</div>
                  </td>
                </tr>
                <tr>
                  <td style="padding: 12px 0 0 0;">
                    <div style="font-size: 11px; font-weight: bold; color: #1e293b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Gesamtbetrag</div>
                    <div style="font-size: 20px; font-weight: 900; color: #22c55e; font-family: monospace; word-break: break-word;">${amount.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}</div>
                  </td>
                </tr>
              </table>
            </div>
            
            <div style="text-align: center; margin: 35px 0;">
              <a href="${appUrl}/kundenbereich" style="background-color: #0077ff; color: #ffffff; padding: 15px 30px; text-decoration: none; border-radius: 12px; font-weight: bold; font-size: 15px; display: inline-block; box-shadow: 0 4px 12px rgba(0, 119, 255, 0.25);" target="_blank">Rechnung online ansehen</a>
            </div>
            
            <p style="font-size: 14px; line-height: 1.6; color: #334155; text-align: center;">
              Sie können Ihre Rechnung auch jederzeit in Ihrem persönlichen <a href="${appUrl}/kundenbereich" style="color: #0077ff; font-weight: bold; text-decoration: none;">Kundenbereich</a> einsehen, verwalten und herunterladen.
            </p>
            
            <div style="margin-top: 35px; border-top: 1px solid #f1f5f9; padding-top: 20px; font-size: 12px; color: #64748b; line-height: 1.6;">
              <p style="margin: 0; font-weight: bold;">Zahlungsbedingungen:</p>
              <p style="margin: 5px 0 0 0;">Bitte überweisen Sie den Betrag innerhalb von 7 Tagen auf das auf der Rechnung angegebene Bankkonto.</p>
            </div>
            
            <div style="margin-top: 30px; border-top: 1px solid #f1f5f9; padding-top: 20px; text-align: center;">
              <p style="margin: 0; font-size: 13px; color: #64748b;">Mit freundlichen Grüßen,</p>
              <p style="margin: 5px 0 0 0; font-size: 14px; font-weight: bold; color: #1e293b;">Ihr ${companyName} Team</p>
              <p style="margin: 5px 0 0 0; font-size: 11px; color: #64748b;">${companyAddress} ${companyPhone ? `| Tel: ${companyPhone}` : ''}</p>
            </div>
          </div>
          `,
          companyEmail
        );
      }
    } catch (err) {
      console.error("Failed to send invoice email:", err);
    }

    const fullInvoice = { id: invoiceId, ...req.body, client_id: clientId, client_name: clientName, client_email: clientEmail, invoice_number: invoiceNumber, notes };
    await syncDocumentToCustomerDocuments("invoices", fullInvoice);
    res.json({ success: true, id: invoiceId });
  } catch (error) {
    res.status(500).json({ error: "Failed to create invoice" });
  }
});

router.put("/admin/invoices/:id", async (req, res) => {
  const { clientId, invoiceNumber, date, dueDate, status, subtotal, discount, netAmount, vatTotal, amount, notes, items, isVatExempt, paymentType, taxNote, clientName, clientAddress, clientNumber, clientEmail } = req.body;
  try {
    await firestoreService.update("invoices", req.params.id, {
      invoice_number: invoiceNumber, 
      client_id: clientId || null, 
      client_name: clientName || null,
      client_address: clientAddress || null,
      client_number: clientNumber || null,
      client_email: clientEmail || null,
      subtotal, 
      discount: discount || 0, 
      net_amount: netAmount, 
      vat_total: vatTotal, 
      amount, 
      date, 
      due_date: dueDate, 
      status, 
      notes, 
      is_vat_exempt: !!isVatExempt, 
      payment_type: paymentType || 'standard', 
      items: items || [], 
      taxNote: taxNote || null
    });
    await syncDocumentToCustomerDocuments("invoices", { id: req.params.id, ...req.body, client_id: clientId, client_name: clientName, client_email: clientEmail, invoice_number: invoiceNumber, notes });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update invoice" });
  }
});

router.delete("/admin/invoices/:id", async (req, res) => {
  try {
    await firestoreService.delete("invoices", req.params.id);
    await firestoreService.delete("customer_documents", `sync_invoices_${req.params.id}`);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete invoice" });
  }
});

router.post("/admin/invoices/:id/pdf", upload.single("file"), async (req: any, res) => {
  const { id } = req.params;
  const file = req.file;
  
  if (!file) {
    return res.status(400).json({ error: "No file provided" });
  }

  try {
    const url = await uploadToR2(file);
    await firestoreService.update("invoices", id, { pdf_url: url });
    const updatedInvoice = await firestoreService.getById("invoices", id);
    if (updatedInvoice) {
      await syncDocumentToCustomerDocuments("invoices", updatedInvoice);
    }

    // Send email to client with direct PDF download link
    try {
      const invoice = await firestoreService.getById("invoices", id);
      if (invoice) {
        const client = await clientsService.getById(invoice.client_id);
        if (client) {
          const invoiceNumber = invoice.invoice_number;
          const amount = invoice.amount || 0;
          const dueDate = invoice.due_date;
          
          await sendEmail(
            client.email,
            `Neue Rechnung #${invoiceNumber} - Criattus Solutions`,
            `
            <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #e2e8f0; border-radius: 20px; background-color: #ffffff; color: #1e293b; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
              <div style="text-align: center; margin-bottom: 30px; border-bottom: 1px solid #f1f5f9; padding-bottom: 20px;">
                <h1 style="color: #0077ff; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">CRIATTUS SOLUTIONS</h1>
                <p style="color: #64748b; margin: 5px 0 0 0; font-size: 11px; text-transform: uppercase; font-weight: bold; letter-spacing: 1.5px;">Gebäudereinigung & Dienstleistungen</p>
              </div>
              
              <p style="font-size: 16px; line-height: 1.6; color: #334155;">Hallo <strong>${client.name}</strong>,</p>
              
              <p style="font-size: 15px; line-height: 1.6; color: #334155;">Vielen Dank für das uns entgegengebrachte Vertrauen. Es wurde soeben eine neue Rechnung für Sie erstellt und hinterlegt.</p>
              
              <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin: 25px 0;">
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
                      <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Rechnungsnummer</div>
                      <div style="font-size: 15px; font-weight: bold; color: #0077ff; font-family: monospace; word-break: break-all;">${invoiceNumber}</div>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
                      <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Rechnungsdatum</div>
                      <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">${new Date(invoice.date || Date.now()).toLocaleDateString('de-DE')}</div>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
                      <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Fälligkeitsdatum</div>
                      <div style="font-size: 14px; font-weight: bold; color: #ef4444; word-break: break-word;">${new Date(dueDate).toLocaleDateString('de-DE')}</div>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 12px 0 0 0;">
                      <div style="font-size: 11px; font-weight: bold; color: #1e293b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Gesamtbetrag</div>
                      <div style="font-size: 20px; font-weight: 900; color: #22c55e; font-family: monospace; word-break: break-word;">${amount.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}</div>
                    </td>
                  </tr>
                </table>
              </div>
              
              <div style="text-align: center; margin: 35px 0;">
                <a href="${url}" style="background-color: #0077ff; color: #ffffff; padding: 15px 30px; text-decoration: none; border-radius: 12px; font-weight: bold; font-size: 15px; display: inline-block; box-shadow: 0 4px 12px rgba(0, 119, 255, 0.25); index-decoration: none;" target="_blank">Rechnung als PDF herunterladen</a>
              </div>
              
              <p style="font-size: 14px; line-height: 1.6; color: #334155; text-align: center;">
                Sie können Ihre Rechnung auch jederzeit in Ihrem persönlichen <a href="${process.env.APP_URL}/kundenbereich" style="color: #0077ff; font-weight: bold; text-decoration: none;">Kundenbereich</a> einsehen, verwalten und herunterladen.
              </p>
              
              <div style="margin-top: 35px; border-top: 1px solid #f1f5f9; padding-top: 20px; font-size: 12px; color: #64748b; line-height: 1.6;">
                <p style="margin: 0; font-weight: bold;">Zahlungsbedingungen:</p>
                <p style="margin: 5px 0 0 0;">Bitte überweisen Sie den Betrag innerhalb von 7 Tagen auf das auf der Rechnung angegebene Bankkonto.</p>
              </div>
              
              <div style="margin-top: 30px; border-top: 1px solid #f1f5f9; padding-top: 20px; text-align: center;">
                <p style="margin: 0; font-size: 13px; color: #64748b;">Mit freundlichen Grüßen,</p>
                <p style="margin: 5px 0 0 0; font-size: 14px; font-weight: bold; color: #1e293b;">Ihr Criattus Solutions Cleaner Team</p>
              </div>
            </div>
            `,
            process.env.RESEND_TO || "kontaktcleaner@criattussolution.com"
          );
        }
      }
    } catch (err) {
      console.error("[Invoice PDF Email] Error notifying client:", err);
    }

    res.json({ success: true, pdfUrl: url });
  } catch (error: any) {
    console.error("[Invoice PDF Detail] Upload failed:", error);
    res.status(500).json({ error: "Failed to upload invoice PDF and notify client" });
  }
});

// Reports
router.post("/admin/reports", upload.array("media", 20), async (req: any, res) => {
  const { appointmentId, clientId, notes, checklist, mediaInfo } = req.body;
  const files = req.files as any[];
  const finalAppointmentId = appointmentId === '' || appointmentId === 'null' ? null : appointmentId;
  try {
    const parsedChecklist = checklist ? JSON.parse(checklist) : [];
    const mediaUrls: { url: string, type: string, comparison: string, description: string }[] = [];
    
    if (files && mediaInfo) {
      const parsedMedia = JSON.parse(mediaInfo);
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const info = parsedMedia[i] || {};
        const type = file.mimetype.startsWith('video') ? 'video' : 'image';
        const url = await uploadToR2(file);
        mediaUrls.push({ url, type, comparison: info.comparison_type || 'after', description: info.description || '' });
      }
    }

    const reportId = await firestoreService.create("cleaning_reports", {
      appointment_id: finalAppointmentId, client_id: clientId, notes, checklist: parsedChecklist, gallery: mediaUrls
    });

    // Send email to client with report and images
    try {
      const client = await clientsService.getById(clientId);
      if (client) {
        const beforeImages = mediaUrls.filter(m => m.comparison === 'before').map(m => `<img src="${m.url}" style="width: 200px; margin: 5px; border-radius: 8px;" />`).join('');
        const afterImages = mediaUrls.filter(m => m.comparison === 'after').map(m => `<img src="${m.url}" style="width: 200px; margin: 5px; border-radius: 8px;" />`).join('');

        await sendEmail(client.email, "Ihr Reinigungsbericht - Criattus Solutions", `
          <h1>Ihr Reinigungsbericht ist fertig!</h1>
          <p>Hallo ${client.name},</p>
          <p>Die Reinigung wurde erfolgreich abgeschlossen. Hier sind die Details:</p>
          <p><strong>Anmerkungen:</strong> ${notes || 'Keine'}</p>
          
          ${beforeImages ? `<h3>Vorher:</h3><div>${beforeImages}</div>` : ''}
          ${afterImages ? `<h3>Nachher:</h3><div>${afterImages}</div>` : ''}
          
          <p>Sie können alle Details und Fotos auch in Ihrem <a href="${process.env.APP_URL}/kundenbereich">Kundenbereich</a> einsehen.</p>
          <br>
          <p>Mit freundlichen Grüßen,</p>
          <p>Ihr Criattus Solutions Team</p>
        `, process.env.RESEND_TO || "kontaktcleaner@criattussolution.com");
      }
    } catch (err) {
      console.error("Failed to send report email:", err);
    }

    res.json({ success: true, id: reportId });
  } catch (error) {
    res.status(500).json({ error: "Failed to create report" });
  }
});

router.get("/admin/reports", async (req, res) => {
  try {
    const reports = await firestoreService.getAll("cleaning_reports");
    res.json(reports);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch reports" });
  }
});

router.get("/client/reports/:clientId", async (req, res) => {
  try {
    const reports = await firestoreService.query("cleaning_reports", "client_id", "==", req.params.clientId);
    res.json(reports);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch reports" });
  }
});

router.delete("/admin/reports/:id", async (req, res) => {
  try {
    const report = await firestoreService.getById("cleaning_reports", req.params.id);
    if (report && report.gallery) {
      for (const item of report.gallery) {
        await deleteFromR2(item.url);
      }
    }
    await firestoreService.delete("cleaning_reports", req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete report" });
  }
});

// Shared Files
router.get("/shared-files/:clientId", async (req, res) => {
  try {
    const files = await firestoreService.query("shared_files", "client_id", "==", req.params.clientId);
    res.json(files);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch files" });
  }
});

router.post("/shared-files/upload", upload.single("file"), async (req: any, res) => {
  const { clientId, uploadedBy, documentTitle, description } = req.body;
  const file = req.file;
  
  console.log(`[Upload] Attempting upload for client ${clientId} by ${uploadedBy} Title: ${documentTitle}`);
  
  if (!file) {
    console.error("[Upload] No file provided in request");
    return res.status(400).json({ error: "No file" });
  }
  
  try {
    const url = await uploadToR2(file);
    console.log(`[Upload] File uploaded to storage: ${url}`);
    
    const id = await firestoreService.create("shared_files", {
      client_id: clientId, 
      file_name: file.originalname, 
      file_path: url, 
      file_type: file.mimetype, 
      uploaded_by: uploadedBy,
      document_title: documentTitle || "",
      description: description || ""
    });
    
    // Send email to client about the shared file
    try {
      const client = await clientsService.getById(clientId);
      if (client) {
        const isPhoto = file.mimetype.startsWith('image/');
        const subject = isPhoto 
          ? "Hausunterlagen: Neue Fotos der ausgeführten Arbeiten hochgeladen - Criattus Solutions" 
          : "Neue Datei für Sie freigegeben - Criattus Solutions";
        
        const content = isPhoto 
          ? `
            <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #e2e8f0; border-radius: 20px; background-color: #ffffff; color: #1e293b; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
              <div style="text-align: center; margin-bottom: 30px; border-bottom: 1px solid #f1f5f9; padding-bottom: 20px;">
                <h1 style="color: #0077ff; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">CRIATTUS SOLUTIONS</h1>
                <p style="color: #64748b; margin: 5px 0 0 0; font-size: 11px; text-transform: uppercase; font-weight: bold; letter-spacing: 1.5px;">Gebäudereinigung & Dienstleistungen</p>
              </div>
              
              <p style="font-size: 16px; line-height: 1.6; color: #334155;">Hallo <strong>${client.name}</strong>,</p>
              
              <p style="font-size: 15px; line-height: 1.6; color: #334155;">Es wurden neue Fotos von der ausgeführten Arbeit für Ihr Objekt hochgeladen und in Ihren <strong>Hausunterlagen</strong> hinterlegt.</p>
              
              <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin: 25px 0; text-align: center;">
                <p style="margin: 0; color: #64748b; font-size: 13px; font-weight: bold; text-transform: uppercase;">Neue Datei:</p>
                <p style="margin: 10px 0; font-weight: bold; color: #0077ff; font-size: 16px;">${file.originalname}</p>
                <img src="${url}" style="width: 280px; max-width: 100%; border-radius: 12px; margin-top: 10px; border: 1px solid #cbd5e1; box-shadow: 0 4px 6px rgba(0,0,0,0.05);" alt="Arbeitsfoto" referrerPolicy="no-referrer" />
              </div>

              <div style="text-align: center; margin: 35px 0;">
                <a href="${process.env.APP_URL || 'https://criattussolution.com'}/kundenbereich" style="background-color: #0077ff; color: #ffffff; padding: 15px 30px; text-decoration: none; border-radius: 12px; font-weight: bold; font-size: 15px; display: inline-block; box-shadow: 0 4px 12px rgba(0, 119, 255, 0.25);" target="_blank">Kundenbereich öffnen</a>
              </div>
              
              <p style="font-size: 14px; line-height: 1.6; color: #334155; text-align: center;">
                Sie können die hochgeladenen Fotos und Dokumente jederzeit online in Ihrem persönlichen <a href="${process.env.APP_URL || 'https://criattussolution.com'}/kundenbereich" style="color: #0077ff; font-weight: bold; text-decoration: none;">Kundenbereich</a> unter "Hausunterlagen" ansehen und herunterladen.
              </p>
              
              <div style="margin-top: 30px; border-top: 1px solid #f1f5f9; padding-top: 20px; text-align: center;">
                <p style="margin: 0; font-size: 13px; color: #64748b;">Mit freundlichen Grüßen,</p>
                <p style="margin: 5px 0 0 0; font-size: 14px; font-weight: bold; color: #1e293b;">Ihr Criattus Solutions Team</p>
              </div>
            </div>
          `
          : `
            <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #e2e8f0; border-radius: 20px; background-color: #ffffff; color: #1e293b; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
              <div style="text-align: center; margin-bottom: 30px; border-bottom: 1px solid #f1f5f9; padding-bottom: 20px;">
                <h1 style="color: #0077ff; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">CRIATTUS SOLUTIONS</h1>
                <p style="color: #64748b; margin: 5px 0 0 0; font-size: 11px; text-transform: uppercase; font-weight: bold; letter-spacing: 1.5px;">Gebäudereinigung & Dienstleistungen</p>
              </div>
              <p style="font-size: 16px; line-height: 1.6; color: #334155;">Hallo <strong>${client.name}</strong>,</p>
              <p style="font-size: 15px; line-height: 1.6; color: #334155;">Es wurde ein neues Dokument für Sie im Kundenbereich freigegeben.</p>
              <p style="font-size: 15px; line-height: 1.6; color: #334155;"><strong>Dateiname:</strong> ${file.originalname}</p>
              <p style="font-size: 15px; line-height: 1.6; color: #334155;">Sie finden dieses Dokument unter "Geteilte Dateien" in Ihrem Kundenbereich.</p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="${process.env.APP_URL || 'https://criattussolution.com'}/kundenbereich" style="background-color: #0077ff; color: #ffffff; padding: 12px 25px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Kundenbereich öffnen</a>
              </div>
              <p style="font-size: 13px; color: #64748b; text-align: center;">Mit freundlichen Grüßen,<br>Ihr Criattus Solutions Team</p>
            </div>
          `;

        await sendEmail(client.email, subject, content, process.env.RESEND_TO || "kontaktcleaner@criattussolution.com");
      }
    } catch (err) {
      console.error("[Upload] Failed to send file shared email:", err);
    }

    res.json({ success: true, id });
  } catch (error: any) {
    res.status(500).json({ error: "Failed to upload", details: error.message });
  }
});

router.delete("/shared-files/:fileId", async (req, res) => {
  try {
    const file = await firestoreService.getById("shared_files", req.params.fileId);
    if (file) {
      await deleteFromR2(file.file_path);
      await firestoreService.delete("shared_files", req.params.fileId);
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete" });
  }
});

// Availability
router.get("/availability", async (req, res) => {
  try {
    const appointments = await firestoreService.getAll("appointments");
    const booked = (appointments as any[]).filter(a => a.status !== 'cancelled').map(a => a.date);
    res.json({ booked });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch availability" });
  }
});

// Client Dashboard
router.get("/client/dashboard/:clientId", async (req, res) => {
  const { clientId } = req.params;
  try {
    const appointments = await firestoreService.query("appointments", "client_id", "==", clientId);
    const invoices = await firestoreService.query("invoices", "client_id", "==", clientId);
    const reports = await firestoreService.query("cleaning_reports", "client_id", "==", clientId);
    
    res.json({ appointments, invoices, reports });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch dashboard data" });
  }
});

// Appointment Status
router.patch("/admin/appointments/:id/status", async (req, res) => {
  const { status } = req.body;
  try {
    await firestoreService.update("appointments", req.params.id, { status });
    
    // Send email to client about status update
    try {
      const appointment = await firestoreService.getById("appointments", req.params.id);
      if (appointment && appointment.client_id) {
        const client = await clientsService.getById(appointment.client_id);
        if (client) {
          const statusText = status === 'confirmed' ? 'Bestätigt' : status === 'cancelled' ? 'Storniert' : 'In Bearbeitung';
          await sendEmail(client.email, `Status-Update zu Ihrem Termin - Criattus Solutions`, `
            <h1>Update zu Ihrem Termin</h1>
            <p>Hallo ${client.name},</p>
            <p>Der Status Ihres Termins am ${new Date(appointment.date).toLocaleDateString('de-DE')} um ${appointment.time} Uhr wurde aktualisiert.</p>
            <p><strong>Neuer Status:</strong> ${statusText}</p>
            <p>Sie können alle Details in Ihrem <a href="${process.env.APP_URL}/kundenbereich">Kundenbereich</a> einsehen.</p>
            <br>
            <p>Mit freundlichen Grüßen,</p>
            <p>Ihr Criattus Solutions Team</p>
          `, process.env.RESEND_TO || "kontaktcleaner@criattussolution.com");
        }
      }
    } catch (err) {
      console.error("Failed to send status update email:", err);
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update status" });
  }
});

// Settings
router.get("/admin/settings", async (req, res) => {
  try {
    const settings = await settingsService.getAll();
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch settings" });
  }
});

router.post("/admin/settings", async (req, res) => {
  try {
    for (const [key, value] of Object.entries(req.body)) {
      await settingsService.set(key, value as string);
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update settings" });
  }
});

// Chatbot
router.post("/chat", async (req, res) => {
  const { message } = req.body;
  if (!process.env.GEMINI_API_KEY) {
    console.warn("WARNING: GEMINI_API_KEY environment variable is not defined. Chat bot operates in fallback mode.");
    return res.json({ 
      text: "Hallo! Ich bin Ihr Criattus-Assistent. Der Gemini AI Chat ist derzeit im Backend nicht mit einem funktionierenden API-Schlüssel konfiguriert. Bitte tragen Sie GEMINI_API_KEY im .env ein, um die volle künstliche Intelligenz zu aktivieren." 
    });
  }
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [{ role: 'user', parts: [{ text: message }] }],
      config: { systemInstruction: "Format formatting clearly in HTML or plain text. You are a professional, helpful assistant for Criattus Solutions Cleaner, a luxury eco-cleaning service in Germany. Be extremely clean, warm, professional and brief." }
    });
    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini chatbot error:", error);
    res.status(500).json({ error: "Failed to generate response", details: error.message });
  }
});

// Contact Messages
// Contact Messages
router.get("/admin/contact", async (req, res) => {
  try {
    const messages = await firestoreService.getAll("contact_messages");
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});

// Quotes
router.get("/admin/quotes", async (req, res) => {
  try {
    const quotes = await quotesService.getAll();
    res.json(quotes);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch quotes" });
  }
});

router.post("/quotes", async (req, res) => {
  try {
    const id = await quotesService.create(req.body);
    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to create quote" });
  }
});

router.post("/admin/quotes", async (req, res) => {
  try {
    const id = await quotesService.create(req.body);
    const createdQuote = { ...req.body, id };
    await syncDocumentToCustomerDocuments("quotes", createdQuote);
    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to create quote" });
  }
});

router.put("/admin/quotes/:id", async (req, res) => {
  try {
    const quoteData = { ...req.body };
    delete quoteData.id; // Don't save the document ID in the data itself
    await firestoreService.update("quotes", req.params.id, quoteData);
    const updatedQuote = { ...req.body, id: req.params.id };
    await syncDocumentToCustomerDocuments("quotes", updatedQuote);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update quote" });
  }
});

router.patch("/admin/quotes/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    await firestoreService.update("quotes", req.params.id, { status });
    const updatedQuote = await firestoreService.getById("quotes", req.params.id);
    if (updatedQuote) {
      await syncDocumentToCustomerDocuments("quotes", updatedQuote);
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update quote status" });
  }
});

router.delete("/admin/quotes/:id", async (req, res) => {
  try {
    await quotesService.delete(req.params.id);
    await firestoreService.delete("customer_documents", `sync_quotes_${req.params.id}`);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete quote" });
  }
});

// Admin Dashboard Stats
router.get("/admin/dashboard", async (req, res) => {
  try {
    const clients = await clientsService.getAll();
    const appointments = await firestoreService.getAll("appointments");
    const contacts = await firestoreService.getAll("contact_messages");
    const quotes = await quotesService.getAll();
    const invoices = await firestoreService.getAll("invoices");

    res.json({
      stats: {
        totalClients: clients.length,
        totalAppointments: appointments.length,
        pendingAppointments: appointments.filter((a: any) => a.status === 'pending').length,
        totalContacts: contacts.length,
        newContacts: contacts.filter((c: any) => c.status === 'new').length,
        totalQuotes: quotes.length,
        totalRevenue: invoices.reduce((sum: number, inv: any) => sum + (Number(inv.amount) || 0), 0)
      },
      recentAppointments: appointments.slice(0, 5),
      recentContacts: contacts.slice(0, 5)
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch dashboard" });
  }
});

// Email Logs
router.get("/admin/email-logs", async (req, res) => {
  try {
    const logs = await firestoreService.getAll("email_logs", "created_at");
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch email logs" });
  }
});

router.post("/contact", async (req, res) => {
  const { name, email, subject, message } = req.body;
  try {
    const id = await firestoreService.create("contact_messages", {
      name, email, subject, message, status: 'new'
    });

    // Send email to admin
    try {
      const adminEmail = process.env.RESEND_TO || "kontaktcleaner@criattussolution.com";
      await sendEmail(adminEmail, `Neue Kontaktanfrage: ${subject || 'Kein Betreff'}`, `
        <h1>Neue Kontaktanfrage erhalten</h1>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>E-Mail:</strong> ${email}</p>
        <p><strong>Betreff:</strong> ${subject || 'Kein Betreff'}</p>
        <p><strong>Nachricht:</strong></p>
        <p>${message}</p>
      `, email);
    } catch (err) {
      console.error("Failed to send contact email to admin:", err);
    }

    // Send email to client
    try {
      if (email) {
        await sendEmail(email, `Bestätigung Ihrer Kontaktanfrage - Criattus Solutions`, `
          <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #e2e8f0; border-radius: 20px; background-color: #ffffff; color: #1e293b; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
            <div style="text-align: center; margin-bottom: 30px; border-bottom: 1px solid #f1f5f9; padding-bottom: 20px;">
              <h1 style="color: #0077ff; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">CRIATTUS SOLUTIONS</h1>
              <p style="color: #64748b; margin: 5px 0 0 0; font-size: 11px; text-transform: uppercase; font-weight: bold; letter-spacing: 1.5px;">Gebäudereinigung & Dienstleistungen</p>
            </div>
            <p style="font-size: 16px; line-height: 1.6; color: #334155;">Hallo <strong>${name}</strong>,</p>
            <p style="font-size: 15px; line-height: 1.6; color: #334155;">Vielen Dank für Ihre Nachricht! Wir haben Ihre Anfrage erhalten und werden uns in Kürze bei Ihnen melden.</p>
            <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin: 25px 0;">
              <p style="margin: 0 0 10px 0; color: #64748b; font-size: 12px; font-weight: bold; text-transform: uppercase;">Zusammenfassung Ihrer Nachricht:</p>
              <p style="margin: 5px 0; font-size: 14px;"><strong>Betreff:</strong> ${subject || 'Kein Betreff'}</p>
              <p style="margin: 5px 0; font-size: 14px;"><strong>Nachricht:</strong></p>
              <p style="margin: 5px 0; font-size: 14px; color: #475569; font-style: italic;">"${message}"</p>
            </div>
            <p style="font-size: 13px; color: #64748b; text-align: center; margin-top: 30px;">Mit freundlichen Grüßen,<br>Ihr Criattus Solutions Team</p>
          </div>
        `);
      }
    } catch (err) {
      console.error("Failed to send contact confirmation email to client:", err);
    }

    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to send message" });
  }
});

router.patch("/admin/contact/:id/status", async (req, res) => {
  const { status } = req.body;
  try {
    await firestoreService.update("contact_messages", req.params.id, { status });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update status" });
  }
});

router.delete("/admin/contact/:id", async (req, res) => {
  try {
    await firestoreService.delete("contact_messages", req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete message" });
  }
});

// ==========================================
// REFERRAL & VOUCHER SYSTEM
// ==========================================

// Submit a new referral
router.post("/referrals", async (req, res) => {
  const { 
    referrerName, 
    referrerContact, 
    referredCustomerName, 
    referredCustomerContact, 
    cleaningType, 
    address, 
    message 
  } = req.body;

  try {
    // Determine benefit type based on cleaningType (Treppenhausreinigung leads to 10% rabatt, others to 1 hour free)
    const isTreppenhaus = cleaningType === 'Treppenhausreinigung';
    const benefitType = isTreppenhaus ? '10_rabatt' : '1_stunde_kostenlos';

    // Generate unique code format GESCHENK-2026-XXXXX
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let randomPart = '';
    for (let i = 0; i < 5; i++) {
      randomPart += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const voucherCode = `GESCHENK-2026-${randomPart}`;

    const id = await firestoreService.create("referrals", {
      referrerName,
      referrerContact,
      referredCustomerName,
      referredCustomerContact,
      cleaningType,
      address,
      message: message || '',
      status: 'ausstehend', // options: ausstehend, bezahlt, abbruch
      voucherCode,
      voucherBenefit: benefitType,
      voucherStatus: 'inaktiv' // options: inaktiv, aktiv, benutzt
    });
    const createdReferral = await firestoreService.getById("referrals", id);
    if (createdReferral) {
      await syncDocumentToCustomerDocuments("referrals", createdReferral);
    }

    // Notify administrator by email
    const adminEmail = process.env.RESEND_TO || "kontaktcleaner@criattussolution.com";
    try {
      await sendEmail(
        adminEmail, 
        `Neue Empfehlung von ${referrerName}`, 
        `
          <h1>Neue Kundenempfehlung erhalten</h1>
          <p><strong>Empfehlender Kunde:</strong> ${referrerName} (${referrerContact})</p>
          <p><strong>Empfohlener Kunde / Unternehmen:</strong> ${referredCustomerName} (${referredCustomerContact})</p>
          <p><strong>Gewünschte Reinigung:</strong> ${cleaningType}</p>
          <p><strong>Adresse/Ort des Objekts:</strong> ${address}</p>
          <p><strong>Nachricht:</strong> ${message || 'Keine Nachricht'}</p>
          <p><strong>Generierter Gutscheincode:</strong> <code>${voucherCode}</code> (aktuell inaktiv)</p>
        `, 
        referrerContact.includes('@') ? referrerContact : undefined
      );
    } catch (err) {
      console.error("Failed to send referral email to admin:", err);
    }

    res.json({ success: true, id, voucherCode });
  } catch (error) {
    console.error("Failed to submit referral:", error);
    res.status(500).json({ error: "Failed to submit referral" });
  }
});

// Validate voucher code
router.post("/vouchers/validate", async (req, res) => {
  const { code, serviceType } = req.body;
  if (!code) {
    return res.status(400).json({ success: false, isValid: false, status: 'invalid', message: "Dieser Gutschein-Code ist leider ungültig." });
  }

  const upperCode = code.toUpperCase().trim();

  // Keep compatibility with hardcoded promotional codes in Quote.tsx
  if (['CRIATTUS10', 'PROMO10'].includes(upperCode)) {
    if (serviceType && serviceType !== 'gebaeude') {
      return res.json({
        success: false,
        isValid: false,
        status: 'service_mismatch',
        message: "Dieser Gutschein ist für diese Reinigungsart nicht gültig."
      });
    }
    return res.json({ 
      success: true, 
      isValid: true, 
      status: 'valid', 
      benefitType: '10_rabatt',
      discountType: 'percent', 
      discountValue: 10, 
      message: "Ihr Gutschein wurde erfolgreich aktiviert." 
    });
  }
  if (upperCode === 'TEST5') {
    return res.json({ 
      success: true, 
      isValid: true, 
      status: 'valid', 
      benefitType: '5_euro',
      discountType: 'fixed', 
      discountValue: 5, 
      message: "Ihr Gutschein wurde erfolgreich aktiviert." 
    });
  }

  try {
    const results = await firestoreService.query("referrals", "voucherCode", "==", upperCode);
    if (results.length === 0) {
      return res.json({ success: false, isValid: false, status: 'invalid', message: "Dieser Gutschein-Code ist leider ungültig." });
    }

    const ref = results[0];

    // Status mapping check
    const status = (ref.voucherStatus || '').toLowerCase().trim();

    if (status === 'benutzt') {
      return res.json({ success: false, isValid: false, status: 'used', message: "Dieser Gutschein-Code wurde bereits eingelöst." });
    }
    if (status === 'inaktiv' || status === 'noch_nicht_aktiviert' || status === 'noch nicht aktiviert') {
      return res.json({ success: false, isValid: false, status: 'inactive', message: "Dieser Gutschein-Code ist noch nicht aktiviert." });
    }
    if (status === 'abgelaufen') {
      return res.json({ success: false, isValid: false, status: 'expired', message: "Dieser Gutschein-Code ist leider abgelaufen." });
    }
    if (status === 'storniert') {
      return res.json({ success: false, isValid: false, status: 'invalid', message: "Dieser Gutschein-Code ist leider ungültig." });
    }

    // Expiration date validity checks (Gültig bis)
    if (ref.validUntil) {
      const today = new Date().toISOString().split('T')[0]; // format YYYY-MM-DD
      if (today > ref.validUntil) {
        return res.json({ success: false, isValid: false, status: 'expired', message: "Dieser Gutschein-Code ist leider abgelaufen." });
      }
    }

    // Check service type compatibility
    if (serviceType) {
      const vType = ref.voucherType || '';
      const vBenefit = ref.voucherBenefit || '';
      const isFreeHour = vBenefit === '1_stunde_kostenlos' || vType.includes('Stunde') || vType.includes('kostenlos');
      const isPromoPercent = vBenefit === '10_rabatt' || vType.includes('10%') || vType.includes('Rabatt');

      if (isFreeHour && serviceType === 'gebaeude') {
        return res.json({ success: false, isValid: false, status: 'service_mismatch', message: "Dieser Gutschein ist für diese Reinigungsart nicht gültig." });
      }
      if (isPromoPercent && serviceType !== 'gebaeude') {
        return res.json({ success: false, isValid: false, status: 'service_mismatch', message: "Dieser Gutschein ist für diese Reinigungsart nicht gültig." });
      }
    }

    // Otherwise, if active and compatible
    if (status === 'aktiv') {
      return res.json({
        success: true,
        isValid: true,
        status: 'valid',
        message: "Ihr Gutschein wurde erfolgreich aktiviert.",
        benefitType: ref.voucherBenefit || (ref.voucherType === '10% Rabatt im ersten Monat' ? '10_rabatt' : '1_stunde_kostenlos'),
        discountType: (ref.voucherBenefit === '10_rabatt' || ref.voucherType === '10% Rabatt im ersten Monat') ? 'percent' : 'free_hour',
        discountValue: (ref.voucherBenefit === '10_rabatt' || ref.voucherType === '10% Rabatt im ersten Monat') ? 10 : 1
      });
    }

    res.json({ success: false, isValid: false, status: 'invalid', message: "Dieser Gutschein-Code ist leider ungültig." });
  } catch (error) {
    console.error("Failed to validate voucher:", error);
    res.status(500).json({ error: "Failed to validate voucher" });
  }
});

// Redeem coupon code
router.post("/vouchers/redeem", async (req, res) => {
  const { code } = req.body;
  if (!code) {
    return res.status(400).json({ success: false, error: "Missing voucher code" });
  }

  const upperCode = code.toUpperCase().trim();

  // Allow passing hardcoded codes
  if (['CRIATTUS10', 'PROMO10', 'TEST5'].includes(upperCode)) {
    return res.json({ success: true, message: "Code marked as redeemed" });
  }

  try {
    const results = await firestoreService.query("referrals", "voucherCode", "==", upperCode);
    if (results.length === 0) {
      return res.status(404).json({ success: false, error: "Voucher not found" });
    }

    const ref = results[0];
    const status = (ref.voucherStatus || '').toLowerCase().trim();
    if (status === 'benutzt') {
      return res.status(400).json({ success: false, error: "Voucher already used" });
    }
    if (status === 'inaktiv' || status === 'noch_nicht_aktiviert' || status === 'noch nicht aktiviert') {
      return res.status(400).json({ success: false, error: "Voucher is not active yet" });
    }

    await firestoreService.update("referrals", ref.id, { voucherStatus: 'benutzt' });
    res.json({ success: true, message: "Gutschein erfolgreich eingelöst." });
  } catch (error) {
    console.error("Failed to redeem voucher:", error);
    res.status(500).json({ error: "Failed to redeem voucher" });
  }
});

// Admin referrals management endpoints
router.get("/admin/referrals", async (req, res) => {
  try {
    const list = await firestoreService.getAll("referrals", "created_at");
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch referrals" });
  }
});

// Create new admin referral / voucher
router.post("/admin/referrals", async (req, res) => {
  try {
    const { 
      voucherType,
      referrerName,
      referrerEmail,
      referrerPhone,
      referredCustomerName,
      cleaningType,
      voucherCode,
      voucherStatus,
      validUntil,
      notes
    } = req.body;

    const data: any = {
      ...req.body,
      voucherType,
      referrerName: referrerName || req.body.kundenname || '',
      referrerEmail: referrerEmail || req.body.kundenEmail || '',
      referrerPhone: referrerPhone || req.body.kundenTelefon || '',
      referredCustomerName: referredCustomerName || req.body.firmenname || '',
      cleaningType: cleaningType || req.body.kundentyp || 'Private Haushaltsreinigung',
      voucherCode: voucherCode.toUpperCase().trim(),
      voucherStatus: voucherStatus || 'noch_nicht_aktiviert',
      validUntil: validUntil || '',
      notes: notes || '',
      referrerContact: referrerEmail || req.body.kundenEmail || referrerPhone || req.body.kundenTelefon || 'Admin Created',
      referredCustomerContact: 'Admin Created',
      address: req.body.adresse || 'Admin Created',
      status: voucherStatus === 'aktiv' ? 'bezahlt' : 'ausstehend',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const id = await firestoreService.create("referrals", data);
    const createdReferral = await firestoreService.getById("referrals", id);
    if (createdReferral) {
      await syncDocumentToCustomerDocuments("referrals", createdReferral);
    }
    res.json({ success: true, id });
  } catch (error) {
    console.error("Failed to create referral:", error);
    res.status(500).json({ error: "Failed to create referral" });
  }
});

router.patch("/admin/referrals/:id", async (req, res) => {
  try {
    const bodyKeys = Object.keys(req.body);
    const updateData: any = {};
    for (const key of bodyKeys) {
      if (req.body[key] !== undefined) {
        updateData[key] = req.body[key];
      }
    }

    await firestoreService.update("referrals", req.params.id, updateData);
    const updatedReferral = await firestoreService.getById("referrals", req.params.id);
    if (updatedReferral) {
      await syncDocumentToCustomerDocuments("referrals", updatedReferral);
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update referral" });
  }
});

router.delete("/admin/referrals/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await firestoreService.delete("referrals", id);
    await firestoreService.delete("customer_documents", `sync_referrals_${id}`);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete referral" });
  }
});

// Debug
router.get("/debug/db-status", async (req, res) => {
  try {
    // Simple check for Firestore
    const admin = await adminsService.getByEmail("admincleaner@criattussolution.com");
    res.json({ 
      status: "ok", 
      type: "firestore",
      connected: !!admin
    });
  } catch (err: any) {
    res.status(500).json({ status: "error", message: err.message });
  }
});

router.get("/debug/test-email", async (req, res) => {
  const email = req.query.email as string || process.env.RESEND_TO;
  if (!email) return res.status(400).json({ error: "No email" });
  try {
    await sendEmail(email, "Test Email", "<h1>Test</h1>");
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Contracts
router.get("/admin/contracts", async (req, res) => {
  try {
    const contracts = await firestoreService.getAll("contracts");
    res.json(contracts.map((c: any) => ({
      ...c,
      clientId: c.client_id,
      clientName: c.client_name,
      clientEmail: c.client_email,
      clientAddress: c.client_address,
      clientResponsible: c.client_responsible,
      clientPhone: c.client_phone,
      propertyType: c.property_type,
      packageId: c.package_id,
      monthlyPrice: Number(c.monthly_price),
      pricePerCleaning: Number(c.price_per_cleaning),
      hourlyRate: Number(c.hourly_rate),
      discount: Number(c.discount),
      extraFee: Number(c.extra_fee),
      hasVAT: Boolean(c.has_vat),
      paymentDay: c.payment_day,
      paymentMethod: c.payment_method,
      bankName: c.bank_name,
      ownerName: c.owner_name,
      iban: c.iban,
      bic: c.bic,
      durationMonths: c.duration_months,
      noticePeriod: c.notice_period,
      startDate: c.start_date,
      hasInsurance: Boolean(c.has_insurance),
      serviceHours: c.service_hours,
      pdfUrl: c.pdf_url,
      includedAreas: c.included_areas || [],
      checklist: c.checklist || [],
      customItems: c.custom_items || []
    })));
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch contracts" });
  }
});

router.post("/admin/contracts", async (req, res) => {
  const { 
    clientId, clientName, clientEmail, clientAddress, clientResponsible, clientPhone,
    propertyType, floors, apartments, packageId, frequency, includedAreas, checklist, customItems,
    monthlyPrice, pricePerCleaning, hourlyRate, discount, extraFee, hasVAT, paymentDay, paymentMethod,
    bankName, ownerName, iban, bic, durationMonths, noticePeriod, startDate, hasInsurance, serviceHours, status, paymentType
  } = req.body;

  try {
    const id = await firestoreService.create("contracts", {
      client_id: clientId || null, client_name: clientName, client_email: clientEmail, client_address: clientAddress, client_responsible: clientResponsible, client_phone: clientPhone,
      property_type: propertyType, floors, apartments, package_id: packageId, frequency, included_areas: includedAreas || [], 
      checklist: checklist || [], custom_items: customItems || [],
      monthly_price: monthlyPrice, price_per_cleaning: pricePerCleaning, hourly_rate: hourlyRate, discount: discount || 0, extra_fee: extraFee || 0, 
      has_vat: !!hasVAT, taxNote: req.body.taxNote || null, payment_day: paymentDay, payment_method: paymentMethod, bank_name: bankName, owner_name: ownerName, iban, bic,
      duration_months: durationMonths, notice_period: noticePeriod, start_date: startDate, has_insurance: !!hasInsurance, 
      service_hours: serviceHours, status: status || 'draft', payment_type: paymentType || 'standard'
    });
    const createdContract = await firestoreService.getById("contracts", id);
    if (createdContract) {
      await syncDocumentToCustomerDocuments("contracts", createdContract);
    }
    res.json({ success: true, id });
  } catch (error) {
    console.error("Failed to save contract:", error);
    res.status(500).json({ error: "Failed to save contract" });
  }
});

router.put("/admin/contracts/:id", async (req, res) => {
  const { 
    clientId, clientName, clientEmail, clientAddress, clientResponsible, clientPhone,
    propertyType, floors, apartments, packageId, frequency, includedAreas, checklist, customItems,
    monthlyPrice, pricePerCleaning, hourlyRate, discount, extraFee, hasVAT, paymentDay, paymentMethod,
    bankName, ownerName, iban, bic, durationMonths, noticePeriod, startDate, hasInsurance, serviceHours, status, pdfUrl
  } = req.body;

  try {
    await firestoreService.update("contracts", req.params.id, {
      client_id: clientId || null, client_name: clientName, client_email: clientEmail, client_address: clientAddress, client_responsible: clientResponsible, client_phone: clientPhone,
      property_type: propertyType, floors, apartments, package_id: packageId, frequency, included_areas: includedAreas || [], 
      checklist: checklist || [], custom_items: customItems || [],
      monthly_price: monthlyPrice, price_per_cleaning: pricePerCleaning, hourly_rate: hourlyRate, discount: discount || 0, extra_fee: extraFee || 0, 
      has_vat: !!hasVAT, taxNote: req.body.taxNote || null, payment_day: paymentDay, payment_method: paymentMethod, bank_name: bankName, owner_name: ownerName, iban, bic,
      duration_months: durationMonths, notice_period: noticePeriod, start_date: startDate, has_insurance: !!hasInsurance, 
      service_hours: serviceHours, status, pdf_url: pdfUrl
    });
    const updatedContract = await firestoreService.getById("contracts", req.params.id);
    if (updatedContract) {
      await syncDocumentToCustomerDocuments("contracts", updatedContract);
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update contract" });
  }
});

router.delete("/admin/contracts/:id", async (req, res) => {
  try {
    await firestoreService.delete("contracts", req.params.id);
    await firestoreService.delete("customer_documents", `sync_contracts_${req.params.id}`);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete contract" });
  }
});

// Private Contracts
router.get("/admin/private-contracts", async (req, res) => {
  try {
    const contracts = await firestoreService.getAll("private_contracts");
    res.json(contracts.map((c: any) => ({
      id: c.id,
      clientName: c.client_name,
      clientEmail: c.client_email,
      clientAddress: c.client_address,
      clientPhone: c.client_phone,
      clientType: c.client_type,
      serviceAddress: c.service_address,
      cleaningType: c.cleaning_type,
      frequency: c.frequency,
      startDate: c.start_date,
      serviceHours: c.service_hours,
      hourlyRate: Number(c.hourly_rate),
      hasVAT: Boolean(c.has_vat),
      vatRate: c.vat_rate || "19%",
      isVatExempt: Boolean(c.is_vat_exempt),
      monthlyPrice: Number(c.monthly_price),
      notes: c.notes || "",
      status: c.status || "active",
      hasWiderruf: Boolean(c.has_widerruf),
      termsAccepted: Boolean(c.terms_accepted),
      selectedBankAccount: c.selected_bank_account || "Klarna",
      showCustomerEmail: c.show_customer_email !== false,
      paymentTerm: c.payment_term || "same_day",
      individualPaymentTerm: c.individual_payment_term || "",
      cancellationTerm: c.cancellation_term || "48_hours",
      individualCancellationTerm: c.individual_cancellation_term || "",
      billingType: c.billing_type || "monthly_fixed",
      taxTreatment: c.tax_treatment || "standard",
      customTaxFormulation: c.custom_tax_formulation || "",
      openCollaboration: Boolean(c.open_collaboration),
      pdfUrl: c.pdf_url || null,
      createdAt: c.created_at
    })));
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch private contracts" });
  }
});

router.post("/admin/private-contracts", async (req, res) => {
  const { 
    clientName, clientEmail, clientAddress, clientPhone, clientType,
    serviceAddress, cleaningType, frequency, startDate, serviceHours,
    hourlyRate, hasVAT, vatRate, isVatExempt, monthlyPrice, notes, status, hasWiderruf, termsAccepted,
    selectedBankAccount, showCustomerEmail, paymentTerm, individualPaymentTerm,
    cancellationTerm, individualCancellationTerm, billingType, taxTreatment, customTaxFormulation, openCollaboration, pdfUrl
  } = req.body;

  try {
    const id = await firestoreService.create("private_contracts", {
      client_name: clientName,
      client_email: clientEmail,
      client_address: clientAddress,
      client_phone: clientPhone,
      client_type: clientType,
      service_address: serviceAddress,
      cleaning_type: cleaningType,
      frequency,
      start_date: startDate,
      service_hours: serviceHours,
      hourly_rate: Number(hourlyRate),
      has_vat: !!hasVAT,
      vat_rate: vatRate || "19%",
      is_vat_exempt: !!isVatExempt,
      monthly_price: Number(monthlyPrice),
      notes: notes || "",
      status: status || "active",
      has_widerruf: !!hasWiderruf,
      terms_accepted: !!termsAccepted,
      selected_bank_account: selectedBankAccount || "Klarna",
      show_customer_email: showCustomerEmail !== false,
      payment_term: paymentTerm || "same_day",
      individual_payment_term: individualPaymentTerm || "",
      cancellation_term: cancellationTerm || "48_hours",
      individual_cancellation_term: individualCancellationTerm || "",
      billing_type: billingType || "monthly_fixed",
      tax_treatment: taxTreatment || "standard",
      custom_tax_formulation: customTaxFormulation || "",
      open_collaboration: !!openCollaboration,
      pdf_url: pdfUrl || null
    });
    const createdPrivateContract = await firestoreService.getById("private_contracts", id);
    if (createdPrivateContract) {
      await syncDocumentToCustomerDocuments("private_contracts", createdPrivateContract);
    }
    res.json({ success: true, id });
  } catch (error) {
    console.error("Failed to save private contract:", error);
    res.status(500).json({ error: "Failed to save private contract" });
  }
});

router.put("/admin/private-contracts/:id", async (req, res) => {
  const { 
    clientName, clientEmail, clientAddress, clientPhone, clientType,
    serviceAddress, cleaningType, frequency, startDate, serviceHours,
    hourlyRate, hasVAT, vatRate, isVatExempt, monthlyPrice, notes, status, hasWiderruf, termsAccepted,
    selectedBankAccount, showCustomerEmail, paymentTerm, individualPaymentTerm,
    cancellationTerm, individualCancellationTerm, billingType, taxTreatment, customTaxFormulation, openCollaboration, pdfUrl
  } = req.body;

  try {
    await firestoreService.update("private_contracts", req.params.id, {
      client_name: clientName,
      client_email: clientEmail,
      client_address: clientAddress,
      client_phone: clientPhone,
      client_type: clientType,
      service_address: serviceAddress,
      cleaning_type: cleaningType,
      frequency,
      start_date: startDate,
      service_hours: serviceHours,
      hourly_rate: Number(hourlyRate),
      has_vat: !!hasVAT,
      vat_rate: vatRate || "19%",
      is_vat_exempt: !!isVatExempt,
      monthly_price: Number(monthlyPrice),
      notes: notes || "",
      status: status || "active",
      has_widerruf: !!hasWiderruf,
      terms_accepted: !!termsAccepted,
      selected_bank_account: selectedBankAccount || "Klarna",
      show_customer_email: showCustomerEmail !== false,
      payment_term: paymentTerm || "same_day",
      individual_payment_term: individualPaymentTerm || "",
      cancellation_term: cancellationTerm || "48_hours",
      individual_cancellation_term: individualCancellationTerm || "",
      billing_type: billingType || "monthly_fixed",
      tax_treatment: taxTreatment || "standard",
      custom_tax_formulation: customTaxFormulation || "",
      open_collaboration: !!openCollaboration,
      pdf_url: pdfUrl || null
    });
    const updatedPrivateContract = await firestoreService.getById("private_contracts", req.params.id);
    if (updatedPrivateContract) {
      await syncDocumentToCustomerDocuments("private_contracts", updatedPrivateContract);
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update private contract" });
  }
});

router.delete("/admin/private-contracts/:id", async (req, res) => {
  try {
    await firestoreService.delete("private_contracts", req.params.id);
    await firestoreService.delete("customer_documents", `sync_private_contracts_${req.params.id}`);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete private contract" });
  }
});

// Customer Letters (Kundenanschreiben / Schriftverkehr)
router.get("/admin/customer-letters", async (req, res) => {
  try {
    const letters = await firestoreService.getAll("customer_letters");
    res.json(letters);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch customer letters" });
  }
});

router.post("/admin/customer-letters", async (req, res) => {
  try {
    const letterData = { ...req.body };
    delete letterData.id;
    const id = await firestoreService.create("customer_letters", letterData);
    const createdLetter = await firestoreService.getById("customer_letters", id);
    if (createdLetter) {
      await syncDocumentToCustomerDocuments("customer_letters", createdLetter);

      // Send email notifications
      const clientEmail = createdLetter.email || "";
      const adminEmail = process.env.RESEND_TO || "kontaktcleaner@criattussolution.com";

      if (clientEmail) {
        // Send notification to customer
        try {
          await sendEmail(clientEmail, `Neue Nachricht von Criattus Solutions - ${createdLetter.subject || 'Wichtige Mitteilung'}`, `
            <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #e2e8f0; border-radius: 20px; background-color: #ffffff; color: #1e293b; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
              <div style="text-align: center; margin-bottom: 30px; border-bottom: 1px solid #f1f5f9; padding-bottom: 20px;">
                <h1 style="color: #0077ff; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">CRIATTUS SOLUTIONS</h1>
                <p style="color: #64748b; margin: 5px 0 0 0; font-size: 11px; text-transform: uppercase; font-weight: bold; letter-spacing: 1.5px;">Gebäudereinigung & Dienstleistungen</p>
              </div>
              <p style="font-size: 16px; line-height: 1.6; color: #334155;">Hallo <strong>${createdLetter.firstName || ''} ${createdLetter.lastName || 'Kunde'}</strong>,</p>
              <p style="font-size: 15px; line-height: 1.6; color: #334155;">Wir haben eine neue wichtige Mitteilung in Ihrem Kundenportal für Sie hinterlegt.</p>
              
              <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin: 25px 0;">
                <p style="margin: 0 0 10px 0; color: #64748b; font-size: 12px; font-weight: bold; text-transform: uppercase;">Inhalt der Mitteilung:</p>
                <p style="margin: 5px 0; font-size: 15px;"><strong>Betreff:</strong> ${createdLetter.subject || 'Kein Betreff'}</p>
                <p style="margin: 10px 0 0 0; font-size: 14px; line-height: 1.6; color: #475569; font-style: italic;">"${createdLetter.message}"</p>
              </div>

              <div style="text-align: center; margin: 30px 0;">
                <a href="${process.env.APP_URL || 'https://criattussolution.com'}/kundenbereich" style="background-color: #0077ff; color: #ffffff; padding: 12px 25px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Kundenportal öffnen</a>
              </div>
              
              <p style="font-size: 13px; color: #64748b; text-align: center;">Mit freundlichen Grüßen,<br>Ihr Criattus Solutions Team</p>
            </div>
          `);
        } catch (err) {
          console.error("Failed to send customer letter notification email to client:", err);
        }

        // Send copy notification to admin
        try {
          await sendEmail(adminEmail, `Portal-Nachricht gesendet an ${createdLetter.firstName || ''} ${createdLetter.lastName || 'Kunde'}`, `
            <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #e2e8f0; border-radius: 20px; background-color: #ffffff; color: #1e293b; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
              <div style="text-align: center; margin-bottom: 30px; border-bottom: 1px solid #f1f5f9; padding-bottom: 20px;">
                <h1 style="color: #0077ff; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">CRIATTUS SOLUTIONS</h1>
                <p style="color: #64748b; margin: 5px 0 0 0; font-size: 11px; text-transform: uppercase; font-weight: bold; letter-spacing: 1.5px;">Gebäudereinigung & Dienstleistungen</p>
              </div>
              <h2 style="font-size: 18px; color: #1e293b;">Kopie der gesendeten Mitteilung</h2>
              <p style="font-size: 14px; color: #475569;">Sie haben eine neue Nachricht für einen Kunden im Portal hinterlegt:</p>
              <ul style="font-size: 14px; color: #334155;">
                <li><strong>Empfänger:</strong> ${createdLetter.firstName || ''} ${createdLetter.lastName || ''} (${clientEmail})</li>
                <li><strong>Datum:</strong> ${createdLetter.date || ''}</li>
                <li><strong>Dokumentennummer:</strong> ${createdLetter.docNumber || ''}</li>
                <li><strong>Betreff:</strong> ${createdLetter.subject || ''}</li>
              </ul>
              <hr style="border: 0; border-top: 1px solid #f1f5f9; margin: 20px 0;" />
              <p style="font-size: 14px; font-weight: bold;">Inhalt der Nachricht:</p>
              <p style="font-size: 14px; white-space: pre-wrap; font-style: italic; color: #475569; background-color: #f8fafc; padding: 15px; border-radius: 8px;">"${createdLetter.message}"</p>
            </div>
          `);
        } catch (err) {
          console.error("Failed to send customer letter copy notification email to admin:", err);
        }
      }
    }
    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to create customer letter" });
  }
});

router.put("/admin/customer-letters/:id", async (req, res) => {
  try {
    const letterData = { ...req.body };
    delete letterData.id;
    await firestoreService.update("customer_letters", req.params.id, letterData);
    const updatedLetter = await firestoreService.getById("customer_letters", req.params.id);
    if (updatedLetter) {
      await syncDocumentToCustomerDocuments("customer_letters", updatedLetter);
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update customer letter" });
  }
});

router.delete("/admin/customer-letters/:id", async (req, res) => {
  try {
    await firestoreService.delete("customer_letters", req.params.id);
    await firestoreService.delete("customer_documents", `sync_customer_letters_${req.params.id}`);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete customer letter" });
  }
});

// Private Offers (Angebote Privat & BnB)
router.get("/private-offers", async (req, res) => {
  try {
    const offers = await firestoreService.getAll("private_offers");
    res.json(offers);
  } catch (error) {
    console.error("Error fetching private-offers:", error);
    res.status(500).json({ error: "Failed to fetch private offers" });
  }
});

router.get("/private-offers/:id", async (req, res) => {
  try {
    const offer = await firestoreService.getById("private_offers", req.params.id);
    if (!offer) {
      return res.status(404).json({ error: "Offer not found" });
    }
    res.json(offer);
  } catch (error) {
    console.error("Error fetching private-offer:", error);
    res.status(500).json({ error: "Failed to fetch private offer" });
  }
});

router.post("/private-offers", async (req, res) => {
  try {
    const data = req.body;
    const now = new Date().toISOString();
    const newOffer = {
      ...data,
      createdAt: data.createdAt || now,
      updatedAt: now
    };
    const id = await firestoreService.create("private_offers", newOffer);
    const createdOffer = await firestoreService.getById("private_offers", id);
    if (createdOffer) {
      await syncDocumentToCustomerDocuments("private_offers", createdOffer);
    }
    res.json({ success: true, id, ...newOffer });
  } catch (error) {
    console.error("Error creating private-offer:", error);
    res.status(500).json({ error: "Failed to create private offer" });
  }
});

router.patch("/private-offers/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const now = new Date().toISOString();
    
    const existing = await firestoreService.getById("private_offers", id);
    if (!existing) {
      return res.status(404).json({ error: "Offer not found" });
    }
    
    const updated = {
      ...updates,
      updatedAt: now
    };
    
    await firestoreService.update("private_offers", id, updated);
    const updatedOffer = await firestoreService.getById("private_offers", id);
    if (updatedOffer) {
      await syncDocumentToCustomerDocuments("private_offers", updatedOffer);
    }
    res.json({ success: true, id });
  } catch (error) {
    console.error("Error updating private-offer:", error);
    res.status(500).json({ error: "Failed to update private offer" });
  }
});

router.delete("/private-offers/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await firestoreService.delete("private_offers", id);
    await firestoreService.delete("customer_documents", `sync_private_offers_${id}`);
    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting private-offer:", error);
    res.status(500).json({ error: "Failed to delete private offer" });
  }
});

// Operational Management Routes
router.get("/admin/ops/buildings", async (req, res) => {
  try {
    const buildings = await firestoreService.getAll("ops_buildings", "name");
    res.json(buildings);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch buildings" });
  }
});

router.post("/admin/ops/buildings", async (req, res) => {
  try {
    const id = await firestoreService.create("ops_buildings", req.body);
    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to save building" });
  }
});

router.patch("/admin/ops/buildings/:id", async (req, res) => {
  try {
    await firestoreService.update("ops_buildings", req.params.id, req.body);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update building" });
  }
});

router.delete("/admin/ops/buildings/:id", async (req, res) => {
  try {
    await firestoreService.delete("ops_buildings", req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete building" });
  }
});

router.get("/admin/ops/inventory", async (req, res) => {
  try {
    const inventory = await firestoreService.getAll("ops_inventory", "name");
    res.json(inventory);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch inventory" });
  }
});

router.post("/admin/ops/inventory", async (req, res) => {
  try {
    const id = await firestoreService.create("ops_inventory", req.body);
    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to save inventory item" });
  }
});

router.patch("/admin/ops/inventory/:id", async (req, res) => {
  try {
    await firestoreService.update("ops_inventory", req.params.id, req.body);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update inventory item" });
  }
});

router.delete("/admin/ops/inventory/:id", async (req, res) => {
  try {
    await firestoreService.delete("ops_inventory", req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete inventory item" });
  }
});

router.get("/admin/ops/schedule", async (req, res) => {
  try {
    const schedules = await firestoreService.getAll("ops_schedules", "created_at");
    res.json(schedules[0] || { monday: [], tuesday: [], wednesday: [], thursday: [], friday: [] });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch schedule" });
  }
});

router.post("/admin/ops/schedule", async (req, res) => {
  try {
    // For simplicity, we just keep one schedule for now
    const existing = await firestoreService.getAll("ops_schedules");
    if (existing.length > 0) {
      await firestoreService.update("ops_schedules", existing[0].id, req.body);
      res.json({ success: true, id: existing[0].id });
    } else {
      const id = await firestoreService.create("ops_schedules", req.body);
      res.json({ success: true, id });
    }
  } catch (error) {
    res.status(500).json({ error: "Failed to save schedule" });
  }
});

router.get("/admin/ops/visits", async (req, res) => {
  try {
    const visits = await firestoreService.getAll("ops_visits", "date");
    res.json(visits);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch visits" });
  }
});

router.post("/admin/ops/visits", async (req, res) => {
  try {
    const id = await firestoreService.create("ops_visits", req.body);
    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to save visit" });
  }
});

router.patch("/admin/ops/visits/:id", async (req, res) => {
  try {
    await firestoreService.update("ops_visits", req.params.id, req.body);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update visit" });
  }
});

router.delete("/admin/ops/visits/:id", async (req, res) => {
  try {
    await firestoreService.delete("ops_visits", req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete visit" });
  }
});

// Admin Fiscal Records / Finanzamt / Elster
router.get("/admin/fiscal-records", async (req, res) => {
  try {
    const records = await firestoreService.getAll("fiscal_records", "date");
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch fiscal records" });
  }
});

router.post("/admin/fiscal-records/upload-pdf", upload.single("file"), async (req: any, res) => {
  const { file } = req;
  if (!file) {
    return res.status(400).json({ error: "No file uploaded" });
  }
  try {
    const url = await uploadToR2(file);
    res.json({
      success: true,
      pdfFileUrl: url,
      pdfFileName: file.originalname,
      pdfFileSize: file.size,
      pdfUploadedAt: new Date().toISOString()
    });
  } catch (error: any) {
    res.status(500).json({ error: "Failed to upload PDF", details: error.message });
  }
});

router.post("/admin/fiscal-records", async (req, res) => {
  try {
    const record = {
      ...req.body,
      updated_at: new Date().toISOString()
    };
    const id = await firestoreService.create("fiscal_records", record);
    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to create fiscal record" });
  }
});

router.put("/admin/fiscal-records/:id", async (req, res) => {
  try {
    const record = {
      ...req.body,
      updated_at: new Date().toISOString()
    };
    await firestoreService.update("fiscal_records", req.params.id, record);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update fiscal record" });
  }
});

router.delete("/admin/fiscal-records/:id", async (req, res) => {
  try {
    await firestoreService.delete("fiscal_records", req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete fiscal record" });
  }
});

// Admin Income Entries (Einnahmenkontrolle / Controle de Entradas)
router.get("/admin/income-entries", async (req, res) => {
  try {
    const entries = await firestoreService.getAll("income_entries", "date");
    res.json(entries);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch income entries" });
  }
});

router.post("/admin/income-entries", async (req, res) => {
  try {
    const entryData = {
      ...req.body,
      is_confirmed: req.body.is_confirmed ?? false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      history: [
        {
          timestamp: new Date().toISOString(),
          action: "create",
          details: `Entry created for ${req.body.client_name} - ${req.body.brutto}€`
        }
      ]
    };
    const id = await firestoreService.create("income_entries", entryData);
    
    // Also save in global alteration logs
    await firestoreService.create("income_alteration_logs", {
      entryId: id,
      action: "create",
      client_name: req.body.client_name,
      amount: req.body.brutto,
      date: req.body.date,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to create income entry" });
  }
});

router.put("/admin/income-entries/:id", async (req, res) => {
  try {
    const existing = await firestoreService.getById("income_entries", req.params.id);
    const existingHistory = (existing && (existing as any).history) || [];
    
    // Build change details
    const changes: string[] = [];
    Object.keys(req.body).forEach(key => {
      if (key !== "history" && key !== "updated_at" && key !== "created_at" && existing) {
        const oldVal = (existing as any)[key];
        const newVal = req.body[key];
        if (JSON.stringify(oldVal) !== JSON.stringify(newVal)) {
          changes.push(`${key}: ${oldVal} -> ${newVal}`);
        }
      }
    });

    const newHistoryEntry = {
      timestamp: new Date().toISOString(),
      action: "update",
      details: changes.length > 0 ? `Updated: ${changes.join(", ")}` : "No attributes changed"
    };

    const entryData = {
      ...req.body,
      updated_at: new Date().toISOString(),
      history: [...existingHistory, newHistoryEntry]
    };

    await firestoreService.update("income_entries", req.params.id, entryData);

    // Also save in global alteration logs
    await firestoreService.create("income_alteration_logs", {
      entryId: req.params.id,
      action: "update",
      client_name: req.body.client_name,
      amount: req.body.brutto,
      date: req.body.date,
      changes: changes.join("; "),
      timestamp: new Date().toISOString()
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update income entry" });
  }
});

router.delete("/admin/income-entries/:id", async (req, res) => {
  try {
    const existing = await firestoreService.getById("income_entries", req.params.id);
    const clientName = existing ? (existing as any).client_name : "Unknown";
    const amount = existing ? (existing as any).brutto : 0;

    await firestoreService.delete("income_entries", req.params.id);

    // Save deletion log
    await firestoreService.create("income_alteration_logs", {
      entryId: req.params.id,
      action: "delete",
      client_name: clientName,
      amount: amount,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete income entry" });
  }
});

// Admin Income Budgets (Monatliches Einnahmenbudget)
router.get("/admin/income-budgets", async (req, res) => {
  try {
    const budgets = await firestoreService.getAll("income_budgets", "year");
    res.json(budgets);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch income budgets" });
  }
});

router.post("/admin/income-budgets", async (req, res) => {
  try {
    const budgetData = {
      ...req.body,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const id = await firestoreService.create("income_budgets", budgetData);
    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to create income budget" });
  }
});

router.put("/admin/income-budgets/:id", async (req, res) => {
  try {
    const budgetData = {
      ...req.body,
      updated_at: new Date().toISOString()
    };
    await firestoreService.update("income_budgets", req.params.id, budgetData);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update income budget" });
  }
});

router.delete("/admin/income-budgets/:id", async (req, res) => {
  try {
    await firestoreService.delete("income_budgets", req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete income budget" });
  }
});

// Admin Global Alteration Logs
router.get("/admin/income-alteration-logs", async (req, res) => {
  try {
    const logs = await firestoreService.getAll("income_alteration_logs", "timestamp");
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch alteration logs" });
  }
});

// ==========================================
// Admin Family Budget (Orçamento Familiar) Endpoints
// ==========================================

// Family Entries (Entradas)
router.get("/admin/family-entries", async (req, res) => {
  try {
    const entries = await firestoreService.getAll("family_entries", "date");
    res.json(entries);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch family entries" });
  }
});

router.post("/admin/family-entries", async (req, res) => {
  try {
    const data = {
      ...req.body,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const id = await firestoreService.create("family_entries", data);

    // Save alter logs
    await firestoreService.create("family_alteration_logs", {
      entityType: "entry",
      entityId: id,
      action: "create",
      description: `Entrada criada: ${req.body.description || req.body.category} - ${req.body.brutto}€`,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to create family entry" });
  }
});

router.put("/admin/family-entries/:id", async (req, res) => {
  try {
    const data = {
      ...req.body,
      updated_at: new Date().toISOString()
    };
    await firestoreService.update("family_entries", req.params.id, data);

    // Save alter logs
    await firestoreService.create("family_alteration_logs", {
      entityType: "entry",
      entityId: req.params.id,
      action: "update",
      description: `Entrada atualizada: ${req.body.description || req.body.category} - ${req.body.brutto}€`,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update family entry" });
  }
});

router.delete("/admin/family-entries/:id", async (req, res) => {
  try {
    const existing = await firestoreService.getById("family_entries", req.params.id);
    const desc = existing ? ((existing as any).description || (existing as any).category) : "Desconhecido";
    const amount = existing ? (existing as any).brutto : 0;

    await firestoreService.delete("family_entries", req.params.id);

    // Save alter logs
    await firestoreService.create("family_alteration_logs", {
      entityType: "entry",
      entityId: req.params.id,
      action: "delete",
      description: `Entrada excluída: ${desc} - ${amount}€`,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete family entry" });
  }
});

// Family Expenses (Despesas)
router.get("/admin/family-expenses", async (req, res) => {
  try {
    const expenses = await firestoreService.getAll("family_expenses", "date");
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch family expenses" });
  }
});

router.post("/admin/family-expenses", async (req, res) => {
  try {
    const data = {
      ...req.body,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const id = await firestoreService.create("family_expenses", data);

    // Save alter logs
    await firestoreService.create("family_alteration_logs", {
      entityType: "expense",
      entityId: id,
      action: "create",
      description: `Despesa criada (${req.body.expense_type === "fixed" ? "Fixa" : "Variável"}): ${req.body.description || req.body.category} - ${req.body.amount}€`,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to create family expense" });
  }
});

router.put("/admin/family-expenses/:id", async (req, res) => {
  try {
    const data = {
      ...req.body,
      updated_at: new Date().toISOString()
    };
    await firestoreService.update("family_expenses", req.params.id, data);

    // Save alter logs
    await firestoreService.create("family_alteration_logs", {
      entityType: "expense",
      entityId: req.params.id,
      action: "update",
      description: `Despesa atualizada: ${req.body.description || req.body.category} - ${req.body.amount}€`,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update family expense" });
  }
});

router.delete("/admin/family-expenses/:id", async (req, res) => {
  try {
    const existing = await firestoreService.getById("family_expenses", req.params.id);
    const desc = existing ? ((existing as any).description || (existing as any).category) : "Desconhecido";
    const amount = existing ? (existing as any).amount : 0;

    await firestoreService.delete("family_expenses", req.params.id);

    // Save alter logs
    await firestoreService.create("family_alteration_logs", {
      entityType: "expense",
      entityId: req.params.id,
      action: "delete",
      description: `Despesa excluída: ${desc} - ${amount}€`,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete family expense" });
  }
});

// Family Benefits (Benefícios)
router.get("/admin/family-benefits", async (req, res) => {
  try {
    const benefits = await firestoreService.getAll("family_benefits", "name");
    res.json(benefits);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch family benefits" });
  }
});

router.post("/admin/family-benefits", async (req, res) => {
  try {
    const data = {
      ...req.body,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const id = await firestoreService.create("family_benefits", data);

    // Save alter logs
    await firestoreService.create("family_alteration_logs", {
      entityType: "benefit",
      entityId: id,
      action: "create",
      description: `Benefício registrado: ${req.body.name} - ${req.body.expected_amount}€`,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to create family benefit" });
  }
});

router.put("/admin/family-benefits/:id", async (req, res) => {
  try {
    const data = {
      ...req.body,
      updated_at: new Date().toISOString()
    };
    await firestoreService.update("family_benefits", req.params.id, data);

    // Save alter logs
    await firestoreService.create("family_alteration_logs", {
      entityType: "benefit",
      entityId: req.params.id,
      action: "update",
      description: `Benefício atualizado: ${req.body.name} - ${req.body.expected_amount}€`,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update family benefit" });
  }
});

// Family Plannings (Planejamento)
router.get("/admin/family-plannings", async (req, res) => {
  try {
    const plannings = await firestoreService.getAll("family_plannings", "year");
    res.json(plannings);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch family plannings" });
  }
});

router.post("/admin/family-plannings", async (req, res) => {
  try {
    const data = {
      ...req.body,
      is_closed: req.body.is_closed ?? false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const id = await firestoreService.create("family_plannings", data);

    // Save alter logs
    await firestoreService.create("family_alteration_logs", {
      entityType: "planning",
      entityId: id,
      action: "create",
      description: `Planejamento mensal criado para ${req.body.month}/${req.body.year}`,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to create family planning" });
  }
});

router.put("/admin/family-plannings/:id", async (req, res) => {
  try {
    const data = {
      ...req.body,
      updated_at: new Date().toISOString()
    };
    await firestoreService.update("family_plannings", req.params.id, data);

    // Save alter logs
    const actionDesc = req.body.is_closed ? "fechado" : "reaberto / atualizado";
    await firestoreService.create("family_alteration_logs", {
      entityType: "planning",
      entityId: req.params.id,
      action: "update",
      description: `Planejamento mensal ${actionDesc} para ${req.body.month}/${req.body.year}`,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update family planning" });
  }
});

router.delete("/admin/family-plannings/:id", async (req, res) => {
  try {
    const existing = await firestoreService.getById("family_plannings", req.params.id);
    const month = existing ? (existing as any).month : "";
    const year = existing ? (existing as any).year : "";

    await firestoreService.delete("family_plannings", req.params.id);

    // Save alter logs
    await firestoreService.create("family_alteration_logs", {
      entityType: "planning",
      entityId: req.params.id,
      action: "delete",
      description: `Planejamento mensal excluído para ${month}/${year}`,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete family planning" });
  }
});

// Family Goals (Metas Financeiras)
router.get("/admin/family-goals", async (req, res) => {
  try {
    const goals = await firestoreService.getAll("family_goals", "name");
    res.json(goals);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch family goals" });
  }
});

router.post("/admin/family-goals", async (req, res) => {
  try {
    const data = {
      ...req.body,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const id = await firestoreService.create("family_goals", data);

    // Save alter logs
    await firestoreService.create("family_alteration_logs", {
      entityType: "goal",
      entityId: id,
      action: "create",
      description: `Meta criada: ${req.body.name} - Alvo: ${req.body.target_amount}€`,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to create family goal" });
  }
});

router.put("/admin/family-goals/:id", async (req, res) => {
  try {
    const data = {
      ...req.body,
      updated_at: new Date().toISOString()
    };
    await firestoreService.update("family_goals", req.params.id, data);

    // Save alter logs
    await firestoreService.create("family_alteration_logs", {
      entityType: "goal",
      entityId: req.params.id,
      action: "update",
      description: `Meta atualizada: ${req.body.name} - Guardado: ${req.body.saved_amount}€ / Alvo: ${req.body.target_amount}€`,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update family goal" });
  }
});

router.delete("/admin/family-goals/:id", async (req, res) => {
  try {
    const existing = await firestoreService.getById("family_goals", req.params.id);
    const name = existing ? (existing as any).name : "Desconhecido";

    await firestoreService.delete("family_goals", req.params.id);

    // Save alter logs
    await firestoreService.create("family_alteration_logs", {
      entityType: "goal",
      entityId: req.params.id,
      action: "delete",
      description: `Meta excluída: ${name}`,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete family goal" });
  }
});

// Family Alteration Logs
router.get("/admin/family-alteration-logs", async (req, res) => {
  try {
    const logs = await firestoreService.getAll("family_alteration_logs", "timestamp");
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch family alteration logs" });
  }
});

// Family Benefits delete
router.delete("/admin/family-benefits/:id", async (req, res) => {
  try {
    const existing = await firestoreService.getById("family_benefits", req.params.id);
    const name = existing ? (existing as any).name : "Desconhecido";
    const amount = existing ? (existing as any).expected_amount : 0;

    await firestoreService.delete("family_benefits", req.params.id);

    // Save alter logs
    await firestoreService.create("family_alteration_logs", {
      entityType: "benefit",
      entityId: req.params.id,
      action: "delete",
      description: `Benefício excluído: ${name} - ${amount}€`,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete family benefit" });
  }
});

// Family Expense Templates (Modelos de Despesa)
router.get("/admin/family-expense-templates", async (req, res) => {
  try {
    const templates = await firestoreService.getAll("family_expense_templates", "name");
    res.json(templates);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch family expense templates" });
  }
});

router.post("/admin/family-expense-templates", async (req, res) => {
  try {
    const data = {
      ...req.body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const id = await firestoreService.create("family_expense_templates", data);
    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to create family expense template" });
  }
});

router.put("/admin/family-expense-templates/:id", async (req, res) => {
  try {
    const data = {
      ...req.body,
      updatedAt: new Date().toISOString()
    };
    await firestoreService.update("family_expense_templates", req.params.id, data);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update family expense template" });
  }
});

router.delete("/admin/family-expense-templates/:id", async (req, res) => {
  try {
    await firestoreService.delete("family_expense_templates", req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete family expense template" });
  }
});

// Family Loans (Empréstimos)
router.get("/admin/family-loans", async (req, res) => {
  try {
    const loans = await firestoreService.getAll("family_loans", "description");
    res.json(loans);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch family loans" });
  }
});

router.post("/admin/family-loans", async (req, res) => {
  try {
    const data = {
      ...req.body,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const id = await firestoreService.create("family_loans", data);

    // Save alter logs
    await firestoreService.create("family_alteration_logs", {
      entityType: "loan",
      entityId: id,
      action: "create",
      description: `Empréstimo criado: ${req.body.description} - Total: ${req.body.total_amount}€, Parc: ${req.body.paid_installments}/${req.body.total_installments}`,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to create family loan" });
  }
});

router.put("/admin/family-loans/:id", async (req, res) => {
  try {
    const data = {
      ...req.body,
      updated_at: new Date().toISOString()
    };
    await firestoreService.update("family_loans", req.params.id, data);

    // Save alter logs
    await firestoreService.create("family_alteration_logs", {
      entityType: "loan",
      entityId: req.params.id,
      action: "update",
      description: `Empréstimo atualizado: ${req.body.description} - Total: ${req.body.total_amount}€`,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update family loan" });
  }
});

router.delete("/admin/family-loans/:id", async (req, res) => {
  try {
    const existing = await firestoreService.getById("family_loans", req.params.id);
    const desc = existing ? (existing as any).description : "Desconhecido";

    await firestoreService.delete("family_loans", req.params.id);

    // Save alter logs
    await firestoreService.create("family_alteration_logs", {
      entityType: "loan",
      entityId: req.params.id,
      action: "delete",
      description: `Empréstimo excluído: ${desc}`,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete family loan" });
  }
});

// Family Reserve Plans (Modelos de Reservas / Planejamentos)
router.get("/admin/family-reserve-plans", async (req, res) => {
  try {
    const plans = await firestoreService.getAll("family_reserve_plans", "name");
    res.json(plans);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch family reserve plans" });
  }
});

router.post("/admin/family-reserve-plans", async (req, res) => {
  try {
    const data = {
      ...req.body,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    const id = await firestoreService.create("family_reserve_plans", data);

    // Save alter logs
    await firestoreService.create("family_alteration_logs", {
      entityType: "reserve-plan",
      entityId: id,
      action: "create",
      description: `Reserva criada: ${req.body.name} - Meta: ${req.body.target_amount}€, Saldo: ${req.body.current_saved}€`,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to create family reserve plan" });
  }
});

router.put("/admin/family-reserve-plans/:id", async (req, res) => {
  try {
    const data = {
      ...req.body,
      updated_at: new Date().toISOString()
    };
    await firestoreService.update("family_reserve_plans", req.params.id, data);

    // Save alter logs
    await firestoreService.create("family_alteration_logs", {
      entityType: "reserve-plan",
      entityId: req.params.id,
      action: "update",
      description: `Reserva atualizada: ${req.body.name} - Meta: ${req.body.target_amount}€, Saldo: ${req.body.current_saved}€`,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update family reserve plan" });
  }
});

router.delete("/admin/family-reserve-plans/:id", async (req, res) => {
  try {
    const existing = await firestoreService.getById("family_reserve_plans", req.params.id);
    const name = existing ? (existing as any).name : "Desconhecido";

    await firestoreService.delete("family_reserve_plans", req.params.id);

    // Save alter logs
    await firestoreService.create("family_alteration_logs", {
      entityType: "reserve-plan",
      entityId: req.params.id,
      action: "delete",
      description: `Reserva excluída: ${name}`,
      timestamp: new Date().toISOString()
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete family reserve plan" });
  }
});

// --- Worked Hours / Geleistete Stunden endpoints ---

router.get("/admin/worked-hours", async (req, res) => {
  try {
    const records = await firestoreService.getAll("worked_hours");
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch worked hours" });
  }
});

router.post("/admin/worked-hours", async (req, res) => {
  try {
    const data = {
      ...req.body,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const id = await firestoreService.create("worked_hours", data);
    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to create worked hour record" });
  }
});

router.put("/admin/worked-hours/:id", async (req, res) => {
  try {
    const data = {
      ...req.body,
      updatedAt: new Date().toISOString()
    };
    await firestoreService.update("worked_hours", req.params.id, data);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update worked hour record" });
  }
});

router.delete("/admin/worked-hours/:id", async (req, res) => {
  try {
    await firestoreService.delete("worked_hours", req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete worked hour record" });
  }
});

router.post("/admin/worked-hours/upload-multiple", upload.array("photos", 10), async (req: any, res) => {
  try {
    const files = req.files as any[];
    if (!files || files.length === 0) {
      return res.json({ urls: [] });
    }
    const urls = [];
    for (const file of files) {
      const url = await uploadToR2(file);
      urls.push(url);
    }
    res.json({ urls });
  } catch (error) {
    console.error("Photos upload failed:", error);
    res.status(500).json({ error: "Upload failed" });
  }
});

// Client view for worked hours
router.get("/client/worked-hours/:clientId", async (req, res) => {
  try {
    const { clientId } = req.params;
    const recordsStr = await firestoreService.query("worked_hours", "clientId", "==", clientId.toString());
    let recordsNum: any[] = [];
    const numId = Number(clientId);
    if (!isNaN(numId)) {
      recordsNum = await firestoreService.query("worked_hours", "clientId", "==", numId);
    }
    const combined = [...recordsStr];
    recordsNum.forEach(r => {
      if (!combined.some(c => c.id === r.id)) {
        combined.push(r);
      }
    });
    res.json(combined);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch worked hours for client" });
  }
});

// --- Monthly Hour Reports endpoints ---

router.get("/admin/monthly-hours-reports", async (req, res) => {
  try {
    const reports = await firestoreService.getAll("monthly_hour_reports");
    res.json(reports);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch monthly hour reports" });
  }
});

router.post("/admin/monthly-hours-reports", async (req, res) => {
  try {
    const data = {
      ...req.body,
      createdAt: new Date().toISOString()
    };
    const id = await firestoreService.create("monthly_hour_reports", data);
    const createdReport = await firestoreService.getById("monthly_hour_reports", id);
    if (createdReport) {
      await syncDocumentToCustomerDocuments("monthly_hour_reports", createdReport);
    }
    res.json({ success: true, id });
  } catch (error) {
    res.status(500).json({ error: "Failed to create monthly hour report" });
  }
});

router.put("/admin/monthly-hours-reports/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await firestoreService.update("monthly_hour_reports", id, req.body);
    const updatedReport = await firestoreService.getById("monthly_hour_reports", id);
    if (updatedReport) {
      await syncDocumentToCustomerDocuments("monthly_hour_reports", updatedReport);
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to update monthly hour report" });
  }
});

router.delete("/admin/monthly-hours-reports/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await firestoreService.delete("monthly_hour_reports", id);
    await firestoreService.delete("customer_documents", `sync_monthly_hour_reports_${id}`);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete monthly hour report" });
  }
});

router.post("/admin/monthly-hours-reports/:id/pdf", upload.single("file"), async (req: any, res) => {
  const { id } = req.params;
  const file = req.file;
  if (!file) {
    return res.status(400).json({ error: "No file provided" });
  }
  try {
    const url = await uploadToR2(file);
    await firestoreService.update("monthly_hour_reports", id, { reportPdfUrl: url });
    const updatedReport = await firestoreService.getById("monthly_hour_reports", id);
    if (updatedReport) {
      await syncDocumentToCustomerDocuments("monthly_hour_reports", updatedReport);
    }
    res.json({ success: true, reportPdfUrl: url });
  } catch (error) {
    res.status(500).json({ error: "Failed to upload report PDF" });
  }
});

// Enviar por email / Portal de horas
router.post("/admin/monthly-hours-reports/:id/send", async (req, res) => {
  const { id } = req.params;
  try {
    const report = await firestoreService.getById("monthly_hour_reports", id) as any;
    if (!report) {
      return res.status(404).json({ error: "Report not found" });
    }
    const client = await clientsService.getById(report.clientId);
    if (!client) {
      return res.status(404).json({ error: "Client not found" });
    }

    // Mark as sent in DB
    await firestoreService.update("monthly_hour_reports", id, { sentToClient: true });

    // Send email notification
    try {
      const monthGerman = {
        "01": "Januar", "02": "Februar", "03": "März", "04": "April",
        "05": "Mai", "06": "Juni", "07": "Juli", "08": "August",
        "09": "September", "10": "Oktober", "11": "November", "12": "Dezember"
      }[report.month] || report.month;

      const subject = `Stundenbericht für ${monthGerman} ${report.year} - Criattus Solutions`;
      const appUrl = process.env.APP_URL || "https://criattussolution.com";
      
      const content = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
          <h2 style="color: #0077ff; text-align: center;">CRIATTUS SOLUTIONS</h2>
          <p>Hallo <strong>${client.name}</strong>,</p>
          <p>Ihr Stundenabrechnungsbericht für den Monat <strong>${monthGerman} ${report.year}</strong> wurde erstellt und für Sie im Portal freigegeben.</p>
          
          <div style="background-color: #f8fafc; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 5px 0;"><strong>Monat:</strong> ${monthGerman} ${report.year}</p>
            <p style="margin: 5px 0;"><strong>Geleistete Gesamtstunden:</strong> ${report.totalHours} Std.</p>
            <p style="margin: 5px 0;"><strong>Netto-Betrag:</strong> ${Number(report.totalNet || 0).toFixed(2)} €</p>
            <p style="margin: 5px 0;"><strong>Brutto-Betrag:</strong> ${Number(report.totalGross || 0).toFixed(2)} € (inkl. 19% MwSt.)</p>
            <p style="margin: 5px 0;"><strong>Status:</strong> ${report.paymentStatus || 'Aberto'}</p>
          </div>

          <p style="text-align: center; margin: 30px 0;">
            <a href="${appUrl}/kundenbereich" style="background-color: #0077ff; color: #ffffff; padding: 12px 25px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Kundenbereich öffnen</a>
          </p>

          ${report.reportPdfUrl ? `<p>Sie können das PDF-Dokument auch direkt herunterladen: <a href="${report.reportPdfUrl}">Bericht PDF herunterladen</a></p>` : ''}

          <p>Mit freundlichen Grüßen,</p>
          <p><strong>Criattus Solutions</strong></p>
        </div>
      `;

      await sendEmail(client.email, subject, content, process.env.RESEND_TO || "kontaktcleaner@criattussolution.com");
    } catch (emailErr) {
      console.error("Failed to send monthly report notification email:", emailErr);
    }

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Failed to send report" });
  }
});

// Client view for reports
router.get("/client/monthly-hours-reports/:clientId", async (req, res) => {
  try {
    const { clientId } = req.params;
    const reportsStr = await firestoreService.query("monthly_hour_reports", "clientId", "==", clientId.toString());
    let reportsNum: any[] = [];
    const numId = Number(clientId);
    if (!isNaN(numId)) {
      reportsNum = await firestoreService.query("monthly_hour_reports", "clientId", "==", numId);
    }
    const combined = [...reportsStr];
    reportsNum.forEach(r => {
      if (!combined.some(c => c.id === r.id)) {
        combined.push(r);
      }
    });
    res.json(combined);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch monthly hour reports for client" });
  }
});

// Helper functions for customer appointments
function parseTimeToMinutes(timeStr: string): number {
  const [h, m] = timeStr.split(":").map(Number);
  return h * 60 + m;
}

function formatMinutesToTime(mins: number): string {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

async function checkAppointmentConflict(
  id: string | null,
  date: string,
  startTime: string,
  durationHours: number,
  serviceType: string
): Promise<{ valid: boolean; reason?: string }> {
  const startMins = parseTimeToMinutes(startTime);
  const durationMins = Math.ceil(durationHours * 60);
  const endMins = startMins + durationMins;

  // 1. Check weekday/weekend hours
  const [year, month, day] = date.split("-").map(Number);
  const dateObj = new Date(year, month - 1, day);
  const dayOfWeek = dateObj.getDay(); // 0 = Sunday, 6 = Saturday
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

  let startLimit = 360; // 06:00
  let endLimit = 1080;  // 18:00

  if (isWeekend) {
    if (serviceType !== "Airbnb-Reinigung") {
      return { 
        valid: false, 
        reason: "Am Wochenende sind Termine nur für Airbnb-Reinigungen verfügbar." 
      };
    }
    startLimit = 540; // 09:00
    endLimit = 960;   // 16:00
  }

  if (startMins < startLimit || endMins > endLimit) {
    const startStr = formatMinutesToTime(startLimit);
    const endStr = formatMinutesToTime(endLimit);
    return { 
      valid: false, 
      reason: `Termine für diesen Tag sind nur zwischen ${startStr} und ${endStr} Uhr möglich.` 
    };
  }

  // 2. Check conflicts with existing appointments
  const allApps = await firestoreService.getAll("customer_appointments");
  const overlappingApps = allApps.filter((app: any) => {
    // Skip if it is the current appointment being edited
    if (id && app.id === id) return false;

    // Check same date
    if (app.date !== date) return false;

    // Only Angefragt or Bestätigt status blocks
    if (app.status !== "Angefragt" && app.status !== "Bestätigt") return false;

    const appStart = parseTimeToMinutes(app.startTime);
    const appEnd = app.endTime ? parseTimeToMinutes(app.endTime) : (appStart + Math.ceil((app.durationHours || 3) * 60));

    // Overlap condition: start of one is before end of another AND end of one is after start of another
    return startMins < appEnd && endMins > appStart;
  });

  if (overlappingApps.length > 0) {
    return { 
      valid: false, 
      reason: "Dieser Zeitraum überschneidet sich mit einem bereits gebuchten oder angefragten Termin." 
    };
  }

  return { valid: true };
}

// REST endpoints for customer appointments
router.get("/customer-appointments/availability", async (req, res) => {
  try {
    const { date, serviceType, durationHours } = req.query;
    if (!date || !serviceType) {
      return res.status(400).json({ error: "Missing date or serviceType parameters" });
    }

    const durHours = Number(durationHours || 3);

    const [year, month, day] = date.toString().split("-").map(Number);
    const dateObj = new Date(year, month - 1, day);
    const dayOfWeek = dateObj.getDay(); // 0 = Sunday, 6 = Saturday
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    let isAllowed = true;
    let startLimit = 360; // 06:00
    let endLimit = 1080;  // 18:00

    if (isWeekend) {
      if (serviceType !== "Airbnb-Reinigung") {
        isAllowed = false;
      } else {
        startLimit = 540; // 09:00
        endLimit = 960;   // 16:00
      }
    }

    if (!isAllowed) {
      return res.json({ allowed: false, reason: "Am Wochenende sind Termine nur für Airbnb-Reinigungen verfügbar.", slots: [] });
    }

    // Query database for all appointments on this date
    const allApps = await firestoreService.getAll("customer_appointments");
    const relevantApps = allApps.filter((app: any) => 
      app.date === date.toString() && 
      (app.status === "Angefragt" || app.status === "Bestätigt")
    );

    const availableSlots: string[] = [];
    const durationMinutes = Math.ceil(durHours * 60);

    for (let mins = startLimit; mins <= endLimit - durationMinutes; mins += 30) {
      const slotStart = mins;
      const slotEnd = mins + durationMinutes;
      
      let hasOverlap = false;
      for (const app of relevantApps) {
        const appStart = parseTimeToMinutes(app.startTime);
        const appEnd = app.endTime ? parseTimeToMinutes(app.endTime) : (appStart + Math.ceil((app.durationHours || 3) * 60));
        
        if (slotStart < appEnd && slotEnd > appStart) {
          hasOverlap = true;
          break;
        }
      }
      
      if (!hasOverlap) {
        availableSlots.push(formatMinutesToTime(slotStart));
      }
    }

    res.json({
      allowed: true,
      slots: availableSlots
    });
  } catch (error) {
    console.error("Error calculating availability:", error);
    res.status(500).json({ error: "Failed to calculate availability" });
  }
});

router.get("/customer-appointments", async (req, res) => {
  try {
    const { clientId } = req.query;
    let appointments = await firestoreService.getAll("customer_appointments");
    if (clientId) {
      appointments = appointments.filter((app: any) => app.customerId?.toString() === clientId.toString());
    }
    // Sort descending by date, then startTime
    appointments.sort((a: any, b: any) => {
      const dateCompare = (b.date || "").localeCompare(a.date || "");
      if (dateCompare !== 0) return dateCompare;
      return (b.startTime || "").localeCompare(a.startTime || "");
    });
    res.json(appointments);
  } catch (error) {
    console.error("Error fetching customer appointments:", error);
    res.status(500).json({ error: "Failed to fetch appointments" });
  }
});

router.post("/customer-appointments", async (req, res) => {
  try {
    const data = req.body;
    const { customerId, customerName, customerEmail, serviceType, objectAddress, date, startTime, durationHours, durationInWords, notes, source, status } = data;
    
    if (!customerId || !date || !startTime || !serviceType) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const durHours = Number(durationHours || 3);
    
    // Check conflicts and working hours
    const validation = await checkAppointmentConflict(null, date, startTime, durHours, serviceType);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.reason });
    }

    const startMins = parseTimeToMinutes(startTime);
    const durationMins = Math.ceil(durHours * 60);
    const endMins = startMins + durationMins;
    const endTime = formatMinutesToTime(endMins);

    const newApp = {
      customerId: customerId.toString(),
      customerName: customerName || "",
      customerEmail: customerEmail || "",
      serviceType,
      objectAddress: objectAddress || "",
      date,
      startTime,
      endTime,
      durationHours: durHours,
      durationInWords: durationInWords || "",
      status: status || "Angefragt",
      notes: notes || "",
      createdBy: data.createdBy || customerId.toString(),
      source: source || "kundenbereich"
    };

    const docId = await firestoreService.create("customer_appointments", newApp);

    // Send email notification to client
    try {
      let emailToSend = customerEmail;
      let nameToSend = customerName;
      
      if (!emailToSend && customerId) {
        const client = await clientsService.getById(customerId);
        if (client) {
          emailToSend = client.email;
          nameToSend = client.name;
        }
      }
      
      if (emailToSend) {
        const settings = (await settingsService.getAll() || {}) as any;
        const companyName = settings.company_name || "Criattus Solutions Cleaner";
        const companyAddress = settings.company_address || "Schellingstr. 12, 07548 Gera";
        const companyPhone = settings.company_phone || "";
        const companyEmail = settings.company_email || "kontaktcleaner@criattussolution.com";
        const appUrl = process.env.APP_URL || "https://criattussolution.com";

        await sendEmail(
          emailToSend,
          `Terminbestätigung / Neuer Termin eingetragen – ${companyName}`,
          `
          <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #e2e8f0; border-radius: 20px; background-color: #ffffff; color: #1e293b; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
            <div style="text-align: center; margin-bottom: 30px; border-bottom: 1px solid #f1f5f9; padding-bottom: 20px;">
              <h1 style="color: #0077ff; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">${companyName.toUpperCase()}</h1>
              <p style="color: #64748b; margin: 5px 0 0 0; font-size: 11px; text-transform: uppercase; font-weight: bold; letter-spacing: 1.5px;">Gebäudereinigung & Dienstleistungen</p>
            </div>
            
            <p style="font-size: 16px; line-height: 1.6; color: #334155;">Hallo <strong>${nameToSend || 'Kunde'}</strong>,</p>
            
            <p style="font-size: 15px; line-height: 1.6; color: #334155;">Wir freuen uns, Ihnen mitteilen zu können, dass Ihr neuer Termin erfolgreich eingetragen wurde.</p>
            
            <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin: 25px 0;">
             <table style="width: 100%; border-collapse: collapse;">
               <tr>
                 <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
                   <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Dienstleistung</div>
                   <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">${serviceType}</div>
                 </td>
               </tr>
               <tr>
                 <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
                   <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Datum</div>
                   <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">${new Date(date).toLocaleDateString('de-DE', { weekday: 'long', year: 'numeric', month: '2-digit', day: '2-digit' })}</div>
                 </td>
               </tr>
               <tr>
                 <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
                   <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Uhrzeit</div>
                   <div style="font-size: 14px; font-weight: bold; color: #0077ff; word-break: break-word;">${startTime} Uhr</div>
                 </td>
               </tr>
               <tr>
                 <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
                   <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Dauer</div>
                   <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">⏱️ ${durHours} Std. ${durationInWords ? `(${durationInWords})` : ''}</div>
                 </td>
               </tr>
               <tr>
                 <td style="padding: 8px 0; ${notes ? 'border-bottom: 1px solid #f1f5f9;' : ''}">
                   <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Adresse</div>
                   <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">📍 ${objectAddress || 'Keine Adresse angegeben'}</div>
                 </td>
               </tr>
               ${notes ? `
               <tr>
                 <td style="padding: 8px 0;">
                   <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Notizen</div>
                   <div style="font-size: 14px; font-style: italic; color: #475569; word-break: break-word;">"${notes}"</div>
                 </td>
               </tr>` : ''}
             </table>
            </div>
            
            <div style="text-align: center; margin: 35px 0;">
              <a href="${appUrl}/kundenbereich" style="background-color: #0077ff; color: #ffffff; padding: 15px 30px; text-decoration: none; border-radius: 12px; font-weight: bold; font-size: 15px; display: inline-block; box-shadow: 0 4px 12px rgba(0, 119, 255, 0.25);" target="_blank">Kundenbereich öffnen</a>
            </div>
            
            <p style="font-size: 14px; line-height: 1.6; color: #334155; text-align: center;">
              Sie können Ihre Termine jederzeit online in Ihrem persönlichen <a href="${appUrl}/kundenbereich" style="color: #0077ff; font-weight: bold; text-decoration: none;">Kundenbereich</a> einsehen und verwalten.
            </p>
            
            <div style="margin-top: 30px; border-top: 1px solid #f1f5f9; padding-top: 20px; text-align: center;">
              <p style="margin: 0; font-size: 13px; color: #64748b;">Mit freundlichen Grüßen,</p>
              <p style="margin: 5px 0 0 0; font-size: 14px; font-weight: bold; color: #1e293b;">Ihr ${companyName} Team</p>
              <p style="margin: 5px 0 0 0; font-size: 11px; color: #64748b;">${companyAddress} ${companyPhone ? `| Tel: ${companyPhone}` : ''}</p>
            </div>
          </div>
          `,
          companyEmail
        );
      }
    } catch (err) {
      console.error("Failed to send customer appointment creation email notification:", err);
    }

    res.status(201).json({ id: docId, ...newApp });
  } catch (error) {
    console.error("Error creating customer appointment:", error);
    res.status(500).json({ error: "Failed to create appointment" });
  }
});

async function sendCustomerAppointmentCancellationEmail(app: any, reason: "deleted" | "cancelled_status") {
  const adminEmail = "admincleaner@criattussolution.com";
  const formattedDate = app.date ? app.date.split("-").reverse().join("/") : "-";
  const timeInfo = `${app.startTime || ""}${app.endTime ? ` - ${app.endTime}` : ""}`;
  
  const statusLabel = reason === "deleted" ? "Gelöscht" : (app.status || "Storniert");
  const titleText = reason === "deleted" ? "GELÖSCHTER TERMIN" : "STORNIERTER TERMIN";
  
  // 1. Admin cancellation email
  const adminSubject = `❌ Termin ${statusLabel}: ${app.customerName || "Kunde"} am ${formattedDate}`;
  const adminHtml = `
    <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #ef4444; border-radius: 20px; background-color: #ffffff; color: #1e293b; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
      <div style="text-align: center; margin-bottom: 25px; border-bottom: 1px solid #f1f5f9; padding-bottom: 15px;">
        <h1 style="color: #ef4444; margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">CRIATTUS SOLUTIONS</h1>
        <p style="color: #64748b; margin: 5px 0 0 0; font-size: 11px; text-transform: uppercase; font-weight: bold; letter-spacing: 1.5px;">${titleText}</p>
      </div>
      
      <div style="background-color: #fef2f2; border: 1px solid #fee2e2; border-radius: 12px; padding: 15px 20px; margin-bottom: 20px; text-align: center;">
        <span style="font-size: 14px; font-weight: bold; color: #b91c1c; text-transform: uppercase; letter-spacing: 0.5px;">
          Termin wurde ${reason === "deleted" ? "vollständig gelöscht" : `auf '${app.status || "Storniert"}' gesetzt`}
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
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Datum</div>
              <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">${formattedDate}</div>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Uhrzeit</div>
              <div style="font-size: 14px; font-weight: bold; color: #ef4444; word-break: break-word;">${timeInfo} Uhr</div>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Adresse</div>
              <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">📍 ${app.objectAddress || "Keine"}</div>
            </td>
          </tr>
          <tr>
            <td style="padding: 8px 0; ${app.notes ? 'border-bottom: 1px solid #f1f5f9;' : ''}">
              <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">E-Mail</div>
              <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-all;">${app.customerEmail || "-"}</div>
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
    </div>
  `;
  
  await sendEmail(adminEmail, adminSubject, adminHtml);
  
  // 2. Client cancellation email
  if (app.customerEmail) {
    const clientSubject = `❌ Absage: Ihr Reinigungstermin am ${formattedDate} – Criattus Solutions`;
    const clientHtml = `
      <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #ef4444; border-radius: 20px; background-color: #ffffff; color: #1e293b; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
        <div style="text-align: center; margin-bottom: 25px; border-bottom: 1px solid #f1f5f9; padding-bottom: 15px;">
          <h1 style="color: #0284c7; margin: 0; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">CRIATTUS SOLUTIONS</h1>
          <p style="color: #64748b; margin: 5px 0 0 0; font-size: 11px; text-transform: uppercase; font-weight: bold; letter-spacing: 1.5px;">Gebäudereinigung & Dienstleistungen</p>
        </div>
        
        <p style="font-size: 16px; line-height: 1.6; color: #334155;">Sehr geehrte/r Frau/Herr <strong>${app.customerName || "Kunde"}</strong>,</p>
        <p style="font-size: 15px; line-height: 1.6; color: #334155;">
          wir bedauern Ihnen mitteilen zu müssen, dass Ihr geplanter Reinigungstermin am <strong>${formattedDate}</strong> storniert/abgesagt wurde.
        </p>
        
        <div style="background-color: #fef2f2; border: 1px solid #fee2e2; border-radius: 12px; padding: 20px; margin: 25px 0;">
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #fee2e2;">
                <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Dienstleistung</div>
                <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">${app.serviceType || "-"}</div>
              </td>
            </tr>
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #fee2e2;">
                <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Datum</div>
                <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">${formattedDate}</div>
              </td>
            </tr>
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #fee2e2;">
                <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Uhrzeit</div>
                <div style="font-size: 14px; font-weight: bold; color: #ef4444; word-break: break-word;">${timeInfo} Uhr</div>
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
          Sollten Sie Fragen haben oder einen neuen Termin vereinbaren möchten, können Sie uns jederzeit kontaktieren oder ein neues Zeitfenster über Ihr Kundenportal anfragen.
        </p>
        
        <div style="margin-top: 30px; border-top: 1px solid #f1f5f9; padding-top: 20px; text-align: center;">
          <p style="margin: 0; font-size: 13px; color: #64748b;">Mit freundlichen Grüßen,</p>
          <p style="margin: 5px 0 0 0; font-size: 14px; font-weight: bold; color: #1e293b;">Ihr Criattus Solutions Team</p>
        </div>
      </div>
    `;
    await sendEmail(app.customerEmail, clientSubject, clientHtml);
  }
}

router.patch("/customer-appointments/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const existingApp = await firestoreService.getById("customer_appointments", id);
    if (!existingApp) {
      return res.status(404).json({ error: "Appointment not found" });
    }

    const checkDate = updates.date || existingApp.date;
    const checkStartTime = updates.startTime || existingApp.startTime;
    const checkDuration = Number(updates.durationHours !== undefined ? updates.durationHours : existingApp.durationHours);
    const checkServiceType = updates.serviceType || existingApp.serviceType;

    // Only validate conflict if relevant fields (date, startTime, duration, serviceType) or active status states are updated
    if (
      updates.date || 
      updates.startTime || 
      updates.durationHours !== undefined || 
      updates.serviceType || 
      (updates.status && (updates.status === "Angefragt" || updates.status === "Bestätigt"))
    ) {
      const validation = await checkAppointmentConflict(id, checkDate, checkStartTime, checkDuration, checkServiceType);
      if (!validation.valid) {
        return res.status(400).json({ error: validation.reason });
      }
    }

    if (updates.startTime || updates.durationHours !== undefined) {
      const startMins = parseTimeToMinutes(checkStartTime);
      const durationMins = Math.ceil(checkDuration * 60);
      const endMins = startMins + durationMins;
      updates.endTime = formatMinutesToTime(endMins);
    }

    const updatedApp = {
      ...existingApp,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    await firestoreService.update("customer_appointments", id, updatedApp);

    // If status changed to Abgelehnt or Storniert, trigger cancellation email
    const isNowCancelled = updates.status === "Abgelehnt" || updates.status === "Storniert";
    const wasAlreadyCancelled = existingApp.status === "Abgelehnt" || existingApp.status === "Storniert";
    if (isNowCancelled && !wasAlreadyCancelled) {
      try {
        await sendCustomerAppointmentCancellationEmail(updatedApp, "cancelled_status");
      } catch (emailErr) {
        console.error("Failed to send cancellation email on PATCH status change:", emailErr);
      }
    }

    res.json(updatedApp);
  } catch (error) {
    console.error("Error updating customer appointment:", error);
    res.status(500).json({ error: "Failed to update appointment" });
  }
});

router.delete("/customer-appointments/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const existingApp = await firestoreService.getById("customer_appointments", id);
    await firestoreService.delete("customer_appointments", id);
    
    if (existingApp) {
      try {
        await sendCustomerAppointmentCancellationEmail(existingApp, "deleted");
      } catch (emailErr) {
        console.error("Failed to send cancellation email on DELETE:", emailErr);
      }
    }

    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting customer appointment:", error);
    res.status(500).json({ error: "Failed to delete appointment" });
  }
});

// ==========================================
// Customer Documents API & Security
// ==========================================

export async function syncDocumentToCustomerDocuments(collectionName: string, item: any, allClients?: any[]) {
  try {
    if (!item || !item.id) return;
    
    // 1. Fetch clients list if not provided
    const clientsList = allClients || (await firestoreService.getAll("clients")) || [];
    
    // 2. Identify and resolve customer association
    let targetClientId = "";
    let targetClientName = "";
    let targetClientEmail = "";
    let targetCompanyName = "";
    
    // Auto-detect fields from the document item with massive structural depth
    const autoId = item.client_id || item.clientId || item.customerId || item.customer_id || (item.client && typeof item.client === 'object' ? item.client.id : "");
    const autoName = item.client_name || item.clientName || item.customerName || item.customer_id_name || item.name || (item.client && typeof item.client === 'object' ? item.client.name : "");
    const autoEmail = item.client_email || item.clientEmail || item.customerEmail || item.customerEmailAddress || item.email || (item.client && typeof item.client === 'object' ? item.client.email : "");
    const autoCompany = item.company_name || item.companyName || item.firmenname || item.company || (item.client && typeof item.client === 'object' ? item.client.company_name || item.client.companyName : "");

    // Collection specific key mappings
    let clientKeyId = "";
    let clientKeyName = "";
    let clientKeyEmail = "";
    
    if (collectionName === "invoices") {
      clientKeyId = autoId;
      clientKeyName = autoName;
      clientKeyEmail = autoEmail;
      targetCompanyName = autoCompany || autoName || "";
    } else if (collectionName === "contracts") {
      clientKeyId = autoId;
      clientKeyName = autoName;
      clientKeyEmail = autoEmail;
      targetCompanyName = autoCompany || "";
    } else if (collectionName === "private_contracts") {
      clientKeyId = autoId;
      clientKeyName = autoName;
      clientKeyEmail = autoEmail;
      targetCompanyName = autoCompany || "";
    } else if (collectionName === "private_offers") {
      clientKeyId = autoId;
      clientKeyName = autoName;
      clientKeyEmail = autoEmail;
      targetCompanyName = autoCompany || "";
    } else if (collectionName === "quotes") {
      clientKeyId = autoId;
      clientKeyName = autoName;
      clientKeyEmail = autoEmail;
      targetCompanyName = autoCompany || "";
    } else if (collectionName === "referrals") {
      clientKeyId = autoId;
      clientKeyName = autoName;
      clientKeyEmail = autoEmail;
      targetCompanyName = autoCompany || "";
    } else if (collectionName === "monthly_hour_reports") {
      clientKeyId = autoId;
      clientKeyName = autoName;
      clientKeyEmail = autoEmail;
      targetCompanyName = autoCompany || "";
    } else {
      clientKeyId = autoId;
      clientKeyName = autoName;
      clientKeyEmail = autoEmail;
      targetCompanyName = autoCompany || "";
    }
    
    // Resolve target client object with multiple layers of fallbacks
    let matchedClient: any = null;
    
    // Fallback Layer 1: By Exact Client Identifier ID
    if (clientKeyId) {
      matchedClient = clientsList.find((c: any) => String(c.id) === String(clientKeyId));
    }
    
    // Fallback Layer 2: By exact email (case insensitive and trimmed)
    if (!matchedClient && clientKeyEmail) {
      const emailLower = String(clientKeyEmail).trim().toLowerCase();
      matchedClient = clientsList.find((c: any) => c.email && String(c.email).trim().toLowerCase() === emailLower);
    }
    
    // Fallback Layer 3: By exact or substring name (to map "Nicholas" correctly to "Nicholas Vianello")
    if (!matchedClient && clientKeyName) {
      const nameLower = String(clientKeyName).trim().toLowerCase();
      // First try exact name match
      matchedClient = clientsList.find((c: any) => c.name && String(c.name).trim().toLowerCase() === nameLower);
      
      // Secondary fallback: Substring match (either name contains the other)
      if (!matchedClient && nameLower.length >= 3) {
        matchedClient = clientsList.find((c: any) => {
          if (!c.name) return false;
          const cn = String(c.name).trim().toLowerCase();
          return cn.includes(nameLower) || nameLower.includes(cn);
        });
      }
    }
    
    // Fallback Layer 4: By exact or substring company name (useful for business contracts and invoices)
    if (!matchedClient && targetCompanyName) {
      const companyLower = String(targetCompanyName).trim().toLowerCase();
      if (companyLower.length >= 3) {
        matchedClient = clientsList.find((c: any) => c.company_name && String(c.company_name).trim().toLowerCase() === companyLower);
        if (!matchedClient) {
          matchedClient = clientsList.find((c: any) => {
            if (!c.company_name) return false;
            const cc = String(c.company_name).trim().toLowerCase();
            return cc.includes(companyLower) || companyLower.includes(cc);
          });
        }
      }
    }
    
    if (matchedClient) {
      targetClientId = matchedClient.id;
      targetClientName = matchedClient.name || targetClientName;
      targetClientEmail = matchedClient.email || targetClientEmail;
      targetCompanyName = matchedClient.company_name || targetCompanyName;
    } else {
      // Keep orphan metadata
      targetClientId = clientKeyId || "unlinked";
      targetClientName = clientKeyName || "";
      targetClientEmail = clientKeyEmail || "";
    }
    
    // 3. Map properties to CustomerDocument entity schema
    const docId = `sync_${collectionName}_${item.id}`;
    let title = "";
    let documentType = "Sonstiges";
    let description = "";
    let fileName = "";
    let fileUrl = "";
    let visibleToCustomer = true;
    let createdAt = item.created_at || item.createdAt || item.date || item.start_date || new Date().toISOString();
    
    if (collectionName === "invoices") {
      const invNum = item.invoice_number || item.id.substring(0, 8);
      title = `Rechnung ${invNum}`;
      documentType = "Rechnung";
      description = item.notes || "Systemgenerierte Rechnung";
      fileName = `Rechnung_${invNum}.pdf`;
      fileUrl = item.pdf_url || "";
      visibleToCustomer = true;
    } else if (collectionName === "contracts") {
      title = targetClientName ? `Vertrag - ${targetClientName}` : `Vertrag ${item.id.substring(0, 8)}`;
      documentType = "Vertrag";
      description = "Dienstleistungsvertrag";
      fileName = targetClientName ? `Vertrag_${targetClientName.replace(/\s+/g, '_')}.pdf` : `Vertrag_${item.id.substring(0, 8)}.pdf`;
      fileUrl = item.pdf_url || item.pdfUrl || "";
      visibleToCustomer = true;
    } else if (collectionName === "private_contracts") {
      title = targetClientName ? `Privat-Vertrag - ${targetClientName}` : `Privat-Vertrag ${item.id.substring(0, 8)}`;
      documentType = "Vertrag";
      description = "Vertrag für Privatkunden";
      fileName = targetClientName ? `Vertrag_Privat_${targetClientName.replace(/\s+/g, '_')}.pdf` : `Vertrag_Privat_${item.id.substring(0, 8)}.pdf`;
      fileUrl = item.pdf_url || item.pdfUrl || "";
      visibleToCustomer = item.show_customer_email !== false;
    } else if (collectionName === "private_offers") {
      const offNum = item.offerNumber || item.id.substring(0, 8);
      title = `Angebot ${offNum}`;
      documentType = "Angebot";
      description = item.notes || "Unverbindliches Kundenangebot";
      fileName = `Angebot_${offNum}.pdf`;
      fileUrl = item.pdfUrl || item.pdf_url || "";
      visibleToCustomer = true;
    } else if (collectionName === "quotes") {
      const qNum = item.quoteNumber || item.id.substring(0, 8);
      title = `Angebot ${qNum}`;
      documentType = "Angebot";
      description = item.notes || "Systemgeneriertes Angebot";
      fileName = item.clientName ? `Angebot_${String(item.clientName).replace(/\s+/g, '_')}_${qNum}.pdf` : `Angebot_${qNum}.pdf`;
      fileUrl = item.pdfUrl || item.pdf_url || "";
      visibleToCustomer = true;
    } else if (collectionName === "referrals") {
      title = item.voucherCode ? `Gutschein ${item.voucherCode}` : `Gutscheincode ${item.id.substring(0, 8)}`;
      documentType = "Sonstiges";
      description = item.voucherType || "Gutschein-Code / Referral Voucher";
      fileName = item.voucherCode ? `Gutschein_${item.voucherCode}.pdf` : `Gutschein_${item.id.substring(0, 8)}.pdf`;
      fileUrl = item.pdfUrl || item.pdf_url || "";
      visibleToCustomer = true;
    } else if (collectionName === "monthly_hour_reports") {
      const repLabel = item.month && item.year ? `${item.month}/${item.year}` : item.id.substring(0, 8);
      title = `Einsatzbericht - ${repLabel}`;
      documentType = "Einsatzbericht";
      description = "Geleistete Arbeitsstunden und Berichte";
      fileName = `Einsatzbericht_${String(repLabel).replace(/\//g, '_')}.pdf`;
      fileUrl = item.reportPdfUrl || "";
      visibleToCustomer = item.sentToClient || false;
    }
    
    const syncDoc = {
      customerId: targetClientId,
      customerName: targetClientName,
      customerEmail: targetClientEmail,
      companyName: targetCompanyName || "",
      title: title || `Dokument ${item.id.substring(0, 8)}`,
      documentType,
      description,
      fileName,
      fileUrl,
      filePath: fileUrl,
      mimeType: "application/pdf",
      size: 0,
      visibleToCustomer,
      downloadAllowed: true,
      uploadedBy: "system_sync",
      createdAt,
      created_at: typeof createdAt === "string" ? createdAt : (createdAt && typeof createdAt.toDate === "function" ? createdAt.toDate().toISOString() : new Date().toISOString()),
      updatedAt: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      sourceSection: collectionName,
      sourceId: item.id,
      hashNum: item.id.substring(0, 8)
    };
    
    await firestoreService.setWithId("customer_documents", docId, syncDoc);
    console.log(`Successfully synced document ${docId} from collection ${collectionName} to customer_documents.`);
  } catch (err) {
    console.error(`Error in syncDocumentToCustomerDocuments for collection ${collectionName}, ID ${item?.id}:`, err);
  }
}

router.post("/admin/sync-old-documents", async (req, res) => {
  try {
    const clientsList = await firestoreService.getAll("clients") || [];
    const collectionsToSync = [
      "invoices",
      "contracts",
      "private_contracts",
      "private_offers",
      "quotes",
      "referrals",
      "monthly_hour_reports"
    ];
    
    let totalSynced = 0;
    
    for (const col of collectionsToSync) {
      try {
        const items = await firestoreService.getAll(col) || [];
        for (const item of items) {
          await syncDocumentToCustomerDocuments(col, item, clientsList);
          totalSynced++;
        }
      } catch (colErr) {
        console.error(`Failed to bulk sync collection ${col}:`, colErr);
      }
    }
    
    res.json({ success: true, message: `${totalSynced} files synchronized successfully.`, count: totalSynced });
  } catch (error: any) {
    console.error("Error bulk syncing documents:", error);
    res.status(500).json({ error: "Sincronização falhou: " + error.message });
  }
});

const clientOrAdminAuthMiddleware = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
  // 1. Check if Admin via regular Bearer or x-admin-token
  const authHeader = req.headers.authorization;
  const adminTokenHeader = req.headers['x-admin-token'];
  const expectedToken = process.env.ADMIN_TOKEN || "criattus_admin_placeholder_token";

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    if (token === expectedToken) {
      (req as any).isAdmin = true;
      return next();
    }
  }

  if (adminTokenHeader === expectedToken) {
    (req as any).isAdmin = true;
    return next();
  }

  // 2. Check if Client via x-client-id and x-client-token
  const clientId = req.headers['x-client-id'] || req.headers['client-id'] || req.query.clientId || req.body.clientId;
  const clientToken = req.headers['x-client-token'] || req.headers['client-token'] || req.query.clientToken || req.query.token;

  if (clientId && clientToken) {
    const client = await clientsService.getById(String(clientId));
    if (client && (client.session_token === clientToken || client.password === clientToken)) {
      (req as any).isClient = true;
      (req as any).clientId = String(clientId);
      return next();
    } else {
      console.warn(`[Auth] Client verification failed. ID: ${clientId}. Token match failed. inputToken: ${clientToken}, dbToken: ${client?.session_token}`);
    }
  }

  return res.status(401).json({ error: "Nicht autorisiert" });
};

const allowedExtensions = [".pdf", ".jpg", ".jpeg", ".png", ".doc", ".docx"];
const allowedMimeTypes = [
  "application/pdf",
  "image/jpeg",
  "image/jpg",
  "image/png",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
];

// POST /customer-documents/upload: File upload route
router.post("/customer-documents/upload", clientOrAdminAuthMiddleware, upload.single("file"), async (req: any, res) => {
  if (!req.isAdmin) {
    return res.status(403).json({ error: "Zugriff verweigert" });
  }

  const file = req.file;
  if (!file) {
    return res.status(400).json({ error: "Keine Datei hochgeladen" });
  }

  const ext = path.extname(file.originalname).toLowerCase();
  const mime = file.mimetype.toLowerCase();

  if (!allowedExtensions.includes(ext) || !allowedMimeTypes.includes(mime)) {
    return res.status(400).json({ error: "Ungültiger Dateityp. Erlaubte Dateitypen: PDF, PNG, JPG/JPEG, DOC/DOCX." });
  }

  try {
    const url = await uploadToR2(file);
    res.json({
      success: true,
      fileName: file.originalname,
      fileUrl: url,
      filePath: url,
      mimeType: file.mimetype,
      size: file.size
    });
  } catch (error: any) {
    console.error("Error in customer documents upload:", error);
    res.status(500).json({ error: "Fehler beim Hochladen der Datei" });
  }
});

// GET /customer-documents: Retrieves all documents (Admin only)
router.get("/customer-documents", clientOrAdminAuthMiddleware, async (req, res) => {
  if (!(req as any).isAdmin) {
    return res.status(403).json({ error: "Zugriff verweigert" });
  }
  try {
    const documents = await firestoreService.getAll("customer_documents", "created_at");
    res.json(documents);
  } catch (error) {
    console.error("Error fetching customer documents:", error);
    res.status(500).json({ error: "Fehler beim Laden der Dokumente" });
  }
});

// GET /customer-documents/:customerId: Documents of a specific customer
router.get("/customer-documents/:customerId", clientOrAdminAuthMiddleware, async (req, res) => {
  const { customerId } = req.params;
  const isOwner = (req as any).isClient && (req as any).clientId === customerId;
  const isAdmin = (req as any).isAdmin;

  if (!isAdmin && !isOwner) {
    return res.status(403).json({ error: "Zugriff verweigert" });
  }

  try {
    const docs = await firestoreService.query("customer_documents", "customerId", "==", customerId);
    
    let filtered = docs;
    if (isOwner) {
      filtered = docs.filter((doc: any) => doc.visibleToCustomer === true);
    }
    
    filtered.sort((a: any, b: any) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });

    res.json(filtered);
  } catch (error) {
    console.error("Error fetching documents for client:", error);
    res.status(500).json({ error: "Fehler beim Laden" });
  }
});

// POST /customer-documents: Creates document metadata
router.post("/customer-documents", clientOrAdminAuthMiddleware, async (req, res) => {
  if (!(req as any).isAdmin) {
    return res.status(403).json({ error: "Zugriff verweigert" });
  }

  const {
    customerId,
    customerName,
    customerEmail,
    companyName,
    title,
    documentType,
    description,
    fileName,
    fileUrl,
    filePath,
    mimeType,
    size,
    visibleToCustomer,
    downloadAllowed
  } = req.body;

  if (!customerId || !title || !documentType || !fileName || !fileUrl) {
    return res.status(400).json({ error: "Pflichtfelder fehlen (customerId, title, documentType, fileName, fileUrl)" });
  }

  try {
    const id = await firestoreService.create("customer_documents", {
      customerId,
      customerName: customerName || "",
      customerEmail: customerEmail || "",
      companyName: companyName || "",
      title,
      documentType,
      description: description || "",
      fileName,
      fileUrl,
      filePath: filePath || fileUrl,
      mimeType: mimeType || "",
      size: Number(size) || 0,
      visibleToCustomer: visibleToCustomer !== false,
      downloadAllowed: downloadAllowed !== false,
      uploadedBy: "admin",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    // Send email to client about the new document
    if (visibleToCustomer !== false) {
      try {
        let emailToSend = customerEmail;
        let nameToSend = customerName;
        
        if (!emailToSend && customerId) {
          const client = await clientsService.getById(customerId);
          if (client) {
            emailToSend = client.email;
            nameToSend = client.name;
          }
        }
        
        if (emailToSend) {
          const settings = (await settingsService.getAll() || {}) as any;
          const companyNameDisplay = settings.company_name || "Criattus Solutions Cleaner";
          const companyAddress = settings.company_address || "Schellingstr. 12, 07548 Gera";
          const companyPhone = settings.company_phone || "";
          const companyEmail = settings.company_email || "kontaktcleaner@criattussolution.com";
          const appUrl = process.env.APP_URL || "https://criattussolution.com";

          // Adapt text based on whether it is an Invoice (Rechnung) or other document type
          const isInvoice = documentType === "Rechnung" || String(title).toLowerCase().includes("rechnung");
          const subject = isInvoice 
            ? `Neue Rechnung #${title} – ${companyNameDisplay}`
            : `Neues Dokument für Sie freigegeben: ${title} – ${companyNameDisplay}`;
            
          const introText = isInvoice
            ? `Es wurde soeben eine neue Rechnung für Sie erstellt und hinterlegt.`
            : `Es wurde soeben ein neues Dokument für Sie freigegeben und hinterlegt.`;
            
          await sendEmail(
            emailToSend,
            subject,
            `
            <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 30px; border: 1px solid #e2e8f0; border-radius: 20px; background-color: #ffffff; color: #1e293b; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
              <div style="text-align: center; margin-bottom: 30px; border-bottom: 1px solid #f1f5f9; padding-bottom: 20px;">
                <h1 style="color: #0077ff; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">${companyNameDisplay.toUpperCase()}</h1>
                <p style="color: #64748b; margin: 5px 0 0 0; font-size: 11px; text-transform: uppercase; font-weight: bold; letter-spacing: 1.5px;">Gebäudereinigung & Dienstleistungen</p>
              </div>
              
              <p style="font-size: 16px; line-height: 1.6; color: #334155;">Hallo <strong>${nameToSend || 'Kunde'}</strong>,</p>
              
              <p style="font-size: 15px; line-height: 1.6; color: #334155;">${introText}</p>
              
              <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 20px; margin: 25px 0;">
                <table style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
                      <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Dokument</div>
                      <div style="font-size: 14px; font-weight: bold; color: #0077ff; word-break: break-word;">${title}</div>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
                      <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Typ</div>
                      <div style="font-size: 14px; font-weight: bold; color: #1e293b; word-break: break-word;">${documentType}</div>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; ${description ? 'border-bottom: 1px solid #f1f5f9;' : ''}">
                      <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Dateiname</div>
                      <div style="font-size: 14px; font-family: monospace; color: #1e293b; word-break: break-all;">${fileName}</div>
                    </td>
                  </tr>
                  ${description ? `
                  <tr>
                    <td style="padding: 8px 0;">
                      <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">Beschreibung</div>
                      <div style="font-size: 14px; color: #475569; word-break: break-word;">${description}</div>
                    </td>
                  </tr>` : ''}
                </table>
              </div>
              
              <div style="text-align: center; margin: 35px 0;">
                <a href="${fileUrl || (appUrl + '/kundenbereich')}" style="background-color: #0077ff; color: #ffffff; padding: 15px 30px; text-decoration: none; border-radius: 12px; font-weight: bold; font-size: 15px; display: inline-block; box-shadow: 0 4px 12px rgba(0, 119, 255, 0.25);" target="_blank">Dokument herunterladen / ansehen</a>
              </div>
              
              <p style="font-size: 14px; line-height: 1.6; color: #334155; text-align: center;">
                Sie können Ihre Dokumente auch jederzeit online in Ihrem persönlichen <a href="${appUrl}/kundenbereich" style="color: #0077ff; font-weight: bold; text-decoration: none;">Kundenbereich</a> unter "Dokumente" einsehen und verwalten.
              </p>
              
              <div style="margin-top: 30px; border-top: 1px solid #f1f5f9; padding-top: 20px; text-align: center;">
                <p style="margin: 0; font-size: 13px; color: #64748b;">Mit freundlichen Grüßen,</p>
                <p style="margin: 5px 0 0 0; font-size: 14px; font-weight: bold; color: #1e293b;">Ihr ${companyNameDisplay} Team</p>
                <p style="margin: 5px 0 0 0; font-size: 11px; color: #64748b;">${companyAddress} ${companyPhone ? `| Tel: ${companyPhone}` : ''}</p>
              </div>
            </div>
            `,
            companyEmail
          );
        }
      } catch (err) {
        console.error("Failed to send customer document upload email notification:", err);
      }
    }

    res.status(201).json({ id, success: true });
  } catch (error) {
    console.error("Error creating customer document:", error);
    res.status(500).json({ error: "Fehler beim Erstellen der Dokumentenmetadaten" });
  }
});

// PATCH /customer-documents/:id: Updates document metadata (e.g., visibility, title, type)
router.patch("/customer-documents/:id", clientOrAdminAuthMiddleware, async (req, res) => {
  if (!(req as any).isAdmin) {
    return res.status(403).json({ error: "Zugriff verweigert" });
  }

  const { id } = req.params;
  const updates = req.body;

  try {
    const doc = await firestoreService.getById("customer_documents", id);
    if (!doc) {
      return res.status(404).json({ error: "Dokument nicht gefunden" });
    }

    const updated = {
      ...doc,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    await firestoreService.update("customer_documents", id, updated);
    res.json({ success: true, updated });
  } catch (error) {
    console.error("Error updating customer document:", error);
    res.status(500).json({ error: "Fehler beim Aktualisieren des Dokuments" });
  }
});

// DELETE /customer-documents/:id: Deletes document from storage and database
router.delete("/customer-documents/:id", clientOrAdminAuthMiddleware, async (req, res) => {
  if (!(req as any).isAdmin) {
    return res.status(403).json({ error: "Zugriff verweigert" });
  }

  const { id } = req.params;

  try {
    const doc = await firestoreService.getById("customer_documents", id);
    if (!doc) {
      return res.status(404).json({ error: "Dokument nicht gefunden" });
    }

    const filePathClean = doc.filePath || doc.fileUrl;
    if (filePathClean) {
      await deleteFromR2(filePathClean);
    }

    await firestoreService.delete("customer_documents", id);
    res.json({ success: true });
  } catch (error) {
    console.error("Error deleting customer document:", error);
    res.status(500).json({ error: "Fehler beim Löschen des Dokuments" });
  }
});

// GET /customer-documents/download/:id: Secured private file download route
router.get("/customer-documents/download/:id", clientOrAdminAuthMiddleware, async (req, res) => {
  const { id } = req.params;

  console.log("Document download requested:", id);

  try {
    const docRecord = await firestoreService.getById("customer_documents", id);
    console.log("Document found in database:", Boolean(docRecord));

    if (!docRecord) {
      console.log("Document record not found for ID:", id);
      return res.status(404).json({ error: "Dokument nicht gefunden." });
    }

    console.log("Document details - title:", docRecord.title, "customerId:", docRecord.customerId);

    const isOwner = (req as any).isClient && 
      (req as any).clientId && 
      docRecord.customerId && 
      String((req as any).clientId).trim().toLowerCase() === String(docRecord.customerId).trim().toLowerCase();
    const isAdmin = (req as any).isAdmin;

    if (!isAdmin && !isOwner) {
      console.warn("Unauthorized download attempt! isClient:", (req as any).isClient, "req.clientId:", (req as any).clientId, "doc.customerId:", docRecord.customerId);
      return res.status(403).json({ error: "Kein Zugriff auf dieses Dokument. Sie haben keine Berechtigung, dieses Dokument herunterzuladen." });
    }

    if (isOwner && docRecord.visibleToCustomer === false) {
      console.warn("Access denied: Document is masked from customer.");
      return res.status(403).json({ error: "Kein Zugriff auf dieses Dokument. Dieses Dokument ist nicht für Kunden freigegeben." });
    }

    if (isOwner && docRecord.downloadAllowed === false) {
      console.warn("Access denied: Document download not authorized by admin.");
      return res.status(403).json({ error: "Download nicht autorisiert. Bitte fragen Sie das Admin-Team nach einer Freigabe." });
    }

    const fileUrlOrPath: string = docRecord.filePath || docRecord.fileUrl || "";
    console.log("Resolving file download. Origin url/path:", fileUrlOrPath);

    // Check if path or url is custom or local file
    const isUrl = fileUrlOrPath.startsWith("http://") || fileUrlOrPath.startsWith("https://");
    let isLocalFile = false;
    let localFilePath = "";

    if (!isUrl) {
      const relativePath = fileUrlOrPath.replace(/^\//, "");
      localFilePath = path.join(process.cwd(), relativePath);
      isLocalFile = fs.existsSync(localFilePath);
    } else {
      try {
        const urlObj = new URL(fileUrlOrPath);
        if (urlObj.pathname.startsWith("/uploads/")) {
          const relativePath = urlObj.pathname.replace(/^\//, "");
          localFilePath = path.join(process.cwd(), relativePath);
          isLocalFile = fs.existsSync(localFilePath);
        }
      } catch (e) {
        // Safe to ignore URL parsing errors
      }
    }

    if (isLocalFile) {
      console.log("File path exists locally:", localFilePath);
      return res.download(localFilePath, docRecord.fileName || "document", (err) => {
        if (err) {
          console.error("Error during res.download of local file:", err);
          if (!res.headersSent) {
            res.status(500).json({ error: "Datei konnte nicht heruntergeladen werden." });
          }
        }
      });
    }

    if (isUrl) {
      console.log("File url exists, fetching remotely:", fileUrlOrPath);
      try {
        const fetchRes = await fetch(fileUrlOrPath);
        if (!fetchRes.ok) {
          throw new Error(`Failed to fetch remote file, HTTP status: ${fetchRes.status}`);
        }

        const contentType = fetchRes.headers.get("content-type") || docRecord.mimeType || "application/octet-stream";
        const arrayBuffer = await fetchRes.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        res.setHeader("Content-Type", contentType);
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="${encodeURIComponent(docRecord.fileName || "document")}"`
        );
        res.setHeader("Content-Length", buffer.length);

        console.log(`Successfully proxied remote file content. Length: ${buffer.length} bytes`);
        return res.send(buffer);
      } catch (fetchError: any) {
        console.error("Error proxying remote file fetch:", fetchError);
        return res.status(500).json({ error: "Datei konnte nicht vom Remote-Speicher geladen werden." });
      }
    }

    console.warn("File was neither local nor remote URL. urlPath:", fileUrlOrPath);
    return res.status(404).json({ error: "Datei auf dem Server nicht gefunden." });

  } catch (error) {
    console.error("Error handling customer document download route:", error);
    res.status(500).json({ error: "Fehler beim Herunterladen des Dokuments." });
  }
});

export default router;
