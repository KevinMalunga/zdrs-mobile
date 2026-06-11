
import { initializeApp, getApps } from 'firebase/app';
import {
  getFirestore,
  collection,
  onSnapshot,
  query,
  orderBy,
  limit,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey:            'AIzaSyBOJIlGkHqyZN9nmDiwlXTyBodi2Fd9Y1Y',
  authDomain:        'zdrs-8ef2f.firebaseapp.com',
  projectId:         'zdrs-8ef2f',
  storageBucket:     'zdrs-8ef2f.firebasestorage.app',
  messagingSenderId: '484406244162',
  appId:             '1:484406244162:web:313a88e5c12a1f68124edb',
};

let firestoreDb: ReturnType<typeof getFirestore> | null = null;

export function initFirebase(): boolean {
  try {
    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    firestoreDb = getFirestore(app);
    return true;
  } catch (e: any) {
    console.warn('[Firebase] Init failed:', e.message);
    return false;
  }
}

function db() {
  if (!firestoreDb) throw new Error('Firebase not initialised');
  return firestoreDb;
}

export function listenToMatches(onUpdate: (matches: any[]) => void): () => void {
  try {
    const q = query(collection(db(), 'matches'), orderBy('updatedAt', 'desc'), limit(100));
    return onSnapshot(q,
      snap => onUpdate(snap.docs.map(d => d.data())),
      err  => console.error('[Firebase] matches listener:', err.message),
    );
  } catch (e: any) {
    console.error('[Firebase] listenToMatches setup failed:', e.message);
    return () => {};
  }
}

export function listenToNotifications(onUpdate: (notifs: any[]) => void): () => void {
  try {
    const q = query(collection(db(), 'notifications'), orderBy('sentAt', 'desc'), limit(50));
    return onSnapshot(q,
      snap => onUpdate(snap.docs.map(d => d.data())),
      err  => console.error('[Firebase] notifications listener:', err.message),
    );
  } catch (e: any) {
    console.error('[Firebase] listenToNotifications setup failed:', e.message);
    return () => {};
  }
}

export function listenToLiveReports(onUpdate: (reports: any[]) => void): () => void {
  try {
    const q = query(collection(db(), 'live_reports'), orderBy('updatedAt', 'desc'), limit(200));
    return onSnapshot(q,
      snap => onUpdate(snap.docs.map(d => d.data())),
      err  => console.error('[Firebase] live_reports listener:', err.message),
    );
  } catch (e: any) {
    console.error('[Firebase] listenToLiveReports setup failed:', e.message);
    return () => {};
  }
}
