
import { initializeApp, getApps } from 'firebase/app';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
} from 'firebase/firestore';

// Use require() to get the RN auth bundle — avoids ESM/CJS interop issues
// metro.config.js resolves 'firebase/auth' → @firebase/auth/dist/rn/index.js
const firebaseAuth: any = require('firebase/auth');

const {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
} = firebaseAuth;

type FirebaseUser = any;

const firebaseConfig = {
  apiKey:            'AIzaSyBOJIlGkHqyZN9nmDiwlXTyBodi2Fd9Y1Y',
  authDomain:        'zdrs-8ef2f.firebaseapp.com',
  projectId:         'zdrs-8ef2f',
  storageBucket:     'zdrs-8ef2f.firebasestorage.app',
  messagingSenderId: '484406244162',
  appId:             '1:484406244162:web:313a88e5c12a1f68124edb',
};

let app: any = null;
let auth: any = null;
let db: ReturnType<typeof getFirestore> | null = null;

export function initFirebaseApp(): boolean {
  try {
    app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);

    // Debug: log what the RN auth bundle actually exported
    console.log('[Firebase] Auth module keys:', Object.keys(firebaseAuth).filter(k => k.includes('Auth') || k.includes('Persist') || k === 'getAuth').join(', '));
    console.log('[Firebase] getReactNativePersistence:', typeof getReactNativePersistence);
    console.log('[Firebase] AsyncStorage:', typeof ReactNativeAsyncStorage, ReactNativeAsyncStorage ? 'ok' : 'MISSING');

    try {
      if (typeof getReactNativePersistence === 'function') {
        const persistence = getReactNativePersistence(ReactNativeAsyncStorage);
        console.log('[Firebase] Persistence created:', typeof persistence);
        auth = initializeAuth(app, { persistence });
        console.log('[Firebase] initializeAuth succeeded');
      } else {
        console.warn('[Firebase] getReactNativePersistence not available, using getAuth fallback');
        auth = getAuth(app);
      }
    } catch (initErr: any) {
      console.warn('[Firebase] initializeAuth error:', initErr.message);
      // Hot reload: auth already initialized
      if (initErr.message?.includes('already')) {
        auth = getAuth(app);
        console.log('[Firebase] getAuth fallback succeeded');
      } else {
        throw initErr;
      }
    }

    db = getFirestore(app);
    console.log('[Firebase] Init complete — auth:', !!auth, 'db:', !!db);
    return true;
  } catch (e: any) {
    console.warn('[Firebase] Init failed:', e.message);
    return false;
  }
}

export function getFirebaseAuth() { return auth; }
export function getDb() { return db; }

function tsToStr(v: any): string {
  if (!v) return '';
  if (v.toDate) return v.toDate().toISOString();
  return typeof v === 'string' ? v : '';
}

// ─── Auth ────────────────────────────────────────────────────────────────────

export function subscribeAuthState(callback: (user: FirebaseUser | null) => void): () => void {
  if (!auth) return () => {};
  return onAuthStateChanged(auth, callback);
}

export async function loginUser(identifier: string, password: string, role: string): Promise<any> {
  if (!auth || !db) throw new Error('Firebase not initialized');
  const email = role === 'officer'
    ? `${identifier.toLowerCase().replace(/[^a-z0-9]/g, '')}@zdrs-officers.zm`
    : identifier;
  let cred;
  try {
    cred = await signInWithEmailAndPassword(auth, email, password);
  } catch (e: any) {
    throw new Error(getAuthErrorMessage(e.code, role));
  }
  const userDoc = await getDoc(doc(db, 'users', cred.user.uid));
  if (!userDoc.exists()) throw new Error('Account exists but user profile not found. Contact an administrator.');
  return { id: cred.user.uid, ...userDoc.data() };
}

function getAuthErrorMessage(code: string, role: string): string {
  switch (code) {
    case 'auth/user-not-found':
      return role === 'officer'
        ? 'No officer account found with that badge number.'
        : 'No account found with that email address.';
    case 'auth/wrong-password':
      return 'Incorrect password. Please try again.';
    case 'auth/invalid-credential':
      return role === 'officer'
        ? 'Invalid badge number or password. Please check your credentials.'
        : 'Invalid email or password. The account may not exist or the password is incorrect.';
    case 'auth/invalid-email':
      return 'Invalid email address format.';
    default:
      return 'Login failed. Please check your credentials and try again.';
  }
}

export async function registerUser(formData: any): Promise<any> {
  if (!auth || !db) throw new Error('Firebase not initialized');
  const cred = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
  const uid = cred.user.uid;
  const userProfile = {
    id: uid,
    role: 'public',
    name: formData.name,
    email: formData.email,
    phone: formData.phone || '',
    nrc: formData.nrc || '',
    address: formData.address || '',
    status: 'active',
    createdAt: serverTimestamp(),
  };
  await setDoc(doc(db, 'users', uid), userProfile);
  await addAuditEntry('USER_REGISTERED', uid, { name: formData.name, email: formData.email });
  return { ...userProfile, createdAt: new Date().toISOString() };
}

export async function getCurrentUser(): Promise<any | null> {
  if (!auth?.currentUser || !db) return null;
  const userDoc = await getDoc(doc(db, 'users', auth.currentUser.uid));
  if (!userDoc.exists()) return null;
  return { id: auth.currentUser.uid, ...userDoc.data() };
}

export async function logoutUser(): Promise<void> {
  if (auth) await signOut(auth);
}

// Public users only — officers use synthetic emails that can't receive mail,
// so the reset link is sent to the real email a public user registered with.
export async function resetPassword(email: string): Promise<void> {
  if (!auth) throw new Error('Firebase not initialized');
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (e: any) {
    if (e.code === 'auth/invalid-email') throw new Error('That email address is not valid.');
    // Don't reveal whether an account exists — treat "not found" as success.
    if (e.code === 'auth/user-not-found') return;
    throw new Error('Could not send the reset email. Please try again.');
  }
}

// ─── Reports (stolenReports) ─────────────────────────────────────────────────

// When userId is passed (public users), only that owner's reports are fetched —
// other citizens' reports never reach the device. Officers/admins call with no
// argument and get the full list. The userId query avoids orderBy to sidestep a
// Firestore composite-index requirement; results are sorted in JS instead
// (same approach as listDevices).
export async function listReports(userId?: string): Promise<any[]> {
  if (!db) throw new Error('Firebase not initialized');
  const q = userId
    ? query(collection(db, 'stolenReports'), where('userId', '==', userId))
    : query(collection(db, 'stolenReports'), orderBy('dateReported', 'desc'));
  const snap = await getDocs(q);
  const reports = snap.docs.map(d => {
    const data = d.data();
    return { ...data, id: d.id, createdAt: tsToStr(data.createdAt), updatedAt: tsToStr(data.updatedAt) };
  });
  if (userId) reports.sort((a: any, b: any) => (b.dateReported || '').localeCompare(a.dateReported || ''));
  return reports;
}

export async function createReport(data: any, user: any): Promise<any> {
  if (!db) throw new Error('Firebase not initialized');
  const { id: _rid, ...reportData } = data;
  const report = {
    ...reportData,
    userId: user.id,
    ownerName: user.name,
    ownerPhone: user.phone || '',
    ownerEmail: user.email || '',
    status: 'Reported',
    dateReported: new Date().toISOString().split('T')[0],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const ref = await addDoc(collection(db, 'stolenReports'), report);
  await addAuditEntry('REPORT_CREATED', user.id, { reportId: ref.id, imei: data.imei });
  await runMatchingEngine(ref.id, report);
  return { id: ref.id, ...report, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
}

// ─── Devices (registeredDevices) ─────────────────────────────────────────────

export async function listDevices(userId?: string): Promise<any[]> {
  if (!db) throw new Error('Firebase not initialized');
  const q = userId
    ? query(collection(db, 'registeredDevices'), where('userId', '==', userId))
    : query(collection(db, 'registeredDevices'));
  const snap = await getDocs(q);
  const devices = snap.docs.map(d => {
    const data = d.data();
    return { ...data, id: d.id, deviceId: data.id || d.id };
  });
  devices.sort((a: any, b: any) => (b.dateRegistered || '').localeCompare(a.dateRegistered || ''));
  return devices;
}

export async function registerDevice(data: any, user: any): Promise<any> {
  if (!db) throw new Error('Firebase not initialized');
  const { id: customId, ...rest } = data;
  const device = {
    ...rest,
    deviceId: customId || '',
    userId: user.id,
    ownerName: user.name,
    status: 'Safe',
    dateRegistered: new Date().toISOString().split('T')[0],
    createdAt: serverTimestamp(),
  };
  const ref = await addDoc(collection(db, 'registeredDevices'), device);
  await addAuditEntry('DEVICE_REGISTERED', user.id, { deviceId: ref.id, imei: rest.imei });
  return { id: ref.id, deviceId: customId || ref.id, ...device, createdAt: new Date().toISOString() };
}

export async function markDeviceStatus(deviceId: string, status: string): Promise<any> {
  if (!db) throw new Error('Firebase not initialized');
  if (!auth?.currentUser) throw new Error('Not authenticated');
  const ref = doc(db, 'registeredDevices', deviceId);
  await updateDoc(ref, { status, updatedAt: serverTimestamp() });
  const snap = await getDoc(ref);
  const data = snap.data() as any;
  return { ...data, id: snap.id, deviceId: data.deviceId || snap.id };
}

// ─── Recovered Devices ───────────────────────────────────────────────────────

export async function listRecovered(): Promise<any[]> {
  if (!db) throw new Error('Firebase not initialized');
  const q = query(collection(db, 'recoveredDevices'), orderBy('dateFound', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => {
    const data = d.data();
    return { ...data, id: d.id, createdAt: tsToStr(data.createdAt), updatedAt: tsToStr(data.updatedAt) };
  });
}

export async function createRecovery(data: any, user: any): Promise<any> {
  if (!db) throw new Error('Firebase not initialized');
  const { id: _rid, ...restData } = data;
  const recovery = {
    ...restData,
    recoveryId: _rid || '',
    officerId: user.id,
    officerName: user.name,
    badge: user.badge || '',
    station: user.station || '',
    status: 'Logged',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  const ref = await addDoc(collection(db, 'recoveredDevices'), recovery);
  await addAuditEntry('RECOVERY_LOGGED', user.id, { recoveryId: ref.id, imei: restData.imei });
  await runMatchingEngine(null, null, ref.id, recovery);
  return { id: ref.id, ...recovery, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
}

// ─── Matches ─────────────────────────────────────────────────────────────────

export async function listMatches(): Promise<any[]> {
  if (!db) throw new Error('Firebase not initialized');
  const q = query(collection(db, 'matches'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => {
    const data = d.data();
    return {
      id: d.id, ...data,
      createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : (data.createdAt || ''),
      updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : (data.updatedAt || ''),
    };
  });
}

export async function confirmMatch(matchId: string, user: any): Promise<any> {
  if (!db) throw new Error('Firebase not initialized');
  await updateDoc(doc(db, 'matches', matchId), {
    status: 'Confirmed',
    verifiedBy: user.name,
    verifiedAt: new Date().toISOString(),
    updatedAt: serverTimestamp(),
  });
  const snap = await getDoc(doc(db, 'matches', matchId));
  const match = { id: snap.id, ...snap.data() } as any;
  if (match.reportId) {
    await updateDoc(doc(db, 'stolenReports', match.reportId), { status: 'Matched', updatedAt: serverTimestamp() });
  }
  if (match.recoveredId) {
    await updateDoc(doc(db, 'recoveredDevices', match.recoveredId), { status: 'Matched', updatedAt: serverTimestamp() });
  }
  await addAuditEntry('MATCH_CONFIRMED', user.id, { matchId });
  return match;
}

export async function rejectMatch(matchId: string, user: any): Promise<any> {
  if (!db) throw new Error('Firebase not initialized');
  await updateDoc(doc(db, 'matches', matchId), {
    status: 'Rejected',
    verifiedBy: user.name,
    verifiedAt: new Date().toISOString(),
    updatedAt: serverTimestamp(),
  });
  const snap = await getDoc(doc(db, 'matches', matchId));
  await addAuditEntry('MATCH_REJECTED', user.id, { matchId });
  return { id: snap.id, ...snap.data() };
}

export async function sendNotification(matchId: string, user: any): Promise<any> {
  if (!db) throw new Error('Firebase not initialized');
  const matchSnap = await getDoc(doc(db, 'matches', matchId));
  if (!matchSnap.exists()) throw new Error('Match not found');
  const match = matchSnap.data() as any;

  let reportData: any = null;
  if (match.reportId) {
    const rSnap = await getDoc(doc(db, 'stolenReports', match.reportId));
    if (rSnap.exists()) reportData = rSnap.data();
  }

  let recoveredData: any = null;
  if (match.recoveredId) {
    const recSnap = await getDoc(doc(db, 'recoveredDevices', match.recoveredId));
    if (recSnap.exists()) recoveredData = recSnap.data();
  }

  const ownerName   = reportData?.ownerName || 'Unknown';
  const ownerPhone  = reportData?.ownerPhone || '';
  const ownerEmail  = reportData?.ownerEmail || '';
  const stationName = recoveredData?.station || user.station || '';
  const imei        = match.imei || reportData?.imei || recoveredData?.imei || 'N/A';
  const deviceInfo  = reportData
    ? `${reportData.brand || ''} ${reportData.model || ''}`.trim() || 'your device'
    : 'your device';
  const message     = `Your ${deviceInfo} (IMEI: ${imei}) has been recovered at ${stationName || 'the station'}. Please visit with your ID to collect it.`;

  const notification = {
    matchId,
    reportId: match.reportId || '',
    recoveredId: match.recoveredId || '',
    ownerName,
    ownerPhone,
    ownerEmail,
    method: 'sms+email',
    sentBy: user.name,
    sentAt: serverTimestamp(),
    message,
  };
  const ref = await addDoc(collection(db, 'notifications'), notification);

  if (match.reportId) {
    await updateDoc(doc(db, 'stolenReports', match.reportId), { status: 'Owner Notified', updatedAt: serverTimestamp() });
  }

  await addAuditEntry('NOTIFICATION_SENT', user.id, { matchId, notificationId: ref.id });
  return { id: ref.id, ...notification, sentAt: new Date().toISOString() };
}

export async function listNotifications(): Promise<any[]> {
  if (!db) throw new Error('Firebase not initialized');
  const q = query(collection(db, 'notifications'), orderBy('sentAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => {
    const data = d.data();
    return { ...data, id: d.id, sentAt: tsToStr(data.sentAt) };
  });
}

export async function ensureMatchDoc(
  reportId: string, recoveredId: string, matchType: string, confidence: number, imei?: string,
): Promise<string> {
  if (!db) throw new Error('Firebase not initialized');
  const q = query(collection(db, 'matches'), where('reportId', '==', reportId), where('recoveredId', '==', recoveredId));
  const snap = await getDocs(q);
  if (!snap.empty) return snap.docs[0].id;
  const ref = await addDoc(collection(db, 'matches'), {
    reportId, recoveredId,
    matchType: matchType === 'Exact IMEI' ? 'IMEI' : matchType === 'Exact Serial' ? 'Serial' : matchType || 'IMEI',
    confidence: confidence || 0,
    imei: imei || '',
    status: 'Pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

// ─── Stations ────────────────────────────────────────────────────────────────

export async function listStations(): Promise<any[]> {
  if (!db) throw new Error('Firebase not initialized');
  const snap = await getDocs(collection(db, 'stations'));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

// ─── Analytics ───────────────────────────────────────────────────────────────

export async function getAnalyticsSummary(): Promise<any> {
  if (!db) throw new Error('Firebase not initialized');
  const [reports, recovered, matches, notifs, userSnap] = await Promise.all([
    getDocs(collection(db, 'stolenReports')),
    getDocs(collection(db, 'recoveredDevices')),
    getDocs(collection(db, 'matches')),
    getDocs(collection(db, 'notifications')),
    getDocs(collection(db, 'users')),
  ]);

  const userDocs = userSnap.docs.map(d => d.data());
  const totals = {
    totalReports: reports.size,
    totalRecovered: recovered.size,
    totalMatches: matches.size,
    totalNotifications: notifs.size,
    confirmedMatches: matches.docs.filter(d => d.data().status === 'Confirmed').length,
    recoveryRate: reports.size > 0 ? Math.round((recovered.size / reports.size) * 100) : 0,
    publicUsers: userDocs.filter(u => u.role === 'public').length,
    officers: userDocs.filter(u => u.role === 'officer').length,
    totalUsers: userSnap.size,
  };

  const chartData = buildMonthlyChart(reports.docs, recovered.docs, notifs.docs);

  return { totals, chartData };
}

function buildMonthlyChart(reportDocs: any[], recoveredDocs: any[], notifDocs: any[]) {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const now = new Date();
  const data = [];
  for (let i = 4; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const m = d.getMonth();
    const y = d.getFullYear();
    data.push({
      month: months[m],
      reports: countInMonth(reportDocs, 'dateReported', m, y),
      recovered: countInMonth(recoveredDocs, 'dateFound', m, y),
      notified: countInMonthTs(notifDocs, 'sentAt', m, y),
    });
  }
  return data;
}

function countInMonth(docs: any[], field: string, month: number, year: number): number {
  return docs.filter(d => {
    const val = d.data()[field];
    if (!val) return false;
    const date = typeof val === 'string' ? new Date(val) : val.toDate ? val.toDate() : new Date(val);
    return date.getMonth() === month && date.getFullYear() === year;
  }).length;
}

function countInMonthTs(docs: any[], field: string, month: number, year: number): number {
  return docs.filter(d => {
    const val = d.data()[field];
    if (!val) return false;
    const date = val.toDate ? val.toDate() : new Date(val);
    return date.getMonth() === month && date.getFullYear() === year;
  }).length;
}

// ─── Audit Log ───────────────────────────────────────────────────────────────

export async function getAuditLog(limitCount = 50): Promise<any[]> {
  if (!db) throw new Error('Firebase not initialized');
  const q = query(collection(db, 'auditLog'), orderBy('timestamp', 'desc'), limit(limitCount));
  const [snap, userSnap] = await Promise.all([
    getDocs(q),
    getDocs(collection(db, 'users')),
  ]);

  const userMap: Record<string, string> = {};
  userSnap.forEach(d => { userMap[d.id] = d.data().name || d.data().email || d.id; });

  const ACTION_MAP: Record<string, string> = { REPORT_CREATED: 'REPORT_FILED' };

  return snap.docs.map(d => {
    const raw = d.data();
    const action = ACTION_MAP[raw.action] || raw.action;
    const details = raw.details || {};
    const actor = userMap[raw.userId] || raw.userId || 'System';
    const time = raw.timestamp?.toDate ? raw.timestamp.toDate().toISOString() : (raw.timestamp || new Date().toISOString());

    let desc = action;
    switch (raw.action) {
      case 'USER_REGISTERED':  desc = `New user registered: ${details.name || details.email || ''}`; break;
      case 'OFFICER_CREATED':  desc = `Officer account created: ${details.name || ''}`; break;
      case 'REPORT_FILED':
      case 'REPORT_CREATED':   desc = `Stolen device report filed${details.imei ? ` (IMEI: ${details.imei})` : ''}`; break;
      case 'DEVICE_REGISTERED': desc = `Device registered${details.imei ? ` (IMEI: ${details.imei})` : ''}`; break;
      case 'RECOVERY_LOGGED':  desc = `Recovered device logged${details.imei ? ` (IMEI: ${details.imei})` : ''}`; break;
      case 'MATCH_CONFIRMED':  desc = 'IMEI match confirmed'; break;
      case 'MATCH_REJECTED':   desc = 'IMEI match rejected'; break;
      case 'NOTIFICATION_SENT': desc = 'Notification sent to device owner'; break;
      case 'STATION_ADDED':    desc = `New police station added: ${details.name || ''}`; break;
      case 'USER_DEACTIVATED': desc = 'User account deactivated'; break;
      default: desc = action.replace(/_/g, ' ').toLowerCase();
    }

    const ref = details.reportId || details.recoveryId || details.matchId || details.officerId || details.deviceId || details.notificationId || null;

    return { id: d.id, type: action, actor, desc, ref, time };
  });
}

async function addAuditEntry(action: string, userId: string, details: any = {}): Promise<void> {
  if (!db) return;
  try {
    await addDoc(collection(db, 'auditLog'), {
      action,
      userId,
      details,
      timestamp: serverTimestamp(),
    });
  } catch (e: any) {
    console.warn('[Audit]', e.message);
  }
}

// ─── IMEI Matching Engine ────────────────────────────────────────────────────

async function runMatchingEngine(
  reportId: string | null = null,
  reportData: any = null,
  recoveredId: string | null = null,
  recoveredData: any = null,
): Promise<void> {
  if (!db) return;
  try {
    if (reportId && reportData && reportData.imei) {
      const q = query(collection(db, 'recoveredDevices'), where('imei', '==', reportData.imei));
      const snap = await getDocs(q);
      for (const recDoc of snap.docs) {
        const existing = await getDocs(query(
          collection(db, 'matches'),
          where('reportId', '==', reportId),
          where('recoveredId', '==', recDoc.id)
        ));
        if (existing.empty) {
          await addDoc(collection(db, 'matches'), {
            reportId,
            recoveredId: recDoc.id,
            imei: reportData.imei,
            matchType: 'IMEI',
            confidence: 100,
            status: 'Pending',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
    }

    if (recoveredId && recoveredData && recoveredData.imei && recoveredData.imei !== 'N/A') {
      const q = query(collection(db, 'stolenReports'), where('imei', '==', recoveredData.imei));
      const snap = await getDocs(q);
      for (const rptDoc of snap.docs) {
        const existing = await getDocs(query(
          collection(db, 'matches'),
          where('reportId', '==', rptDoc.id),
          where('recoveredId', '==', recoveredId)
        ));
        if (existing.empty) {
          await addDoc(collection(db, 'matches'), {
            reportId: rptDoc.id,
            recoveredId,
            imei: recoveredData.imei,
            matchType: 'IMEI',
            confidence: 100,
            status: 'Pending',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
    }
  } catch (e: any) {
    console.error('[MatchingEngine]', e.message);
  }
}
