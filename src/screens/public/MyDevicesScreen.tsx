
import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StatusBar, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../constants/colors';
import { S } from '../../constants/styles';
import { Button, DeviceIconText, EmptyState, ScreenHeader, Badge } from '../../components/ui/index';

const SC: any = {
  Safe:      { color: C.ok,   bg: C.okDim,   border: `${C.ok}40`   },
  Stolen:    { color: C.err,  bg: C.errDim,  border: `${C.err}40`  },
  Recovered: { color: C.info, bg: C.infoDim, border: `${C.info}40` },
};

function fmtDate(d: any) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function MyDevicesScreen({ navigation, registeredDevices, myReports, notifications, onMarkStolen, onGoRegister }: any) {
  const [sel, setSel] = useState<any>(null);

  const reportFor = (d: any) => myReports?.find((r: any) => r.imei === d.imei || r.serial === d.serial);
  const notifFor  = (d: any) => { const r = reportFor(d); return r ? notifications?.find((n: any) => n.reportId === r.id) : null; };

  const safe      = registeredDevices.filter((d: any) => d.status === 'Safe');
  const stolen    = registeredDevices.filter((d: any) => d.status === 'Stolen');
  const recovered = registeredDevices.filter((d: any) => d.status === 'Recovered');

  if (sel) {
    const r = reportFor(sel); const notif = notifFor(sel); const sc = SC[sel.status] || SC.Safe;
    return (
      <SafeAreaView style={S.safe}>
        <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
        <ScreenHeader title={`${sel.brand} ${sel.model}`} onBack={() => setSel(null)}
          right={<Badge label={sel.status} color={sc.color} bg={sc.bg} />} />
        <ScrollView contentContainerStyle={S.scrollContent}>
          {sel.status === 'Safe' && (
            <View style={{ backgroundColor: C.okDim, borderWidth: 1, borderColor: `${C.ok}40`, borderRadius: 10, padding: 14, marginBottom: 14 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                <Ionicons name="checkmark-circle" size={14} color={C.ok} />
                <Text style={{ color: C.ok, fontWeight: '700', fontSize: 13 }}>This device is registered and safe</Text>
              </View>
              <Text style={{ color: C.muted, fontSize: 12.5, marginBottom: 12 }}>If stolen, tap "Mark as Stolen" to file a report instantly with pre-filled device details.</Text>
              <Button title="Mark as Stolen" danger onPress={() => {
                Alert.alert('Mark as Stolen', `Report ${sel.brand} ${sel.model} as stolen?`, [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Yes, Report Stolen', style: 'destructive', onPress: () => { onMarkStolen(sel); setSel(null); } },
                ]);
              }} full />
            </View>
          )}
          {sel.status === 'Stolen' && r && (
            <View style={{ backgroundColor: C.errDim, borderWidth: 1, borderColor: `${C.err}40`, borderRadius: 10, padding: 14, marginBottom: 14 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                <Ionicons name="warning-outline" size={14} color={C.err} />
                <Text style={{ color: C.err, fontWeight: '700', fontSize: 13 }}>Reported Stolen</Text>
              </View>
              <View style={{ flexDirection: 'row', gap: 20 }}>
                {[['REPORT ID', r.id], ['FILED', fmtDate(r.createdAt)], ['STATUS', r.status]].map(([l, v]) => (
                  <View key={l}>
                    <Text style={{ fontSize: 8, color: C.muted, letterSpacing: 1, fontWeight: '600', marginBottom: 2 }}>{l}</Text>
                    <Text style={[S.mono, { fontSize: 10, color: C.copper }]}>{v}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
          {notif && (
            <View style={{ backgroundColor: C.infoDim, borderWidth: 1, borderColor: `${C.info}40`, borderRadius: 10, padding: 14, marginBottom: 14, flexDirection: 'row', alignItems: 'flex-start' }}>
              <Ionicons name="mail" size={16} color={C.info} style={{ marginRight: 8, marginTop: 2 }} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: C.info, fontWeight: '700', fontSize: 13, marginBottom: 4 }}>Device recovered — notification received</Text>
                <Text style={{ color: C.muted, fontSize: 12.5 }}>Visit {notif.station} Police Station with your NRC and proof of ownership.</Text>
              </View>
            </View>
          )}
          <View style={S.card}>
            <Text style={[S.sectionHd, { marginBottom: 12 }]}>DEVICE DETAILS</Text>
            {[
              ['Device ID',      sel.id,                        true],
              ['Device Type',    sel.deviceType,                false],
              ['Brand',          sel.brand,                     false],
              ['Model',          sel.model,                     false],
              ['Color',          sel.color,                     false],
              ['IMEI',           sel.imei,                      true],
              ['Serial Number',  sel.serial,                    true],
              ['Date Registered',fmtDate(sel.registeredAt),     true],
              ['Notes',          sel.notes || '—',              false],
            ].map(([l, v, m]) => (
              <View key={l as string} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.dim }}>
                <Text style={{ color: C.muted, fontSize: 12 }}>{l as string}</Text>
                <Text style={[{ color: C.text, fontSize: 12.5, maxWidth: 200, textAlign: 'right' }, (m as boolean) && S.mono]}>{v as string}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={S.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <ScreenHeader title="My Devices" subtitle={`${registeredDevices.length} registered`}
        right={<TouchableOpacity onPress={onGoRegister}><Text style={{ color: C.copper, fontSize: 13, fontWeight: '700' }}>+ Register</Text></TouchableOpacity>} />
      <ScrollView contentContainerStyle={S.scrollContent}>
        {registeredDevices.length === 0 ? (
          <EmptyState icon="phone-portrait-outline" title="No devices registered yet" message="Register your devices now. If they're stolen, you can report them instantly with one tap." actionLabel="Register Your First Device" onAction={onGoRegister} />
        ) : (
          <>
            {safe.length > 0 && (
              <>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginBottom: 10 }}>
                  <Ionicons name="checkmark-circle" size={12} color={C.ok} />
                  <Text style={[S.sectionHd, { color: C.ok, marginBottom: 0 }]}>SAFE — {safe.length} DEVICE{safe.length > 1 ? 'S' : ''}</Text>
                </View>
                {safe.map((d: any) => <DevCard key={d.id} device={d} onView={() => setSel(d)} onMarkStolen={() => {
                  Alert.alert('Mark as Stolen', `Report ${d.brand} ${d.model} as stolen?`, [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Yes, Report Stolen', style: 'destructive', onPress: () => onMarkStolen(d) },
                  ]);
                }} />)}
              </>
            )}
            {stolen.length > 0 && (
              <>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8, marginBottom: 10 }}>
                  <Ionicons name="warning-outline" size={12} color={C.err} />
                  <Text style={[S.sectionHd, { color: C.err, marginBottom: 0 }]}>STOLEN — {stolen.length} DEVICE{stolen.length > 1 ? 'S' : ''}</Text>
                </View>
                {stolen.map((d: any) => { const r = reportFor(d); return <DevCard key={d.id} device={d} report={r} onView={() => setSel(d)} />; })}
              </>
            )}
            {recovered.length > 0 && (
              <>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 8, marginBottom: 10 }}>
                  <Ionicons name="checkmark-circle-outline" size={12} color={C.info} />
                  <Text style={[S.sectionHd, { color: C.info, marginBottom: 0 }]}>RECOVERED — {recovered.length} DEVICE{recovered.length > 1 ? 'S' : ''}</Text>
                </View>
                {recovered.map((d: any) => <DevCard key={d.id} device={d} onView={() => setSel(d)} />)}
              </>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function DevCard({ device: d, report, onView, onMarkStolen }: any) {
  const sc = SC[d.status] || SC.Safe;
  return (
    <View style={[S.card, { borderColor: sc.border, marginBottom: 10 }]}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ width: 38, height: 38, borderRadius: 9, backgroundColor: sc.bg, borderWidth: 1, borderColor: sc.border, alignItems: 'center', justifyContent: 'center' }}>
            <DeviceIconText type={d.deviceType} />
          </View>
          <View>
            <Text style={{ fontWeight: '700', color: C.text, fontSize: 14 }}>{d.brand} {d.model}</Text>
            <Text style={{ color: C.muted, fontSize: 12 }}>{d.deviceType} · {d.color}</Text>
          </View>
        </View>
        <Badge label={d.status} color={sc.color} bg={sc.bg} />
      </View>
      <View style={{ flexDirection: 'row', marginBottom: 10 }}>
        {[['IMEI', d.imei], ['SERIAL', d.serial], ['REGISTERED', new Date(d.registeredAt || Date.now()).toLocaleDateString('en-GB')]].map(([l, v]) => (
          <View key={l} style={{ flex: 1 }}>
            <Text style={{ fontSize: 8, color: C.muted, letterSpacing: 1, fontWeight: '600', marginBottom: 2 }}>{l}</Text>
            <Text style={[S.mono, { fontSize: 9.5, color: C.copper }]} numberOfLines={1}>{v}</Text>
          </View>
        ))}
      </View>
      {report && <Text style={{ color: C.muted, fontSize: 11, marginBottom: 8 }}>Report: <Text style={{ color: C.copper }}>{report.id}</Text> · <Text style={{ color: C.warn }}>{report.status}</Text></Text>}
      <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'flex-end' }}>
        {d.status === 'Safe' && onMarkStolen && <Button title="Mark as Stolen" danger small onPress={onMarkStolen} />}
        <Button title="View Details →" secondary small onPress={onView} />
      </View>
    </View>
  );
}
