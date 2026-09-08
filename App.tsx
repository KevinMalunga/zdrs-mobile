
import React, { useState, useEffect, useCallback } from 'react';
import { Alert, View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  initFirebaseApp,
  subscribeAuthState,
  loginUser,
  registerUser,
  getCurrentUser,
  logoutUser,
  listReports,
  createReport,
  listDevices,
  registerDevice,
  markDeviceStatus,
  listRecovered,
  createRecovery,
  listMatches,
  confirmMatch,
  rejectMatch,
  sendNotification,
  listNotifications,
  listStations,
  getAnalyticsSummary,
  getAuditLog,
  ensureMatchDoc,
} from './src/services/firebase';
import { initFirebase, listenToMatches, listenToNotifications, listenToLiveReports } from './src/services/firebaseClient';
import RootNavigator from './src/navigation/index';

function LoadingScreen() {
  return (
    <View style={styles.loading}>
      <ActivityIndicator size="large" color="#B87333" />
      <Text style={styles.loadingText}>Loading ZDRS...</Text>
    </View>
  );
}

export default function App() {
  const [isLoggedIn,        setIsLoggedIn]        = useState(false);
  const [currentUser,       setCurrentUser]       = useState<any>(null);
  const [userRole,          setUserRole]           = useState<string | null>(null);
  const [appLoading,        setAppLoading]        = useState(true);
  const [stolenReports,     setStolenReports]     = useState<any[]>([]);
  const [recoveredDevices,  setRecoveredDevices]  = useState<any[]>([]);
  const [registeredDevices, setRegisteredDevices] = useState<any[]>([]);
  const [allMatches,        setAllMatches]        = useState<any[]>([]);
  const [notifications,     setNotifications]     = useState<any[]>([]);
  const [notifSending,      setNotifSending]      = useState<Record<string,string>>({});
  const [prefillDevice,     setPrefillDevice]     = useState<any>(null);
  const [stations,          setStations]          = useState<any[]>([]);
  const [auditLog,          setAuditLog]          = useState<any[]>([]);
  const [analyticsTotals,   setAnalyticsTotals]   = useState<any>(null);

  // Firebase Auth state persistence via onAuthStateChanged
  useEffect(() => {
    const ready = initFirebaseApp();
    if (!ready) {
      setAppLoading(false);
      return;
    }

    const unsub = subscribeAuthState(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const u = await getCurrentUser();
          if (u) {
            setCurrentUser(u);
            setUserRole(u.role);
            setIsLoggedIn(true);
            await loadDashboardData(u);
          }
        } catch (err: any) {
          console.error('[AuthState]', err.message);
        }
      } else {
        setCurrentUser(null);
        setUserRole(null);
        setIsLoggedIn(false);
      }
      setAppLoading(false);
    });

    return () => unsub();
  }, []);

  useEffect(() => {
    if (!currentUser || currentUser.role !== 'public') return;
    const recovered = stolenReports.filter(r =>
      r.status === 'Matched' || r.status === 'Owner Notified'
    );
    if (!recovered.length) return;
    setRegisteredDevices(prev => prev.map(d => {
      const hit = recovered.find(r =>
        (r.imei && r.imei === d.imei) || (r.serial && r.serial === d.serial)
      );
      return hit && d.status !== 'Recovered' ? { ...d, status: 'Recovered' } : d;
    }));
  }, [stolenReports, currentUser]);

  const loadDashboardData = useCallback(async (user: any) => {
    try {
      const role = user.role;
      if (role === 'public') {
        const [rpts, devs] = await Promise.all([
          listReports(user.id),
          listDevices(user.id),
        ]);
        setStolenReports(rpts);
        setRegisteredDevices(devs);
      } else if (role === 'admin') {
        const [rpts, recs, devs, matchList, notifList, stList, analytics, audit] = await Promise.all([
          listReports(),
          listRecovered(),
          listDevices(),
          listMatches(),
          listNotifications(),
          listStations(),
          getAnalyticsSummary(),
          getAuditLog(),
        ]);
        setStolenReports(rpts);
        setRecoveredDevices(recs);
        setRegisteredDevices(devs);
        setAllMatches(matchList);
        setNotifications(notifList);
        setStations(stList);
        setAuditLog(audit);
        setAnalyticsTotals(analytics.totals || null);
      } else {
        const [rpts, recs, devs, matchList, notifList] = await Promise.all([
          listReports(),
          listRecovered(),
          listDevices(),
          listMatches(),
          listNotifications(),
        ]);
        setStolenReports(rpts);
        setRecoveredDevices(recs);
        setRegisteredDevices(devs);
        setAllMatches(matchList);
        setNotifications(notifList);
      }
    } catch (e: any) {
      console.error('[loadDashboardData]', e.message);
      Alert.alert('Error', 'Failed to load data. Please try again.');
    }
  }, []);

  // Real-time Firestore listeners
  useEffect(() => {
    if (!isLoggedIn || !currentUser) return;
    const firebaseReady = initFirebase();
    if (!firebaseReady) return;

    const unsubs = [
      listenToMatches(liveMatches => {
        setAllMatches(prev => {
          const updated = prev.map(m => {
            const live = liveMatches.find((lm: any) => lm.id === m.id);
            return live ? { ...m, status: live.status } : m;
          });
          const existingIds = new Set(prev.map(m => m.id));
          const brandNew = liveMatches.filter((lm: any) => !existingIds.has(lm.id));
          return brandNew.length ? [...brandNew, ...updated] : updated;
        });

        const confirmedReportIds = liveMatches
          .filter((m: any) => m.status === 'Confirmed' && m.reportId)
          .map((m: any) => m.reportId);
        if (confirmedReportIds.length > 0) {
          setStolenReports(prev => prev.map(r =>
            confirmedReportIds.includes(r.id) && r.status === 'Reported'
              ? { ...r, status: 'Matched' } : r
          ));
        }
      }),

      listenToNotifications(liveNotifs => {
        setNotifications(prev => {
          const existingIds = new Set(prev.map((n: any) => n.id));
          const newOnes = liveNotifs.filter((n: any) => !existingIds.has(n.id));
          return newOnes.length ? [...newOnes, ...prev] : prev;
        });
        const notifiedReportIds = liveNotifs.filter((n: any) => n.reportId).map((n: any) => n.reportId);
        if (notifiedReportIds.length > 0) {
          setStolenReports(prev => prev.map(r =>
            notifiedReportIds.includes(r.id) ? { ...r, status: 'Owner Notified' } : r
          ));
        }
      }),

      listenToLiveReports(liveReports => {
        setStolenReports(prev => prev.map(r => {
          const live = liveReports.find((lr: any) => lr.id === r.id);
          return live && live.status !== r.status ? { ...r, status: live.status } : r;
        }));
      }),
    ];

    return () => unsubs.forEach(u => u());
  }, [isLoggedIn, currentUser]);

  const handleLogin = async (token: string, user: any) => {
    // token param kept for navigation compatibility but Firebase manages auth state
    setCurrentUser(user);
    setUserRole(user.role);
    setIsLoggedIn(true);
    await loadDashboardData(user);
  };

  const handleRegister = async (token: string, user: any) => {
    setCurrentUser(user);
    setUserRole(user.role);
    setIsLoggedIn(true);
    setStolenReports([]);
    setRegisteredDevices([]);
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (e: any) {
      console.error('[Logout]', e.message);
    }
    setCurrentUser(null); setUserRole(null); setIsLoggedIn(false);
    setStolenReports([]); setRecoveredDevices([]);
    setRegisteredDevices([]); setAllMatches([]);
    setNotifications([]); setNotifSending({}); setPrefillDevice(null);
    setStations([]); setAuditLog([]); setAnalyticsTotals(null);
  };

  const handleAddDevice = (device: any) => {
    setRegisteredDevices(p => [device, ...p]);
  };

  const handleMarkStolen = async (deviceId: string) => {
    try {
      const device = await markDeviceStatus(deviceId, 'Stolen');
      setRegisteredDevices(p => p.map(d => d.id === deviceId ? device : d));
      setPrefillDevice(device);
    } catch (e: any) {
      Alert.alert('Error', 'Failed to mark device as stolen: ' + e.message);
    }
  };

  const handleAddReport = async (formData: any) => {
    try {
      const report = await createReport(formData, currentUser);
      setStolenReports(p => [report, ...p]);
      setPrefillDevice(null);
      // Refresh matches
      const freshMatches = await listMatches();
      setAllMatches(freshMatches);
    } catch (e: any) {
      Alert.alert('Error', 'Failed to submit report: ' + e.message);
      throw e;
    }
  };

  const handleReportOnBehalf = async (formData: any) => {
    try {
      const report = await createReport(formData, {
        id: currentUser.id,
        name: formData.ownerName,
        phone: formData.ownerPhone,
        email: formData.ownerEmail || '',
      });
      setStolenReports(p => [report, ...p]);
      const freshMatches = await listMatches();
      setAllMatches(freshMatches);
    } catch (e: any) {
      Alert.alert('Error', 'Failed to file report: ' + e.message);
      throw e;
    }
  };

  const handleAddRecovery = async (formData: any) => {
    try {
      const recovery = await createRecovery(formData, currentUser);
      setRecoveredDevices(p => [recovery, ...p]);
      const freshMatches = await listMatches();
      setAllMatches(freshMatches);
    } catch (e: any) {
      Alert.alert('Error', 'Failed to log recovery: ' + e.message);
      throw e;
    }
  };

  const handleConfirmMatch = async (computedId: string, reportId: string, recId: string, matchType?: string, confidence?: number, imei?: string) => {
    // Optimistic: update UI immediately
    setAllMatches(p => {
      const key = `${recId}::${reportId}`;
      const exists = p.some(m => m.id === key || (m.reportId === reportId && m.recoveredId === recId));
      if (exists) return p.map(m => (m.id === key || (m.reportId === reportId && m.recoveredId === recId))
        ? { ...m, status: 'Confirmed', verifiedBy: currentUser?.name, verifiedAt: new Date().toISOString() } : m);
      return [...p, { id: key, reportId, recoveredId: recId, matchType, confidence, imei, status: 'Confirmed', verifiedBy: currentUser?.name, verifiedAt: new Date().toISOString() }];
    });
    setStolenReports(p    => p.map(r => r.id === reportId ? { ...r, status: 'Matched' }  : r));
    setRecoveredDevices(p => p.map(r => r.id === recId    ? { ...r, status: 'Matched' }  : r));

    try {
      const fsId = await ensureMatchDoc(reportId, recId, matchType || 'IMEI', confidence || 0, imei);
      const match = await confirmMatch(fsId, currentUser);
      // Sync real Firestore data
      setAllMatches(p => p.map(m => (m.reportId === reportId && m.recoveredId === recId) ? { ...m, ...match, id: fsId } : m));
    } catch (e: any) {
      // Revert on failure
      setAllMatches(p => p.map(m => (m.reportId === reportId && m.recoveredId === recId) ? { ...m, status: 'Pending', verifiedBy: null, verifiedAt: null } : m));
      setStolenReports(p    => p.map(r => r.id === reportId ? { ...r, status: 'Reported' } : r));
      setRecoveredDevices(p => p.map(r => r.id === recId    ? { ...r, status: 'Logged' }   : r));
      Alert.alert('Error', 'Failed to confirm match: ' + e.message);
    }
  };

  const handleRejectMatch = async (computedId: string, reportId?: string, recId?: string, matchType?: string, confidence?: number, imei?: string) => {
    // Optimistic: update UI immediately
    const key = recId && reportId ? `${recId}::${reportId}` : computedId;
    setAllMatches(p => {
      const exists = p.some(m => m.id === key || (reportId && recId && m.reportId === reportId && m.recoveredId === recId));
      if (exists) return p.map(m => (m.id === key || (reportId && recId && m.reportId === reportId && m.recoveredId === recId))
        ? { ...m, status: 'Rejected', verifiedBy: currentUser?.name, verifiedAt: new Date().toISOString() } : m);
      return [...p, { id: key, reportId, recoveredId: recId, matchType, confidence, imei, status: 'Rejected', verifiedBy: currentUser?.name, verifiedAt: new Date().toISOString() }];
    });

    try {
      const fsId = reportId && recId
        ? await ensureMatchDoc(reportId, recId, matchType || 'IMEI', confidence || 0, imei)
        : computedId;
      const match = await rejectMatch(fsId, currentUser);
      setAllMatches(p => p.map(m => (m.id === key || m.id === fsId) ? { ...m, ...match, id: fsId } : m));
    } catch (e: any) {
      // Revert
      setAllMatches(p => p.map(m => (m.id === key) ? { ...m, status: 'Pending', verifiedBy: null, verifiedAt: null } : m));
      Alert.alert('Error', 'Failed to reject match: ' + e.message);
    }
  };

  const handleSendNotification = async (computedId: string, reportId?: string, recId?: string, matchType?: string, confidence?: number, imei?: string) => {
    setNotifSending(p => ({ ...p, [computedId]: 'email' }));
    try {
      const fsId = reportId && recId
        ? await ensureMatchDoc(reportId, recId, matchType || 'IMEI', confidence || 0, imei)
        : computedId;
      const notification = await sendNotification(fsId, currentUser);
      setNotifications(p => [notification, ...p]);
      setStolenReports(p => p.map(r =>
        r.id === notification.reportId ? { ...r, status: 'Owner Notified' } : r
      ));
    } catch (e: any) {
      Alert.alert('Error', 'Failed to send notification: ' + e.message);
    } finally {
      setNotifSending(p => { const n = { ...p }; delete n[computedId]; return n; });
    }
  };

  if (appLoading) return <LoadingScreen />;

  return (
    <SafeAreaProvider>
    <RootNavigator
      isLoggedIn={isLoggedIn}
      userRole={userRole}
      currentUser={currentUser}
      users={[]}
      stolenReports={stolenReports}
      recoveredDevices={recoveredDevices}
      registeredDevices={registeredDevices}
      allMatches={allMatches}
      notifications={notifications}
      notifSending={notifSending}
      stations={stations}
      auditLog={auditLog}
      analyticsTotals={analyticsTotals}
      prefillDevice={prefillDevice}
      onLogin={handleLogin}
      onRegister={handleRegister}
      onLogout={handleLogout}
      onAddReport={handleAddReport}
      onAddRecovery={handleAddRecovery}
      onReportOnBehalf={handleReportOnBehalf}
      onAddDevice={handleAddDevice}
      onMarkStolen={handleMarkStolen}
      onClearPrefill={() => setPrefillDevice(null)}
      onConfirmMatch={handleConfirmMatch}
      onRejectMatch={handleRejectMatch}
      onSendNotification={handleSendNotification}
    />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    backgroundColor: '#FAFAFA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
});
