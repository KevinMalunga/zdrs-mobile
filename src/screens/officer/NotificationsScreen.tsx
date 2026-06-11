
import React, { useState } from 'react';
import { View, Text, ScrollView, StatusBar, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../constants/colors';
import { S } from '../../constants/styles';
import { EmptyState, ScreenHeader, DetailRow } from '../../components/ui/index';

function fmtDT(d: any) {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function NotificationsScreen({ notifications }: any) {
  const [sel, setSel]         = useState<any>(null);
  const [preview, setPreview] = useState<'sms' | 'email' | null>(null);

  if (sel) {
    const ownerName  = sel.ownerName  || sel.report?.ownerName  || '—';
    const ownerPhone = sel.ownerPhone || sel.report?.ownerPhone || '—';
    const ownerEmail = sel.ownerEmail || sel.report?.ownerEmail || '—';
    return (
      <SafeAreaView style={S.safe}>
        <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
        <ScreenHeader title="Notification Record" onBack={() => { setSel(null); setPreview(null); }} />
        <ScrollView contentContainerStyle={S.scrollContent}>
          <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
            <View style={{ backgroundColor: C.up, borderWidth: 1, borderColor: C.border, borderRadius: 4, paddingHorizontal: 8, paddingVertical: 3 }}>
              <Text style={[S.mono, { fontSize: 10, color: C.muted }]}>{sel.id}</Text>
            </View>
            <View style={{ backgroundColor: C.okDim, borderWidth: 1, borderColor: `${C.ok}50`, borderRadius: 4, paddingHorizontal: 8, paddingVertical: 3, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Ionicons name="checkmark" size={10} color={C.ok} />
              <Text style={{ color: C.ok, fontSize: 10, fontWeight: '600' }}>SMS Sent</Text>
            </View>
            <View style={{ backgroundColor: C.okDim, borderWidth: 1, borderColor: `${C.ok}50`, borderRadius: 4, paddingHorizontal: 8, paddingVertical: 3, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Ionicons name="checkmark" size={10} color={C.ok} />
              <Text style={{ color: C.ok, fontSize: 10, fontWeight: '600' }}>Email Sent</Text>
            </View>
          </View>

          <View style={S.card}>
            <Text style={[S.sectionHd, { marginBottom: 8 }]}>DELIVERY DETAILS</Text>
            <DetailRow label="Owner"      value={ownerName} />
            <DetailRow label="Phone"      value={ownerPhone} mono />
            <DetailRow label="Email"      value={ownerEmail} mono />
            <DetailRow label="Device"     value={sel.deviceInfo} />
            <DetailRow label="Station"    value={sel.station} />
            <DetailRow label="Sent by"    value={sel.sentBy} />
            <DetailRow label="Sent at"    value={fmtDT(sel.sentAt)} mono />
            <DetailRow label="Report ID"  value={sel.reportId} mono />
          </View>

          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
            {(['sms', 'email'] as const).map(t => (
              <TouchableOpacity key={t} onPress={() => setPreview(preview === t ? null : t)}
                style={{ flex: 1, borderRadius: 8, paddingVertical: 10, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 6,
                  backgroundColor: preview === t ? C.copper : C.surface,
                  borderWidth: 1, borderColor: preview === t ? C.copper : C.border }}>
                <Ionicons name={t === 'sms' ? 'chatbubble-outline' : 'mail-outline'} size={14} color={preview === t ? '#fff' : C.muted} />
                <Text style={{ color: preview === t ? '#fff' : C.muted, fontSize: 13, fontWeight: '600' }}>
                  {t === 'sms' ? 'View SMS' : 'View Email'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {preview === 'sms' && sel.sms && (
            <View style={S.card}>
              <Text style={[S.sectionHd, { marginBottom: 10 }]}>SMS MESSAGE</Text>
              <View style={{ backgroundColor: C.bg, borderRadius: 8, padding: 12, borderWidth: 1, borderColor: C.border }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                  <Text style={{ fontSize: 10, color: C.muted, fontWeight: '600' }}>FROM</Text>
                  <Text style={{ fontSize: 10, color: C.muted, fontWeight: '600' }}>Zambia Police Service</Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: C.border }}>
                  <Text style={{ fontSize: 10, color: C.muted, fontWeight: '600' }}>TO</Text>
                  <Text style={[S.mono, { fontSize: 10, color: C.text }]}>{ownerPhone}</Text>
                </View>
                <Text style={{ color: C.text, fontSize: 13, lineHeight: 20 }}>{sel.sms}</Text>
              </View>
            </View>
          )}

          {preview === 'email' && sel.email && (
            <View style={S.card}>
              <Text style={[S.sectionHd, { marginBottom: 10 }]}>EMAIL MESSAGE</Text>
              <View style={{ backgroundColor: C.bg, borderRadius: 8, borderWidth: 1, borderColor: C.border, overflow: 'hidden' }}>
                <View style={{ backgroundColor: C.surface, padding: 12, borderBottomWidth: 1, borderBottomColor: C.border, gap: 4 }}>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    <Text style={{ fontSize: 11, color: C.muted, width: 50 }}>From:</Text>
                    <Text style={[S.mono, { fontSize: 11, color: C.text, flex: 1 }]}>noreply@police.gov.zm</Text>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    <Text style={{ fontSize: 11, color: C.muted, width: 50 }}>To:</Text>
                    <Text style={[S.mono, { fontSize: 11, color: C.text, flex: 1 }]}>{ownerEmail}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    <Text style={{ fontSize: 11, color: C.muted, width: 50 }}>Subject:</Text>
                    <Text style={{ fontSize: 11, color: C.text, flex: 1, fontWeight: '600' }}>{sel.emailSubject}</Text>
                  </View>
                </View>
                <Text style={{ padding: 12, color: C.text, fontSize: 12, lineHeight: 20, fontFamily: 'monospace' }}>{sel.email}</Text>
              </View>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={S.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <ScreenHeader title="Notification History" subtitle={`${notifications?.length || 0} sent`} />
      <ScrollView contentContainerStyle={S.scrollContent}>
        {!notifications?.length ? (
          <EmptyState icon="mail-outline" title="No notifications yet" message="Notifications are sent when you confirm a match and click 'Send Notification'." />
        ) : (
          notifications.map((n: any, idx: number) => {
            const ownerName  = n.ownerName  || n.report?.ownerName  || '—';
            const ownerPhone = n.ownerPhone || n.report?.ownerPhone || '—';
            return (
              <TouchableOpacity key={n.id || `notif-${idx}`} style={[S.card, { borderColor: `${C.info}40` }]} onPress={() => setSel(n)} activeOpacity={0.8}>
                <View style={{ flexDirection: 'row', alignItems: 'flex-start', marginBottom: 10 }}>
                  <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: C.infoDim, alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                    <Ionicons name="mail" size={18} color={C.info} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '700', color: C.text, fontSize: 14 }}>{ownerName}</Text>
                    <Text style={{ color: C.muted, fontSize: 12, marginTop: 2 }}>{n.deviceInfo}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <View style={{ flexDirection: 'row', gap: 4, marginBottom: 4 }}>
                      {['SMS', 'Email'].map(lbl => (
                        <View key={lbl} style={{ backgroundColor: C.okDim, borderRadius: 4, paddingHorizontal: 5, paddingVertical: 2, flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                          <Ionicons name="checkmark" size={9} color={C.ok} />
                          <Text style={{ color: C.ok, fontSize: 9, fontWeight: '600' }}>{lbl}</Text>
                        </View>
                      ))}
                    </View>
                    <Text style={[S.mono, { fontSize: 10, color: C.muted }]}>
                      {new Date(n.sentAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </Text>
                  </View>
                </View>
                <View style={S.divider} />
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <View style={{ flexDirection: 'row', flex: 1 }}>
                    {[['REPORT ID', n.reportId], ['PHONE', ownerPhone]].map(([l, v]) => (
                      <View key={l} style={{ flex: 1 }}>
                        <Text style={{ fontSize: 8, color: C.muted, letterSpacing: 1, fontWeight: '600' }}>{l}</Text>
                        <Text style={[S.mono, { fontSize: 10, color: C.text, marginTop: 2 }]} numberOfLines={1}>{v}</Text>
                      </View>
                    ))}
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                    <Text style={{ color: C.copper, fontSize: 11, fontWeight: '600' }}>View</Text>
                    <Ionicons name="chevron-forward" size={12} color={C.copper} />
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
