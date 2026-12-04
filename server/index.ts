import "dotenv/config";
import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";
import authRoutes from "./auth.js";
import apiRoutes from "./api.js";
import { adminsService, firestoreService } from "./data-service.js";
import bcrypt from "bcryptjs";
import { startAgendaScheduler } from "./scheduler.js";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Global API Logger
  app.use((req, res, next) => {
    if (req.path.startsWith("/api")) {
      console.log("API route hit:", req.method, req.path);
    }
    next();
  });
  
  // CORS Configuration
  const allowedOrigins = process.env.ALLOWED_ORIGINS 
    ? process.env.ALLOWED_ORIGINS.split(",").map(org => org.trim().replace(/\/$/, "")) 
    : [
        "https://criattussolutionscleaner.com",
        "https://www.criattussolutionscleaner.com",
        "https://criattus-cleaner-gbr.onrender.com",
        "http://localhost:5173",
        "http://localhost:3000"
      ];

  app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (origin) {
      const normalizedOrigin = origin.trim().replace(/\/$/, "");
      const isAllowed = allowedOrigins.includes(normalizedOrigin) || 
                        normalizedOrigin.includes('run.app') || 
                        normalizedOrigin.includes('google.com') ||
                        /https?:\/\/(www\.)?criattussolutionscleaner\.com/i.test(normalizedOrigin) ||
                        /https?:\/\/criattus-cleaner-gbr\.onrender\.com/i.test(normalizedOrigin);
                        
      if (isAllowed) {
        res.setHeader("Access-Control-Allow-Origin", origin);
      }
    }
    
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, x-admin-token, x-client-id, x-client-token");
    res.setHeader("Access-Control-Allow-Credentials", "true");
    
    if (req.method === "OPTIONS") {
      return res.sendStatus(200);
    }
    next();
  });
  // Ensure uploads directory exists
  const uploadDir = path.join(process.cwd(), "uploads");
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  app.use("/uploads", express.static(uploadDir));

  // API Routes
  app.use("/api/auth", authRoutes);
  app.use("/api", apiRoutes);

  // Debug endpoint for connection testing
  app.get("/api/debug/db-status", async (req, res) => {
    try {
      // Simple check for Firestore
      const admin = await adminsService.getByEmail("admincleaner@criattussolution.com");
      res.json({ 
        status: "ok", 
        type: "firestore",
        connected: !!admin
      });
    } catch (err: any) {
      res.status(500).json({ 
        status: "error", 
        message: err.message,
        type: "firestore"
      });
    }
  });

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({
      ok: true,
      message: "API is running"
    });
  });

  app.get("/api/health-check", (req, res) => {
    res.json({ success: true, message: "Criattus backend is running", time: new Date().toISOString(), dbType: "firestore" });
  });

  app.get("/api/ping", (req, res) => {
    res.send("pong");
  });

  // Vite middleware for development (with fallback if dist folder is missing in production)
  const distPath = path.join(process.cwd(), "dist");
  const hasDist = fs.existsSync(path.join(distPath, "index.html"));

  if (process.env.NODE_ENV !== "production" || !hasDist) {
    console.log("Starting server with Vite developer middleware (dynamic compilation)...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting server in production static mode. Serving dist folder...");
    app.use(express.static(distPath));
    app.get("*", (req, res, next) => {
      // Do not serve index.html for static resource requests or API requests that failed to find their target
      if (req.path.includes(".") || req.path.startsWith("/api/")) {
        return res.status(404).end();
      }
      res.sendFile(path.join(distPath, "index.html"), (err: any) => {
        if (err) {
          console.warn("Could not serve index.html (it may be compiling or missing):", err.message);
          res.status(503).send("<h1>A aplicação está iniciando ou compilando...</h1><p>Por favor, atualize a página em alguns instantes.</p>");
        }
      });
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  // Initialize DB
  try {
    console.log("Initializing database...");
    
    // Initialize default admin in Firestore
    const defaultEmail = process.env.ADMIN_EMAIL || "admincleaner@criattussolution.com";
    const defaultPass = process.env.ADMIN_PASSWORD || "291508172322Vianello";
    
    const admin = await adminsService.getByEmail(defaultEmail);
    const hashedPassword = await bcrypt.hash(defaultPass, 10);

    if (!admin) {
      await adminsService.create({ 
        email: defaultEmail, 
        password: hashedPassword,
        name: "Admin" 
      });
      console.log(`Default admin created in Firestore: ${defaultEmail}`);
    } else {
      // Potentially update existing admin password to match requested one if they are having issues
      // But we use a hash so we can't easily check if it's the exact same plain text without comparing
      const isValid = await bcrypt.compare(defaultPass, admin.password);
      if (!isValid && admin.password !== defaultPass) {
        console.log(`Updating existing admin password to requested credentials for ${defaultEmail}`);
        await adminsService.update(admin.id, { password: hashedPassword });
      }
    }

    // Seeding default videos in Firestore if collection is empty
    try {
      const existingVideos = await firestoreService.getAll("public_videos");
      if (existingVideos.length === 0) {
        console.log("Seeding default videos into Firestore...");
        const seedVideos = [
          {
            title: "Teppichreinigung ASMR",
            description: "Schauen Sie sich diesen befriedigenden Reinigungsprozess an.",
            video_url: "/video_gallery/Criattusolutionvideo.mp4"
          },
          {
            title: "Unser Team in Aktion",
            description: "Erleben Sie unsere Professionalität hautnah.",
            video_url: "/video_gallery/apresentacaocleaner.mp4"
          },
          {
            title: "Sofa Tiefenreinigung",
            description: "Wir entfernen hartnäckige Flecken und Gerüche.",
            video_url: "/video_gallery/csi.mp4"
          },
          {
            title: "Spaß bei der Arbeit",
            description: "Reinigung mit Leidenschaft und einem Lächeln!",
            video_url: "/video_gallery/dinossaurocleaner.mp4"
          },
          {
            title: "Vorher & Nachher Magie",
            description: "Unglaubliche Ergebnisse, die Sie sehen müssen.",
            video_url: "/video_gallery/fantasma.mp4"
          }
        ];
        for (const item of seedVideos) {
          await firestoreService.create("public_videos", item);
        }
        console.log("Default videos successfully seeded.");
      }
    } catch (videoSeedErr) {
      console.error("Failed to seed default videos:", videoSeedErr);
    }
    
    console.log("Database initialized.");
    
    // Start Personal Agenda Reminder Scheduler
    startAgendaScheduler();
  } catch (err) {
    console.error("Database initialization failed:", err);
  }
}

startServer();
