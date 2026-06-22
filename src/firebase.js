// firebase.js — Firebase config + useFirestoreState hook + emulator setup
import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator, doc, setDoc, onSnapshot } from 'firebase/firestore';
import { useState, useEffect, useRef } from 'react';

const firebaseConfig = {
  apiKey: "AIzaSyDTVdbyItatui9P38yb3shuxr7s5cdgnMg",
  authDomain: "studentadm-708a8.firebaseapp.com",
  projectId: "studentadm-708a8",
  storageBucket: "studentadm-708a8.firebasestorage.app",
  messagingSenderId: "727268378052",
  appId: "1:727268378052:web:293d8b99090be79b111091",
  measurementId: "G-DL7P5KM6",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Services
export const auth = getAuth(app);
export const db = getFirestore(app);

// Connect to Emulators only when running locally
if (window.location.hostname === "localhost") {
  connectAuthEmulator(auth, "http://localhost:9099");
  connectFirestoreEmulator(db, "localhost", 8080);
}

// ─── Mentor fixed credentials ────────────────────────────────────────────────
export const MENTOR_FIXED_ID       = 'Joel123';
export const MENTOR_FIXED_PASSWORD = 'Passwrd123';
export const MENTOR_AUTH_EMAIL     = 'mentor@studentadm-708a8.com';

// ─── useFirestoreState ───────────────────────────────────────────────────────
export function useFirestoreState(key, defaultValue) {
  const [state, setLocalState] = useState(defaultValue);
  const isRemoteUpdate = useRef(false);

  useEffect(() => {
    const ref = doc(db, 'sharedState', key);
    const unsub = onSnapshot(ref, (snap) => {
      if (snap.exists()) {
        isRemoteUpdate.current = true;
        setLocalState(snap.data().value);
      } else {
        setDoc(ref, { value: defaultValue }).catch(console.error);
      }
    }, (err) => {
      console.warn(`useFirestoreState [${key}] snapshot error:`, err.message);
    });
    return () => unsub();
  }, [key]);

  const setState = (valueOrUpdater) => {
    setLocalState((prev) => {
      const next = typeof valueOrUpdater === 'function'
        ? valueOrUpdater(prev)
        : valueOrUpdater;
      const ref = doc(db, 'sharedState', key);
      setDoc(ref, { value: next }).catch((err) =>
        console.error(`useFirestoreState [${key}] write error:`, err.message)
      );
      return next;
    });
  };

  return [state, setState];
}

export default app;