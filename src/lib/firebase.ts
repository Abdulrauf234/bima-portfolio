import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getFirestore, initializeFirestore, Firestore } from "firebase/firestore";
import { getAuth, Auth } from "firebase/auth";
import { getStorage, FirebaseStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim(),
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim(),
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim(),
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim(),
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID?.trim(),
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID?.trim(),
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    !firebaseConfig.apiKey.startsWith("your_")
);

export function getFirebaseApp(name?: string): FirebaseApp | null {
  if (!isFirebaseConfigured) return null;

  try {
    if (name) {
      return getApps().find((a) => a.name === name) ?? initializeApp(firebaseConfig, name);
    }
    return getApps().some((a) => a.name === "[DEFAULT]") ? getApp() : initializeApp(firebaseConfig);
  } catch (err) {
    console.warn("Firebase app initialization failed:", err);
    return null;
  }
}

export function getFirestoreInstance(appName?: string): Firestore | null {
  const targetApp = getFirebaseApp(appName);
  if (!targetApp) return null;

  try {
    if (!appName) {
      try {
        return initializeFirestore(targetApp, {
          experimentalAutoDetectLongPolling: true,
        });
      } catch {
        return getFirestore(targetApp);
      }
    }
    return getFirestore(targetApp);
  } catch (err) {
    console.warn("Firestore initialization failed:", err);
    return null;
  }
}

export function getStorageInstance(appName?: string): FirebaseStorage | null {
  const targetApp = getFirebaseApp(appName);
  if (!targetApp) return null;

  try {
    return getStorage(targetApp);
  } catch (err) {
    console.warn("Firebase Storage initialization failed:", err);
    return null;
  }
}

function getAuthInstance(): Auth | null {
  const targetApp = getFirebaseApp();
  if (!targetApp) return null;

  try {
    return getAuth(targetApp);
  } catch (err) {
    console.warn("Firebase Auth initialization failed:", err);
    return null;
  }
}

export const db: Firestore | null = getFirestoreInstance();
export const auth: Auth | null = getAuthInstance();
export const storage: FirebaseStorage | null = getStorageInstance();

export async function getFirebaseAuthHeaders(): Promise<Record<string, string>> {
  const currentUser = auth?.currentUser;
  if (!currentUser) {
    throw new Error("Sign in to the admin dashboard before managing website content.");
  }
  return { Authorization: `Bearer ${await currentUser.getIdToken()}` };
}
