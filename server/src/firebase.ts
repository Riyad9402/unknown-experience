import admin from 'firebase-admin';

let db: admin.firestore.Firestore | null = null;
let auth: admin.auth.Auth | null = null;

export function initFirebase() {
  if (db) return { db, auth };

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (projectId && clientEmail && privateKey) {
    if (!admin.apps.length) {
      admin.initializeApp({
        credential: admin.credential.cert({ projectId, clientEmail, privateKey }),
      });
    }
    db = admin.firestore();
    auth = admin.auth();
    console.log('[UNKNOWN API] Connected to Firebase Firestore & Auth');
  } else {
    console.log(
      '[UNKNOWN API] Firebase credentials not set — running with in-memory store (configure .env for Firestore persistence).'
    );
  }

  return { db, auth };
}

export function getDb() {
  return db;
}

export function getAuth() {
  return auth;
}
