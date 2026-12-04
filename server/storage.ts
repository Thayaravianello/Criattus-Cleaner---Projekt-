import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from "firebase/storage";
import { app } from "./firebase-init.js";

dotenv.config();

let r2: S3Client | null = null;
function getR2(): S3Client {
  if (!r2) {
    r2 = new S3Client({
      region: "auto",
      endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID || "",
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || "",
      },
    });
  }
  return r2;
}

const BUCKET_NAME = process.env.R2_BUCKET_NAME || "";
const PUBLIC_URL = process.env.R2_PUBLIC_URL || "";

export async function uploadToR2(file: Express.Multer.File): Promise<string> {
  const key = `${Date.now()}-${file.originalname}`;

  // If R2 is explicitly configured in environment, use it
  if (process.env.R2_ACCOUNT_ID && BUCKET_NAME) {
    try {
      await getR2().send(
        new PutObjectCommand({
          Bucket: BUCKET_NAME,
          Key: key,
          Body: file.buffer,
          ContentType: file.mimetype,
        })
      );
      return PUBLIC_URL ? `${PUBLIC_URL}/${key}` : key;
    } catch (error) {
      console.error("Error uploading to R2, trying Firebase Storage fallback:", error);
    }
  }

  // Attempt Firebase Storage as durable persistent fallback
  try {
    const storageBucket = app?.options?.storageBucket;
    if (storageBucket) {
      console.log("Attempting durable upload to Firebase Storage bucket:", storageBucket);
      const storage = getStorage(app);
      const storageRef = ref(storage, `customer_documents/${key}`);
      await uploadBytes(storageRef, file.buffer, {
        contentType: file.mimetype,
      });
      const downloadUrl = await getDownloadURL(storageRef);
      console.log("Uploaded successfully to Firebase Storage:", downloadUrl);
      return downloadUrl;
    }
  } catch (firebaseStorageError) {
    console.error("Firebase Storage upload failed, falling back to local storage:", firebaseStorageError);
  }

  // Fallback to local storage (stateless container instance storage)
  console.warn("Using local disk as fallback. Warning: local storage is highly ephemeral on Cloud Run.");
  const uploadDir = path.join(process.cwd(), "uploads");
  if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
  }
  
  const filePath = path.join(uploadDir, key);
  fs.writeFileSync(filePath, file.buffer);
  
  return `/uploads/${key}`;
}

export async function deleteFromR2(key: string) {
  // If it's a local path
  if (key.startsWith("/uploads/")) {
    const filename = key.replace("/uploads/", "");
    const filePath = path.join(process.cwd(), "uploads", filename);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    return;
  }

  // If it's a Firebase Storage file
  if (key.includes("firebasestorage.googleapis.com")) {
    try {
      const storage = getStorage(app);
      const storageRef = ref(storage, key);
      await deleteObject(storageRef);
      console.log("Successfully deleted file from Firebase Storage:", key);
      return;
    } catch (error) {
      console.error("Failed to delete from Firebase Storage:", error);
    }
  }

  if (!process.env.R2_ACCOUNT_ID || !BUCKET_NAME) return;

  // If key is a full URL, extract the filename
  const filename = key.includes("/") ? key.split("/").pop() : key;
  if (!filename) return;

  try {
    await getR2().send(
      new DeleteObjectCommand({
        Bucket: BUCKET_NAME,
        Key: filename,
      })
    );
  } catch (error) {
    console.error("Error deleting from R2:", error);
  }
}
