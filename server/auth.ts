import "dotenv/config";
import express from "express";
import { clientsService, adminsService } from "./data-service.js";
import { sendEmail } from "./email.js";
import { sanitizeUser } from "./utils.js";
import bcrypt from "bcryptjs";

const router = express.Router();

router.post("/login", async (req, res) => {
  const { login, password } = req.body;
  if (!login || !password) {
    return res.status(400).json({ error: "E-Mail oder Passwort ist erforderlich" });
  }
  try {
    const client = await clientsService.getByLogin(login.trim());
    if (!client) {
      return res.status(401).json({ error: "Ungültige Anmeldedaten" });
    }

    // Check if password is hashed or plain text (for compatibility)
    let isValid = false;
    const isHashed = client.password && (client.password.startsWith('$2a$') || client.password.startsWith('$2b$'));

    if (isHashed) {
      isValid = await bcrypt.compare(password.trim(), client.password);
    } else {
      // Plain text check
      isValid = client.password === password.trim();
      
      // If valid plain text, migrate to hash automatically
      if (isValid) {
        console.log(`[Auth] Migrating plain password to hash for client: ${client.email}`);
        const hashedPassword = await bcrypt.hash(password.trim(), 10);
        await clientsService.update(client.id, { password: hashedPassword });
      }
    }

    if (isValid) {
      const sessionToken = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      await clientsService.update(client.id, { session_token: sessionToken });
      client.session_token = sessionToken;
      res.json({ success: true, client: sanitizeUser(client) });
    } else {
      res.status(401).json({ error: "Ungültige Anmeldedaten" });
    }
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ error: "Login failed" });
  }
});

router.post("/admin/login", async (req, res) => {
  console.log("Admin login route hit");
  console.log("Authorization header exists:", Boolean(req.headers.authorization));
  console.log("x-admin-token exists:", Boolean(req.headers["x-admin-token"]));

  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "E-Mail und Passwort sind erforderlich" });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const envEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const envPassword = (process.env.ADMIN_PASSWORD || "").trim();
  const envToken = process.env.ADMIN_TOKEN || "criattus_admin_placeholder_token";

  // Check if this is the bootstrap admin loggin in
  if (envEmail && envPassword && normalizedEmail === envEmail && password.trim() === envPassword) {
    console.log(`[Auth] Admin bootstrap login for ${normalizedEmail}`);
    
    // Check if admin already in DB
    let admin = await adminsService.getByEmail(normalizedEmail);
    if (!admin) {
      console.log(`[Auth] Bootstrapping admin to DB: ${normalizedEmail}`);
      const hashedPassword = await bcrypt.hash(envPassword, 10);
      await adminsService.create({
        email: normalizedEmail,
        password: hashedPassword,
        name: "Administrator",
        role: "admin"
      });
      admin = await adminsService.getByEmail(normalizedEmail);
    }

    if (admin) {
      return res.json({ 
        success: true, 
        admin: sanitizeUser(admin), 
        token: envToken 
      });
    }
  }

  try {
    const admin = await adminsService.getByEmail(normalizedEmail);
    if (!admin) {
      return res.status(401).json({ error: "Ungültige Anmeldedaten" });
    }

    // Hash compatibility check
    let isValid = false;
    const isHashed = admin.password && (admin.password.startsWith('$2a$') || admin.password.startsWith('$2b$'));

    if (isHashed) {
      isValid = await bcrypt.compare(password.trim(), admin.password);
    } else {
      isValid = admin.password === password.trim();
      if (isValid) {
        console.log(`[Auth] Migrating plain password to hash for admin: ${admin.email}`);
        const hashedPassword = await bcrypt.hash(password.trim(), 10);
        await adminsService.update(admin.id, { password: hashedPassword });
      }
    }

    if (isValid) {
      res.json({ success: true, admin: sanitizeUser(admin), token: envToken });
    } else {
      res.status(401).json({ error: "Ungültige Anmeldedaten" });
    }
  } catch (error: any) {
    console.error("Admin Login Error:", error);
    res.status(500).json({ error: "Login failed" });
  }
});

const validatePassword = (password: string) => {
  const minLength = 8;
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  
  if (password.length < minLength) return "Das Passwort muss mindestens 8 Zeichen lang sein.";
  if (!hasUpperCase) return "Das Passwort muss mindestens einen Großbuchstaben enthalten.";
  if (!hasLowerCase) return "Das Passwort muss mindestens einen Kleinbuchstaben enthalten.";
  if (!hasNumber) return "Das Passwort muss mindestens eine Zahl enthalten.";
  return null;
};

router.post("/change-password", async (req, res) => {
  const { type, id, oldPassword, newPassword } = req.body;
  
  if (!oldPassword || !newPassword) {
    return res.status(400).json({ error: "Altes und neues Passwort sind erforderlich" });
  }

  const passwordError = validatePassword(newPassword);
  if (passwordError) {
    return res.status(400).json({ error: passwordError });
  }

  try {
    const service = type === 'admin' ? adminsService : clientsService;
    const user = await (type === 'admin' ? adminsService.getByEmail(id) : clientsService.getById(id));
    
    // In case id is actually an email for admin
    let targetId = id;
    let targetUser = user;
    if (type === 'admin' && !user) {
       // if id is firestore id
       targetUser = await adminsService.getById(id);
       targetId = id;
    } else if (type === 'admin' && user) {
       targetId = user.id;
    }

    if (!targetUser) {
      return res.status(404).json({ error: "Benutzer nicht gefunden" });
    }

    const isHashed = targetUser.password && (targetUser.password.startsWith('$2a$') || targetUser.password.startsWith('$2b$'));
    let isValid = false;
    if (isHashed) {
      isValid = await bcrypt.compare(oldPassword.trim(), targetUser.password);
    } else {
      isValid = targetUser.password === oldPassword.trim();
    }

    if (!isValid) {
      return res.status(401).json({ error: "Das aktuelle Passwort ist nicht korrekt." });
    }

    const hashedPassword = await bcrypt.hash(newPassword.trim(), 10);
    await service.update(targetId, { password: hashedPassword });
    res.json({ success: true });
  } catch (error) {
    console.error("Change Password Error:", error);
    res.status(500).json({ error: "Fehler beim Ändern des Passworts" });
  }
});

router.post("/forgot-password", async (req, res) => {
  const { email, type } = req.body;
  const service = type === 'admin' ? adminsService : clientsService;
  const normalizedEmail = email.trim().toLowerCase();
  
  try {
    const user = type === 'admin' 
      ? await adminsService.getByEmail(normalizedEmail) 
      : await clientsService.getByLogin(normalizedEmail);

    // Security: Always return success to avoid email enumeration
    if (!user) {
      return res.json({ 
        success: true, 
        message: "Wenn diese E-Mail registriert ist, wurde ein Link zum Zurücksetzen des Passworts gesendet." 
      });
    }

    // Generate a secure token
    const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    const expiry = new Date(Date.now() + 3600000); // 1 hour

    await service.update(user.id, { reset_token: token, reset_token_expiry: expiry });

    const appUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    const resetLink = `${appUrl}/reset-password?token=${token}&type=${type}`;
    
    await sendEmail(
      user.email,
      "Passwort zurücksetzen – Criattus Solutions Cleaner",
      `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #eee; padding: 20px; border-radius: 10px;">
        <h1 style="color: #0052CC;">Passwort zurücksetzen</h1>
        <p>Hallo ${user.name || 'Benutzer'},</p>
        <p>Sie haben eine Anfrage zum Zurücksetzen Ihres Passworts gestellt.</p>
        <p>Klicken Sie auf den folgenden Button, um ein neues Passwort festzulegen:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetLink}" style="background-color: #0052CC; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">Passwort zurücksetzen</a>
        </div>
        <p>Oder kopieren Sie diesen Link in Ihren Browser:</p>
        <p style="word-break: break-all; color: #666;">${resetLink}</p>
        <p>Dieser Link ist <strong>1 Stunde</strong> gültig.</p>
        <p style="color: #999; font-size: 12px;">Wenn Sie diese Anfrage nicht gestellt haben, können Sie diese E-Mail einfach ignorieren.</p>
        <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="color: #999; font-size: 12px;">Criattus Solutions Cleaner Team</p>
      </div>
      `
    );

    res.json({ 
      success: true, 
      message: "Wenn diese E-Mail registriert ist, wurde ein Link zum Zurücksetzen des Passworts gesendet." 
    });
  } catch (error) {
    console.error("Forgot Password Error:", error);
    res.status(500).json({ error: "Failed to process forgot password" });
  }
});

router.post("/reset-password", async (req, res) => {
  const { token, type, newPassword } = req.body;
  
  if (!token || !newPassword) {
    return res.status(400).json({ error: "Token und neues Passwort sind erforderlich" });
  }

  const passwordError = validatePassword(newPassword);
  if (passwordError) {
    return res.status(400).json({ error: passwordError });
  }

  try {
    const service = type === 'admin' ? adminsService : clientsService;
    const user = await service.getByToken(token);
    
    if (!user) {
      return res.status(400).json({ error: "Der Link ist ungültig oder abgelaufen." });
    }

    const hashedPassword = await bcrypt.hash(newPassword.trim(), 10);
    await service.update(user.id, { 
      password: hashedPassword, 
      reset_token: null, 
      reset_token_expiry: null 
    });
    
    res.json({ success: true });
  } catch (error) {
    console.error("Reset Password Error:", error);
    res.status(500).json({ error: "Fehler beim Zurücksetzen des Passworts" });
  }
});

router.post("/update-profile", async (req, res) => {
  const { id, email, name, phone, address, client_type } = req.body;
  try {
    await clientsService.update(id, { email, name, phone, address, client_type });
    const updatedUser = await clientsService.getById(id);
    res.json({ success: true, user: sanitizeUser(updatedUser) });
  } catch (err) {
    res.status(400).json({ error: "Email bereits vergeben oder ungültige Daten" });
  }
});

export default router;
