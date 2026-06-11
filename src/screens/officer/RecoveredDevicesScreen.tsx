
import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, ScrollView, StatusBar, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../constants/colors';
import { S } from '../../constants/styles';
import { StatusBadge, DeviceIconText, EmptyState, ScreenHeader, DetailRow } from '../../components/ui/index';

function fmtDT(d: any) {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function RecoveredDevicesScreen({ navigation, recoveredDevices, allMatches }: any) {
  const [q, setQ]     = useState('');
  const [sel, setSel] = useState<any>(null);

  const filt = recoveredDevices.filter((r: any) => {
    if (!q) return true;
    const lq = q.toLowerCase();
    return [r.imei, r.serial, r.brand, r.model, r.id, r.caseRef].some((v: any) => v && v.toLowerCase().includes(lq));
  });

  if (sel) {
    const hasMatch = (allMatches || []).some((m: any) =>
      m.recoveredId === sel.id && (m.status === 'Pending' || m.status === 'Confirmed')
    );
    return (
      <SafeAreaView style={S.safe}>
        <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
        <ScreenHeader title={`${sel.brand} ${sel.model}`} subtitle={sel.id} onBack={() => setSel(null)}
          right={<StatusBadge status={sel.status} />} />
        <ScrollView contentContainerStyle={S.scrollContent}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 }}>
            <View style={{ width: 44, height: 44, borderRadius: 10, backgroundColor: C.up, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}>
              <DeviceIconText type={sel.deviceType} />
            </View>
            <View>
              <Text style={{ fontWeight: '800', color: C.text, fontSize: 16 }}>{sel.brand} {sel.model}</Text>
              <Text style={{ color: C.muted, fontSize: 12 }}>{sel.deviceType} · {sel.color}</Text>
            </View>
          </View>

          {hasMatch && (
            <TouchableOpacity onPress={() => navigation.navigate('Matches')}
              style={{ backgroundColor: C.okDim, borderWidth: 1, borderColor: `${C.ok}40`, borderRadius: 10, padding: 12, marginBottom: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Ionicons name="git-compare-outline" size={16} color={C.ok} />
                <Text style={{ color: C.ok, fontWeight: '700', fontSize: 13 }}>Match found — review in IMEI Matches</Text>
              </View>
              <Ionicons name="chevron-forward" size={14} color={C.ok} />
            </TouchableOpacity>
          )}

          <View style={S.card}>
            <Text style={[S.sectionHd, { marginBottom: 8 }]}>DEVICE INFORMATION</Text>
            <DetailRow label="Device Type"   value={sel.deviceType} />
            <DetailRow label="Brand"         value={sel.brand} />
            <DetailRow label="Model"         value={sel.model} />
            <DetailRow label="Color"         value={sel.color} />
            <DetailRow label="IMEI"          value={sel.imei || 'N/A'} mono />
            <DetailRow label="Serial Number" value={sel.serial} mono />
            <DetailRow label="Condition"     value={sel.condition} />
          </View>

          <View style={S.card}>
            <Text style={[S.sectionHd, { marginBottom: 8 }]}>RECOVERY DETAILS</Text>
            <DetailRow label="Recovery Method" value={sel.recoveryMethod} />
            <DetailRow label="Location Found"  value={sel.locationFound} />
            <DetailRow label="Date Found"      value={sel.dateFound} mono />
            <DetailRow label="Logged At"       value={fmtDT(sel.createdAt)} mono />
            <DetailRow label="OB Reference"    value={sel.caseRef} mono />
            <DetailRow label="Station"         value={sel.station} />
            <DetailRow label="Logged by"       value={sel.officerName} />
            <DetailRow label="Notes"           value={sel.notes || '—'} />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={S.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <ScreenHeader title="Recovered Devices" subtitle={`${recoveredDevices.length} logged`} />
      <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <TextInput value={q} onChangeText={setQ} placeholder="Search IMEI, serial, brand, case ref…" placeholderTextColor="#999999" style={S.input} />
      </View>
      <FlatList
        data={filt}
        keyExtractor={(r: any) => r.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
        ListEmptyComponent={<EmptyState icon="archive-outline" title="No devices logged yet" message="Use Log Recovery to add recovered devices." />}
        renderItem={({ item: r }) => {
          const hasMatch = (allMatches || []).some((m: any) =>
            m.recoveredId === r.id && (m.status === 'Pending' || m.status === 'Confirmed')
          );
          return (
            <TouchableOpacity style={[S.card, hasMatch && { borderColor: `${C.ok}50` }]} onPress={() => setSel(r)} activeOpacity={0.8}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                  <DeviceIconText type={r.deviceType} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '700', color: C.text, fontSize: 14 }}>{r.brand} {r.model}</Text>
                    <Text style={{ color: C.muted, fontSize: 12 }}>{r.deviceType} · {r.color}</Text>
                  </View>
                </View>
                <StatusBadge status={r.status} />
              </View>
              {hasMatch && (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: C.okDim, borderRadius: 5, paddingHorizontal: 8, paddingVertical: 4, marginBottom: 8, alignSelf: 'flex-start' }}>
                  <Ionicons name="git-compare-outline" size={11} color={C.ok} />
                  <Text style={{ color: C.ok, fontSize: 10, fontWeight: '600' }}>Match found</Text>
                </View>
              )}
              <View style={{ flexDirection: 'row', marginBottom: 8 }}>
                {[['ID', r.id], ['IMEI', r.imei || 'N/A'], ['DATE', r.dateFound], ['CONDITION', r.condition]].map(([l, v]) => (
                  <View key={l} style={{ flex: 1 }}>
                    <Text style={{ fontSize: 8, color: C.muted, letterSpacing: 1, fontWeight: '600' }}>{l}</Text>
                    <Text style={[S.mono, { fontSize: 10, color: C.copper, marginTop: 2 }]} numberOfLines={1}>{v}</Text>
                  </View>
                ))}
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Ionicons name="location-outline" size={12} color={C.muted} />
                  <Text style={{ color: C.muted, fontSize: 11 }}>{r.locationFound}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Text style={{ color: C.copper, fontSize: 11, fontWeight: '600' }}>View details</Text>
                  <Ionicons name="chevron-forward" size={12} color={C.copper} />
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </SafeAreaView>
  );
}
