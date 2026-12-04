import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import fs from "fs";
import path from "path";

let firebaseConfig: any = {};

// We prioritize the auto-provisioned AI Studio sandbox database to prevent
// "Permission Denied / API Disabled" errors from blocking development/previews when
// custom production coordinates are set in the environment settings but not yet enabled.
const previewConfigPath = path.join(process.cwd(), "firebase-applet-config.json");
const hasPreviewConfig = fs.existsSync(previewConfigPath);

if (process.env.FIREBASE_CONFIG) {
  console.log("Firebase is running in PRODUCTION mode: Using FIREBASE_CONFIG JSON object.");
  try {
    firebaseConfig = JSON.parse(process.env.FIREBASE_CONFIG);
  } catch (err) {
    console.error("Failed to parse FIREBASE_CONFIG environment variable:", err);
  }
} else if (process.env.FIREBASE_API_KEY) {
  console.log("Firebase is running in PRODUCTION/CUSTOM mode: Using individual FIREBASE_* env variables.");
  firebaseConfig = {
    apiKey: process.env.FIREBASE_API_KEY,
    authDomain: process.env.FIREBASE_AUTH_DOMAIN,
    projectId: process.env.FIREBASE_PROJECT_ID,
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.FIREBASE_APP_ID,
    measurementId: process.env.FIREBASE_MEASUREMENT_ID,
    firestoreDatabaseId: process.env.FIREBASE_FIRESTORE_DATABASE_ID || ""
  };
} else if (hasPreviewConfig) {
  console.log("Firebase falling back to sandbox configuration (firebase-applet-config.json).");
  try {
    firebaseConfig = JSON.parse(fs.readFileSync(previewConfigPath, "utf-8"));
  } catch (err) {
    console.error("Failed to parse firebase-applet-config.json:", err);
  }
} else {
  console.warn("WARNING: No Firebase configuration found! Set FIREBASE_API_KEY or FIREBASE_CONFIG in environment.");
}

// Fallback to avoid synchronous crashing during startup if no configuration is present
export let app: any;
if (firebaseConfig && firebaseConfig.apiKey) {
  app = initializeApp(firebaseConfig);
} else {
  console.error("CRITICAL ERROR: No valid Firebase connection credentials found. Initializing a safe placeholder to prevent startup crashes.");
  app = initializeApp({
    apiKey: "PLACEHOLDER_KEY_TO_PREVENT_STARTUP_CRASH",
    authDomain: "placeholder.firebaseapp.com",
    projectId: "placeholder-project"
  });
}

export const db = getFirestore(app, firebaseConfig?.firestoreDatabaseId || undefined);
export const auth = getAuth(app);
