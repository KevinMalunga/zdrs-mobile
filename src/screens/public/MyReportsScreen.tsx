
import React from 'react';
import { View, Text, ScrollView, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../constants/colors';
import { S } from '../../constants/styles';
import { StatusBadge, DeviceIconText, EmptyState } from '../../components/ui/index';

function fmtDT(d: any) {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function MyReportsScreen({ navigation, myReports, notifications }: any) {
  return (
    <SafeAreaView style={S.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <View style={S.topBar}>
        <Text style={{ fontWeight: '800', color: C.text, fontSize: 16 }}>My Reports</Text>
        <Text style={[S.muted, { fontSize: 12, marginLeft: 'auto' }]}>{myReports.length} filed</Text>
      </View>
      <ScrollView contentContainerStyle={S.scrollContent}>
        {myReports.length === 0 ? (
          <EmptyState icon="document-text-outline" title="No reports yet" message="When you report a stolen device, it will appear here with a tracking reference ID."
            actionLabel="Report a Stolen Device" onAction={() => navigation.navigate('Report')} />
        ) : (
          myReports.map((r: any) => {
            const notif = notifications?.find((n: any) => n.reportId === r.id);
            return (
              <View key={r.id} style={[S.card, r.status === 'Owner Notified' && { borderColor: `${C.info}50` }]}>
                {r.status === 'Owner Notified' && (
                  <View style={{ backgroundColor: C.infoDim, borderRadius: 7, padding: 10, marginBottom: 12, flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="mail" size={16} color={C.info} style={{ marginRight: 8 }} />
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: C.info, fontSize: 12, fontWeight: '700' }}>Notification sent to your phone and email</Text>
                      {notif && <Text style={{ color: C.muted, fontSize: 11, marginTop: 2 }}>Visit {notif.station} Police Station with your NRC and proof of ownership</Text>}
                    </View>
                  </View>
                )}
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                    <DeviceIconText type={r.deviceType} />
                    <View>
                      <Text style={{ fontWeight: '700', color: C.text, fontSize: 14 }}>{r.brand} {r.model}</Text>
                      <Text style={{ color: C.muted, fontSize: 12 }}>{r.deviceType} · {r.color}</Text>
                    </View>
                  </View>
                  <StatusBadge status={r.status} />
                </View>
                <View style={{ flexDirection: 'row', marginBottom: 8 }}>
                  {[['ID', r.id], ['IMEI', r.imei || 'N/A'], ['SERIAL', r.serial || 'N/A'], ['FILED', fmtDT(r.createdAt)]].map(([l, v]) => (
                    <View key={l} style={{ flex: 1 }}>
                      <Text style={{ fontSize: 8, color: C.muted, letterSpacing: 1, fontWeight: '600' }}>{l}</Text>
                      <Text style={[S.mono, { fontSize: 10, color: C.copper, marginTop: 2 }]} numberOfLines={1}>{v}</Text>
                    </View>
                  ))}
                </View>
                <View style={S.divider} />
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Ionicons name="location-outline" size={12} color={C.muted} />
                  <Text style={{ color: C.muted, fontSize: 12 }}>{r.locationLost} · {r.incidentType}</Text>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
