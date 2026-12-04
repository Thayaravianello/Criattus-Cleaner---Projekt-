import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  query, 
  where, 
  orderBy, 
  addDoc, 
  deleteDoc,
  Timestamp,
  serverTimestamp
} from "firebase/firestore";
import { db } from "./firebase-init.js";

// Helper to convert Firestore data to plain objects
const toObj = (doc: any) => ({ ...doc.data(), id: doc.id });

// Helper to remove undefined values from objects before sending to Firestore
const clean = (obj: any) => {
  const newObj: any = {};
  Object.keys(obj).forEach(key => {
    if (obj[key] !== undefined) {
      newObj[key] = obj[key];
    }
  });
  return newObj;
};

export const clientsService = {
  async getAll() {
    const q = query(collection(db, "clients"), orderBy("created_at", "desc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(toObj);
  },
  async getById(id: string) {
    if (!id) return null;
    const docRef = doc(db, "clients", id);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? toObj(docSnap) : null;
  },
  async getByLogin(login: string) {
    // Try email
    const qEmail = query(collection(db, "clients"), where("email", "==", login));
    const snapEmail = await getDocs(qEmail);
    if (!snapEmail.empty) return toObj(snapEmail.docs[0]);

    // Try client_number
    const qNum = query(collection(db, "clients"), where("client_number", "==", login));
    const snapNum = await getDocs(qNum);
    if (!snapNum.empty) return toObj(snapNum.docs[0]);

    return null;
  },
  async getByToken(token: string) {
    const q = query(collection(db, "clients"), where("reset_token", "==", token));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    const user = toObj(snapshot.docs[0]);
    // Check expiry
    if (user.reset_token_expiry && user.reset_token_expiry.toDate() < new Date()) return null;
    return user;
  },
  async create(data: any) {
    const docRef = await addDoc(collection(db, "clients"), {
      ...clean(data),
      created_at: serverTimestamp()
    });
    return docRef.id;
  },
  async update(id: string, data: any) {
    const docRef = doc(db, "clients", id);
    await updateDoc(docRef, clean(data));
  },
  async count() {
    const snapshot = await getDocs(collection(db, "clients"));
    return snapshot.size;
  }
};

export const adminsService = {
  async getByEmail(email: string) {
    const q = query(collection(db, "admins"), where("email", "==", email));
    const snapshot = await getDocs(q);
    return snapshot.empty ? null : toObj(snapshot.docs[0]);
  },
  async getById(id: string) {
    if (!id) return null;
    const docRef = doc(db, "admins", id);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? toObj(docSnap) : null;
  },
  async getByToken(token: string) {
    const q = query(collection(db, "admins"), where("reset_token", "==", token));
    const snapshot = await getDocs(q);
    if (snapshot.empty) return null;
    const user = toObj(snapshot.docs[0]);
    // Check expiry
    if (user.reset_token_expiry && user.reset_token_expiry.toDate() < new Date()) return null;
    return user;
  },
  async create(data: any) {
    await addDoc(collection(db, "admins"), {
      ...clean(data),
      created_at: serverTimestamp()
    });
  },
  async update(id: string, data: any) {
    const docRef = doc(db, "admins", id);
    await updateDoc(docRef, clean(data));
  },
  async updatePassword(id: string, password: string) {
    const docRef = doc(db, "admins", id);
    await updateDoc(docRef, { password });
  }
};

export const invoicesService = {
  async getAll() {
    const q = query(collection(db, "invoices"), orderBy("created_at", "desc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(toObj);
  },
  async getByClientId(clientId: string) {
    const q = query(collection(db, "invoices"), where("client_id", "==", clientId), orderBy("created_at", "desc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(toObj);
  },
  async create(data: any) {
    const docRef = await addDoc(collection(db, "invoices"), {
      ...clean(data),
      created_at: serverTimestamp()
    });
    return docRef.id;
  },
  async updateStatus(id: string, status: string) {
    const docRef = doc(db, "invoices", id);
    await updateDoc(docRef, { status });
  }
};

export const settingsService = {
  async getAll() {
    const snapshot = await getDocs(collection(db, "settings"));
    const settings: any = {};
    snapshot.docs.forEach(doc => {
      settings[doc.id] = doc.data().value;
    });
    return settings;
  },
  async set(key: string, value: string) {
    await setDoc(doc(db, "settings", key), { value });
  }
};

export const firestoreService = {
  async getAll(colName: string, sortField: string = "created_at") {
    try {
      // Fetch all docs without filter/order first to be 100% resilient to missing indexes/fields
      const q = query(collection(db, colName));
      const snapshot = await getDocs(q);
      const docs = snapshot.docs.map(toObj);
      
      // Sort in-memory safely to preserve compatibility
      return docs.sort((a: any, b: any) => {
        let valA: any = a[sortField];
        if (valA === undefined) {
          valA = sortField === "created_at" 
            ? (a["createdAt"] || a["date"] || a["start_date"] || a["due_date"])
            : (a["created_at"] || a["date"] || a["start_date"] || a["due_date"]);
        }
        
        let valB: any = b[sortField];
        if (valB === undefined) {
          valB = sortField === "created_at" 
            ? (b["createdAt"] || b["date"] || b["start_date"] || b["due_date"])
            : (b["created_at"] || b["date"] || b["start_date"] || b["due_date"]);
        }
        
        const getTime = (val: any) => {
          if (!val) return 0;
          if (typeof val.toDate === "function") return val.toDate().getTime();
          if (val.seconds !== undefined) return val.seconds * 1000 + (val.nanoseconds || 0) / 1000000;
          if (typeof val === "string") {
            const parsed = Date.parse(val);
            return isNaN(parsed) ? 0 : parsed;
          }
          if (typeof val === "number") return val;
          return 0;
        };
        
        const timeA = getTime(valA);
        const timeB = getTime(valB);
        return timeB - timeA; // Descending order
      });
    } catch (err) {
      console.error(`Error in firestoreService.getAll for collection ${colName}:`, err);
      return [];
    }
  },
  async getById(colName: string, id: string) {
    if (!id) return null;
    const docRef = doc(db, colName, id);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? toObj(docSnap) : null;
  },
  async create(colName: string, data: any) {
    const docRef = await addDoc(collection(db, colName), {
      ...clean(data),
      created_at: serverTimestamp()
    });
    return docRef.id;
  },
  async update(colName: string, id: string, data: any) {
    const docRef = doc(db, colName, id);
    await updateDoc(docRef, clean(data));
  },
  async delete(colName: string, id: string) {
    await deleteDoc(doc(db, colName, id));
  },
  async query(colName: string, field: string, op: any, value: any) {
    const q = query(collection(db, colName), where(field, op, value));
    const snapshot = await getDocs(q);
    const results = snapshot.docs.map(toObj);
    return results.sort((a: any, b: any) => {
      const getVal = (x: any) => {
        if (!x) return 0;
        if (x && typeof x === 'object' && x.seconds !== undefined) {
          return x.seconds * 1000 + (x.nanoseconds || 0) / 1000000;
        }
        if (x && typeof x.toDate === 'function') {
          return x.toDate().getTime();
        }
        if (typeof x === 'string') {
          return new Date(x).getTime();
        }
        return 0;
      };
      const timeA = getVal(a.created_at || a.createdAt);
      const timeB = getVal(b.created_at || b.createdAt);
      return timeB - timeA;
    });
  },
  async setWithId(colName: string, id: string, data: any) {
    const docRef = doc(db, colName, id);
    await setDoc(docRef, clean(data));
  }
};

export const quotesService = {
  async getAll() {
    const q = query(collection(db, "quotes"), orderBy("created_at", "desc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(toObj);
  },
  async create(data: any) {
    const docRef = await addDoc(collection(db, "quotes"), {
      ...clean(data),
      created_at: serverTimestamp()
    });
    return docRef.id;
  },
  async delete(id: string) {
    await deleteDoc(doc(db, "quotes", id));
  }
};
