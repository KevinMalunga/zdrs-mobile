
import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, ScrollView, StatusBar, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../constants/colors';
import { S } from '../../constants/styles';
import { StatusBadge, EmptyState, ScreenHeader, DeviceIconText, DetailRow } from '../../components/ui/index';

function fmtDT(d: any) {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function StolenReportsScreen({ stolenReports }: any) {
  const [q, setQ]     = useState('');
  const [sel, setSel] = useState<any>(null);

  const filt = stolenReports.filter((r: any) => {
    if (!q) return true;
    const lq = q.toLowerCase();
    return [r.imei, r.serial, r.brand, r.model, r.ownerName, r.id].some((v: any) => v && v.toLowerCase().includes(lq));
  });

  if (sel) return (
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

        <View style={S.card}>
          <Text style={[S.sectionHd, { marginBottom: 8 }]}>DEVICE INFORMATION</Text>
          <DetailRow label="Device Type"     value={sel.deviceType} />
          <DetailRow label="Brand"           value={sel.brand} />
          <DetailRow label="Model"           value={sel.model} />
          <DetailRow label="Color"           value={sel.color} />
          <DetailRow label="IMEI"            value={sel.imei || 'N/A'} mono />
          <DetailRow label="Serial Number"   value={sel.serial} mono />
        </View>

        <View style={S.card}>
          <Text style={[S.sectionHd, { marginBottom: 8 }]}>OWNER INFORMATION</Text>
          <DetailRow label="Owner Name"  value={sel.ownerName} />
          <DetailRow label="Phone"       value={sel.ownerPhone} mono />
          <DetailRow label="Email"       value={sel.ownerEmail} mono />
        </View>

        <View style={S.card}>
          <Text style={[S.sectionHd, { marginBottom: 8 }]}>INCIDENT DETAILS</Text>
          <DetailRow label="Incident Type"   value={sel.incidentType} />
          <DetailRow label="Date of Incident" value={sel.dateIncident} mono />
          <DetailRow label="Filed At"        value={fmtDT(sel.createdAt)} mono />
          <DetailRow label="Location Lost"   value={sel.locationLost} />
          <DetailRow label="Notes"           value={sel.notes || '—'} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={S.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <ScreenHeader title="Stolen Reports" subtitle={`${stolenReports.length} active`} />
      <View style={{ paddingHorizontal: 16, paddingBottom: 8 }}>
        <TextInput value={q} onChangeText={setQ} placeholder="Search IMEI, serial, brand, owner…" placeholderTextColor="#999999" style={S.input} />
      </View>
      <FlatList
        data={filt}
        keyExtractor={(r: any) => r.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
        ListEmptyComponent={<EmptyState icon="search-outline" title="No results" message="No reports match your search." />}
        renderItem={({ item: r }) => (
          <TouchableOpacity style={S.card} onPress={() => setSel(r)} activeOpacity={0.8}>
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
            <View style={{ flexDirection: 'row', marginBottom: 8 }}>
              {[['ID', r.id], ['IMEI', r.imei || 'N/A'], ['OWNER', r.ownerName]].map(([l, v]) => (
                <View key={l} style={{ flex: 1 }}>
                  <Text style={{ fontSize: 8, color: C.muted, letterSpacing: 1, fontWeight: '600' }}>{l}</Text>
                  <Text style={[{ fontSize: 10, color: C.copper, marginTop: 2 }, l !== 'OWNER' && S.mono]} numberOfLines={1}>{v}</Text>
                </View>
              ))}
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: C.muted, fontSize: 11 }}>{r.ownerPhone}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Text style={{ color: C.copper, fontSize: 11, fontWeight: '600' }}>View details</Text>
                <Ionicons name="chevron-forward" size={12} color={C.copper} />
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}
