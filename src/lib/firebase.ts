import { initializeApp, FirebaseApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, User, Auth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer, Firestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Detect if config has placeholders
const isPlaceholder = (val: string) => !val || val.includes('remixed-') || val === 'MY_API_KEY';
const isConfigInvalid = isPlaceholder(firebaseConfig.apiKey) || isPlaceholder(firebaseConfig.projectId);

let app: FirebaseApp | undefined;
let db: any;
let auth: any;
let isMock = false;

try {
  if (isConfigInvalid) {
    throw new Error("Invalid Firebase Configuration detected.");
  }
  app = initializeApp(firebaseConfig);
  db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
  auth = getAuth(app);
} catch (e) {
  console.warn("Firebase initialization failed, falling back to mock services.", e);
  isMock = true;
  // Minimal mock for DB and Auth to prevent crashes
  db = {}; 
  auth = {
    currentUser: null,
    signOut: async () => {
      auth.currentUser = null;
      try {
        localStorage.removeItem('fittgenz_mock_user');
      } catch {
        // ignore storage errors
      }
      window.dispatchEvent(new Event('auth-state-changed'));
    }
  };
}

export { db, auth };
export const googleProvider = !isMock ? new GoogleAuthProvider() : null;

// Mock Auth Listener
export const mockOnAuthStateChanged = (cb: (user: any) => void) => {
  const check = () => {
    try {
      const saved = localStorage.getItem('fittgenz_mock_user');
      cb(saved ? JSON.parse(saved) : null);
    } catch {
      cb(null);
    }
  };
  window.addEventListener('auth-state-changed', check);
  check();
  return () => window.removeEventListener('auth-state-changed', check);
};

export const onAuthStateChangeWrapper = (cb: (user: User | null) => void) => {
  if (isMock) {
    return mockOnAuthStateChanged(cb);
  }
  return onAuthStateChanged(auth as Auth, cb);
};

// Validation connection to Firestore
async function testConnection() {
  if (isMock) return;
  try {
    const docRef = doc(db as Firestore, 'test', 'connection');
    await getDocFromServer(docRef);
  } catch (error: any) {
    const errMsg = error?.message || String(error || "");
    if (errMsg.includes('api-key-not-valid')) {
       console.warn("Firebase API Key is invalid. The app will feature limited functionality.");
    } else {
       console.warn("Firestore connection test status:", errMsg);
    }
  }
}
testConnection().catch(e => {
  console.warn("Connection test promise rejected:", e);
});

export const signInWithGoogle = async () => {
  if (isMock) {
    const mockUser = {
       uid: 'mock-user-id',
       displayName: 'Demo User',
       email: 'demo@fittgenz.app',
       photoURL: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop',
       emailVerified: true
    };
    localStorage.setItem('fittgenz_mock_user', JSON.stringify(mockUser));
    auth.currentUser = mockUser;
    window.dispatchEvent(new Event('auth-state-changed'));
    return { user: mockUser };
  }
  return signInWithPopup(auth as Auth, googleProvider as GoogleAuthProvider);
};

export const signOut = () => auth.signOut();
