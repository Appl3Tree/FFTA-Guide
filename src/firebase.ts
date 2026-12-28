import { initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, type Auth } from "firebase/auth";
import {
  doc,
  getFirestore,
  type DocumentReference,
  type Firestore,
} from "firebase/firestore";

const env = import.meta.env;

const trimmedEnv = (value: string | undefined): string => value?.trim() ?? "";
const measurementId = trimmedEnv(env.VITE_FIREBASE_MEASUREMENT_ID);

const firebaseConfig = {
  apiKey: trimmedEnv(env.VITE_FIREBASE_API_KEY),
  authDomain: trimmedEnv(env.VITE_FIREBASE_AUTH_DOMAIN),
  projectId: trimmedEnv(env.VITE_FIREBASE_PROJECT_ID),
  storageBucket: trimmedEnv(env.VITE_FIREBASE_STORAGE_BUCKET),
  messagingSenderId: trimmedEnv(env.VITE_FIREBASE_MESSAGING_SENDER_ID),
  appId: trimmedEnv(env.VITE_FIREBASE_APP_ID),
  ...(measurementId ? { measurementId } : {}),
};

export const GUIDE_SLUG = env.VITE_GUIDE_SLUG?.trim() || "ffta";

const hasFirebaseConfig =
  !!firebaseConfig.apiKey &&
  !!firebaseConfig.authDomain &&
  !!firebaseConfig.projectId &&
  !!firebaseConfig.storageBucket &&
  !!firebaseConfig.messagingSenderId &&
  !!firebaseConfig.appId &&
  /^[a-z0-9-]+$/.test(GUIDE_SLUG);

export const firebaseEnabled = hasFirebaseConfig;

let app: FirebaseApp | null = null;

if (firebaseEnabled) {
  app = initializeApp(firebaseConfig);
}

export const auth: Auth | null = app ? getAuth(app) : null;
export const db: Firestore | null = app ? getFirestore(app) : null;
export const googleProvider: GoogleAuthProvider | null = app
  ? new GoogleAuthProvider()
  : null;

export function guideDocRef(uid: string): DocumentReference {
  if (!db) {
    throw new Error("Firebase is not configured.");
  }
  return doc(db, "users", uid, "guides", GUIDE_SLUG);
}
