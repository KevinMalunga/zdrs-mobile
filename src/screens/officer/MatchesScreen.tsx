
import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StatusBar, Alert, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../constants/colors';
import { S } from '../../constants/styles';
import { Button, StatusBadge, StatRow, DeviceIconText, EmptyState, ScreenHeader, DetailRow } from '../../components/ui/index';
import { computeMatches } from '../../utils/matchingEngine';

function fmtDate(d: any) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function MatchDetail({ match: m, notif, sending, onBack, onConfirm, onReject, onNotify }: any) {
  const [preview, setPreview] = useState<'sms' | 'email' | null>(null);
  const isPending = m.status === 'Pending';

  const MATCH_TYPE_COLORS: any = {
    'Exact IMEI':    { color: C.ok,      bg: C.okDim,     border: `${C.ok}50`     },
    'Exact Serial':  { color: C.info,    bg: C.infoDim,   border: `${C.info}50`   },
    'Partial Match': { color: C.warn,    bg: C.warnDim,   border: `${C.warn}50`   },
  };
  const mtCfg = MATCH_TYPE_COLORS[m.matchType] || { color: C.muted, bg: C.up, border: C.border };

  return (
    <SafeAreaView style={S.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <ScreenHeader title="Match Detail" onBack={onBack} />
      <ScrollView contentContainerStyle={S.scrollContent}>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
              <View style={{ backgroundColor: mtCfg.bg, borderWidth: 1, borderColor: mtCfg.border, borderRadius: 4, paddingHorizontal: 8, paddingVertical: 3 }}>
                <Text style={{ color: mtCfg.color, fontSize: 11, fontWeight: '600' }}>{m.matchType}</Text>
              </View>
              <StatusBadge status={m.status} />
              {notif && (
                <View style={{ backgroundColor: C.infoDim, borderWidth: 1, borderColor: `${C.info}50`, borderRadius: 4, paddingHorizontal: 8, paddingVertical: 3, flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                  <Ionicons name="mail" size={10} color={C.info} />
                  <Text style={{ color: C.info, fontSize: 10, fontWeight: '600' }}>Owner Notified</Text>
                </View>
              )}
            </View>
          </View>
          <View style={{ alignItems: 'flex-end', marginLeft: 12 }}>
            <Text style={{ fontSize: 9, color: C.muted, marginBottom: 2 }}>CONFIDENCE</Text>
            <Text style={[S.mono, { fontSize: 28, fontWeight: '800', color: m.confidence >= 90 ? C.ok : m.confidence >= 70 ? C.warn : C.orange }]}>{m.confidence}%</Text>
          </View>
        </View>

        <View style={{ height: 6, backgroundColor: C.dim, borderRadius: 3, marginBottom: 16, overflow: 'hidden' }}>
          <View style={{ width: `${m.confidence}%`, height: '100%', backgroundColor: m.confidence >= 90 ? C.ok : m.confidence >= 70 ? C.warn : C.orange, borderRadius: 3 }} />
        </View>

        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
          {[
            {
              label: 'RECOVERED', color: C.blue, ref: m.recoveredId, device: m.recovered,
              rows: [['IMEI', m.recovered?.imei || 'N/A', true], ['Serial', m.recovered?.serial, true], ['Location Found', m.recovered?.locationFound, false], ['Date Found', m.recovered?.dateFound, true], ['OB Ref', m.recovered?.caseRef, true], ['Station', m.recovered?.station, false]],
            },
            {
              label: 'STOLEN REPORT', color: C.warn, ref: m.reportId, device: m.report,
              rows: [['IMEI', m.report?.imei || 'N/A', true], ['Serial', m.report?.serial, true], ['Owner', m.report?.ownerName, false], ['Phone', m.report?.ownerPhone, true], ['Email', m.report?.ownerEmail, true], ['Date Reported', m.report?.dateReported, true]],
            },
          ].map(col => (
            <View key={col.label} style={{ flex: 1, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 10, overflow: 'hidden' }}>
              <View style={{ backgroundColor: C.bg, paddingHorizontal: 10, paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: C.border }}>
                <Text style={{ fontSize: 9, color: col.color, fontWeight: '700', letterSpacing: 0.8 }}>{col.label}</Text>
                <Text style={[S.mono, { fontSize: 8.5, color: C.muted, marginTop: 1 }]} numberOfLines={1}>{col.ref}</Text>
              </View>
              <View style={{ padding: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                  <DeviceIconText type={col.device?.deviceType} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontWeight: '700', color: C.text, fontSize: 12 }} numberOfLines={1}>{col.device?.brand} {col.device?.model}</Text>
                    <Text style={{ color: C.muted, fontSize: 10 }}>{col.device?.deviceType}</Text>
                  </View>
                </View>
                {col.rows.map(([l, v, mono]: any) => (
                  <View key={l} style={{ paddingVertical: 4, borderBottomWidth: 1, borderBottomColor: C.dim }}>
                    <Text style={{ fontSize: 8.5, color: C.muted, fontWeight: '600', marginBottom: 1 }}>{l}</Text>
                    <Text style={[{ fontSize: 10.5, color: C.text }, mono && S.mono]} numberOfLines={1}>{v || '—'}</Text>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </View>

        {m.fields?.length > 0 && (
          <View style={S.card}>
            <Text style={[S.sectionHd, { marginBottom: 10 }]}>MATCHED FIELDS</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5, marginBottom: 12 }}>
              {m.fields.map((f: any) => (
                <View key={f.label} style={{ backgroundColor: C.okDim, borderWidth: 1, borderColor: `${C.ok}40`, borderRadius: 4, paddingHorizontal: 7, paddingVertical: 2, flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                  <Ionicons name="checkmark" size={10} color={C.ok} />
                  <Text style={[S.mono, { color: C.ok, fontSize: 10, fontWeight: '600' }]}>{f.label}</Text>
                </View>
              ))}
            </View>

            <View style={{ backgroundColor: C.bg, borderRadius: 8, overflow: 'hidden', borderWidth: 1, borderColor: C.border }}>
              <View style={{ flexDirection: 'row', backgroundColor: C.surface, paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: C.border }}>
                <Text style={{ flex: 2, fontSize: 9, color: C.muted, fontWeight: '600', paddingLeft: 10 }}>FIELD</Text>
                <Text style={{ flex: 3, fontSize: 9, color: C.blue, fontWeight: '600', textAlign: 'center' }}>RECOVERED</Text>
                <Text style={{ flex: 3, fontSize: 9, color: C.warn, fontWeight: '600', textAlign: 'center', paddingRight: 10 }}>STOLEN</Text>
              </View>
              {m.fields.map((f: any, i: number) => (
                <View key={f.label} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 7, borderBottomWidth: i < m.fields.length - 1 ? 1 : 0, borderBottomColor: C.dim }}>
                  <Text style={[S.mono, { flex: 2, fontSize: 9.5, color: C.muted, paddingLeft: 10 }]}>{f.label}</Text>
                  <View style={{ flex: 3, alignItems: 'center', paddingHorizontal: 4 }}>
                    <View style={{ backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2, maxWidth: '100%' }}>
                      <Text style={[S.mono, { fontSize: 9.5, color: C.text }]} numberOfLines={1}>{f.rv}</Text>
                    </View>
                  </View>
                  <View style={{ flex: 3, alignItems: 'center', paddingHorizontal: 4 }}>
                    <View style={{ backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2, maxWidth: '100%' }}>
                      <Text style={[S.mono, { fontSize: 9.5, color: C.text }]} numberOfLines={1}>{f.sv}</Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {isPending && (
          <View style={{ backgroundColor: C.warnDim, borderWidth: 1, borderColor: `${C.warn}50`, borderRadius: 10, padding: 14, marginBottom: 14 }}>
            <Text style={{ color: C.warn, fontWeight: '700', fontSize: 13, marginBottom: 2 }}>Officer verification required</Text>
            <Text style={{ color: C.muted, fontSize: 12, marginBottom: 12 }}>Confirm or reject before dispatching notification.</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button title="Reject" danger small onPress={() => {
                Alert.alert('Reject Match', 'Mark this as a false positive?', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Reject', style: 'destructive', onPress: () => { onReject(m.id); onBack(); } },
                ]);
              }} style={{ flex: 1 }} />
              <Button title="Confirm Match" small onPress={() => {
                Alert.alert('Confirm Match', `Confirm match for ${m.report?.ownerName}'s ${m.report?.brand} ${m.report?.model}?`, [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Confirm', onPress: () => { onConfirm(m.id, m.reportId, m.recoveredId); onBack(); } },
                ]);
              }} style={{ flex: 2 }} />
            </View>
          </View>
        )}

        {m.status === 'Rejected' && (
          <View style={[S.card, { borderColor: C.border }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="close-circle-outline" size={14} color={C.muted} />
              <Text style={{ color: C.muted, fontSize: 12 }}>Rejected by {m.verifiedBy || 'officer'} — Flagged as false positive.</Text>
            </View>
          </View>
        )}

        {m.status === 'Confirmed' && !notif && (
          <View style={{ backgroundColor: C.infoDim, borderWidth: 1, borderColor: `${C.info}50`, borderRadius: 10, padding: 14, marginBottom: 14 }}>
            <Text style={{ color: C.info, fontWeight: '700', fontSize: 13, marginBottom: 4 }}>Send Owner Notification</Text>
            <Text style={{ color: C.muted, fontSize: 12, marginBottom: 10 }}>
              SMS → {m.report?.ownerPhone}{'\n'}Email → {m.report?.ownerEmail || '—'}
            </Text>
            {!sending
              ? <Button title="Send Notification" onPress={() => { onNotify(m.id); onBack(); }} full />
              : (
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 4 }}>
                  <ActivityIndicator size="small" color={C.info} />
                  <Text style={{ color: C.info, fontWeight: '600' }}>Sending notification…</Text>
                </View>
              )
            }
          </View>
        )}

        {m.status === 'Confirmed' && notif && (
          <View style={{ backgroundColor: C.infoDim, borderWidth: 1, borderColor: `${C.info}50`, borderRadius: 10, overflow: 'hidden', marginBottom: 14 }}>
            <View style={{ padding: 14, borderBottomWidth: 1, borderBottomColor: `${C.info}30` }}>
              <Text style={{ color: C.info, fontWeight: '700', fontSize: 13, marginBottom: 4 }}>Notification Delivered</Text>
              <Text style={{ color: C.muted, fontSize: 12 }}>Sent {new Date(notif.sentAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</Text>
              {notif.ownerEmail && <Text style={[S.mono, { fontSize: 11, color: C.muted, marginTop: 2 }]}>Email → {notif.ownerEmail}</Text>}
              {notif.ownerPhone && <Text style={[S.mono, { fontSize: 11, color: C.muted, marginTop: 2 }]}>SMS → {notif.ownerPhone}</Text>}
            </View>
            <View style={{ flexDirection: 'row', gap: 8, padding: 10 }}>
              {(['sms', 'email'] as const).map(t => (
                <TouchableOpacity key={t} onPress={() => setPreview(preview === t ? null : t)}
                  style={{ flex: 1, borderRadius: 6, paddingVertical: 8, alignItems: 'center',
                    backgroundColor: preview === t ? C.copper : C.surface,
                    borderWidth: 1, borderColor: preview === t ? C.copper : C.border }}>
                  <Text style={{ color: preview === t ? '#fff' : C.muted, fontSize: 12, fontWeight: '600' }}>
                    {t === 'sms' ? 'SMS' : 'Email'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {preview === 'sms' && notif.sms && (
              <View style={{ marginHorizontal: 10, marginBottom: 10, backgroundColor: C.bg, borderRadius: 7, padding: 11, borderWidth: 1, borderColor: C.border }}>
                <Text style={{ color: C.text, fontSize: 12, lineHeight: 19 }}>{notif.sms}</Text>
              </View>
            )}
            {preview === 'email' && notif.email && (
              <View style={{ marginHorizontal: 10, marginBottom: 10, backgroundColor: C.bg, borderRadius: 7, overflow: 'hidden', borderWidth: 1, borderColor: C.border }}>
                <View style={{ backgroundColor: C.surface, padding: 10, borderBottomWidth: 1, borderBottomColor: C.border }}>
                  <Text style={{ fontSize: 11, fontWeight: '700', color: C.text }} numberOfLines={2}>{notif.emailSubject}</Text>
                </View>
                <Text style={{ padding: 11, color: C.text, fontSize: 11.5, lineHeight: 18 }}>{notif.email}</Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

export default function MatchesScreen({ user, allMatches, stolenReports, recoveredDevices, notifications, notifSending, onConfirm, onReject, onNotify }: any) {
  const [filter, setFilter] = useState('All');
  const [sel,    setSel]    = useState<any>(null);

  const enriched = useMemo(() => {
    const stolen = stolenReports || [];
    const recovered = recoveredDevices || [];
    if (!stolen.length || !recovered.length) return [];

    const computed = computeMatches(stolen, recovered);

    // Build a map of Firestore match statuses keyed by recoveredId::reportId
    const matchSt: Record<string, any> = {};
    (allMatches || []).forEach((m: any) => {
      const key = `${m.recoveredId}::${m.reportId}`;
      matchSt[key] = m;
    });

    return computed.map(cm => {
      const fsMatch = matchSt[cm.id];
      return {
        ...cm,
        firestoreId: fsMatch?.id || null,
        status: fsMatch?.status || 'Pending',
        verifiedBy: fsMatch?.verifiedBy || null,
        verifiedAt: fsMatch?.verifiedAt || null,
      };
    }).sort((a: any, b: any) => b.confidence - a.confidence);
  }, [stolenReports, recoveredDevices, allMatches]);
  const counts: any = {
    All:       enriched.length,
    Pending:   enriched.filter((m: any) => m.status === 'Pending').length,
    Confirmed: enriched.filter((m: any) => m.status === 'Confirmed').length,
    Rejected:  enriched.filter((m: any) => m.status === 'Rejected').length,
  };
  const visible  = filter === 'All' ? enriched : enriched.filter((m: any) => m.status === filter);
  const getNotif = (m: any) => notifications?.find((n: any) => n.matchId === m.firestoreId || n.matchId === m.id);

  if (sel) {
    return (
      <MatchDetail
        match={sel}
        notif={getNotif(sel)}
        sending={notifSending?.[sel.id]}
        onBack={() => setSel(null)}
        onConfirm={(id: string, reportId: string, recoveredId: string) => onConfirm(id, reportId, recoveredId, sel.matchType, sel.confidence, sel.recovered?.imei)}
        onReject={(id: string) => onReject(id, sel.reportId, sel.recoveredId, sel.matchType, sel.confidence, sel.recovered?.imei)}
        onNotify={(id: string) => onNotify(id, sel.reportId, sel.recoveredId, sel.matchType, sel.confidence, sel.recovered?.imei)}
      />
    );
  }

  const MATCH_TYPE_COLORS: any = {
    'Exact IMEI':    { color: C.ok,   bg: C.okDim   },
    'Exact Serial':  { color: C.info, bg: C.infoDim },
    'Partial Match': { color: C.warn, bg: C.warnDim },
  };

  return (
    <SafeAreaView style={S.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <ScreenHeader title="IMEI Matches" subtitle={`${enriched.length} found · ${counts.Pending} pending`} />
      <ScrollView contentContainerStyle={S.scrollContent}>
        <StatRow stats={[
          { label: 'TOTAL',     value: counts.All,                  color: C.copper },
          { label: 'PENDING',   value: counts.Pending,              color: C.warn   },
          { label: 'CONFIRMED', value: counts.Confirmed,            color: C.ok     },
          { label: 'NOTIFIED',  value: notifications?.length || 0,  color: C.cyan   },
        ]} />

        <View style={{ flexDirection: 'row', gap: 6, marginBottom: 14 }}>
          {['All', 'Pending', 'Confirmed', 'Rejected'].map(f => (
            <TouchableOpacity key={f} onPress={() => setFilter(f)}
              style={{ backgroundColor: filter === f ? C.copperDim : C.surface, borderWidth: 1, borderColor: filter === f ? C.copper : C.border, borderRadius: 7, paddingHorizontal: 12, paddingVertical: 6 }}>
              <Text style={{ color: filter === f ? C.copper : C.muted, fontSize: 12, fontWeight: filter === f ? '700' : '400' }}>
                {f}{counts[f] > 0 ? ` (${counts[f]})` : ''}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {visible.length === 0 ? (
          <EmptyState icon="git-compare-outline" title={`No ${filter === 'All' ? '' : filter.toLowerCase()} matches`} message="No records in this category." />
        ) : (
          visible.map((m: any) => {
            const notif   = getNotif(m);
            const isPend  = m.status === 'Pending';
            const mtCfg   = MATCH_TYPE_COLORS[m.matchType] || { color: C.muted, bg: C.up };
            return (
              <TouchableOpacity key={m.id} style={[S.card, { borderColor: isPend ? `${C.copper}50` : notif ? `${C.info}50` : C.border }]}
                onPress={() => setSel(m)} activeOpacity={0.85}>

                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                  <View style={{ backgroundColor: mtCfg.bg, borderRadius: 4, paddingHorizontal: 7, paddingVertical: 2, marginRight: 6 }}>
                    <Text style={{ color: mtCfg.color, fontSize: 10, fontWeight: '600' }}>{m.matchType}</Text>
                  </View>
                  <StatusBadge status={m.status} />
                  {notif && (
                    <View style={{ backgroundColor: C.infoDim, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2, marginLeft: 6, flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                      <Ionicons name="mail" size={9} color={C.info} />
                      <Text style={{ color: C.info, fontSize: 9, fontWeight: '600' }}>Notified</Text>
                    </View>
                  )}
                  <View style={{ flex: 1 }} />

                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[S.mono, { fontSize: 13, fontWeight: '700', color: m.confidence >= 90 ? C.ok : m.confidence >= 70 ? C.warn : C.orange }]}>{m.confidence}%</Text>
                    <View style={{ width: 50, height: 3, backgroundColor: C.dim, borderRadius: 2, marginTop: 2, overflow: 'hidden' }}>
                      <View style={{ width: `${m.confidence}%`, height: '100%', backgroundColor: m.confidence >= 90 ? C.ok : m.confidence >= 70 ? C.warn : C.orange }} />
                    </View>
                  </View>
                </View>

                <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
                  {[
                    { side: 'RECOVERED',  color: C.blue, d: m.recovered, sub: m.recovered?.station },
                    { side: 'STOLEN',     color: C.warn, d: m.report,    sub: m.report?.ownerName  },
                  ].map(col => (
                    <View key={col.side} style={{ flex: 1, backgroundColor: C.bg, borderRadius: 7, padding: 9 }}>
                      <Text style={{ fontSize: 8, color: col.color, fontWeight: '700', letterSpacing: 1, marginBottom: 5 }}>{col.side}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                        <DeviceIconText type={col.d?.deviceType} />
                        <View style={{ flex: 1 }}>
                          <Text style={{ fontWeight: '700', color: C.text, fontSize: 11 }} numberOfLines={1}>{col.d?.brand} {col.d?.model}</Text>
                          <Text style={[S.mono, { fontSize: 9.5, color: C.copper, marginTop: 2 }]} numberOfLines={1}>{col.d?.imei || 'N/A'}</Text>
                        </View>
                      </View>
                      <Text style={{ color: C.muted, fontSize: 10, marginTop: 4 }} numberOfLines={1}>{col.sub}</Text>
                    </View>
                  ))}
                </View>

                {(m.fields || []).length > 0 && (
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginBottom: 10 }}>
                    {(m.fields || []).slice(0, 4).map((f: any) => (
                      <View key={f.label} style={{ backgroundColor: C.okDim, borderRadius: 3, paddingHorizontal: 5, paddingVertical: 2 }}>
                        <Text style={[S.mono, { color: C.ok, fontSize: 9 }]}>{f.label}</Text>
                      </View>
                    ))}
                  </View>
                )}

                <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                  {m.status === 'Pending' && (
                    <>
                      <TouchableOpacity onPress={(e) => { e.stopPropagation(); Alert.alert('Reject Match', 'Mark this as a false positive?', [{ text: 'Cancel', style: 'cancel' }, { text: 'Reject', style: 'destructive', onPress: () => onReject(m.id, m.reportId, m.recoveredId, m.matchType, m.confidence, m.recovered?.imei) }]); }}
                        style={{ flex: 1, borderRadius: 6, paddingVertical: 7, alignItems: 'center', backgroundColor: C.errDim, borderWidth: 1, borderColor: `${C.err}40` }}>
                        <Text style={{ color: C.err, fontSize: 11, fontWeight: '700' }}>Reject</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={(e) => { e.stopPropagation(); Alert.alert('Confirm Match', `Confirm match for ${m.report?.ownerName}'s ${m.report?.brand} ${m.report?.model}?`, [{ text: 'Cancel', style: 'cancel' }, { text: 'Confirm', onPress: () => onConfirm(m.id, m.reportId, m.recoveredId, m.matchType, m.confidence, m.recovered?.imei) }]); }}
                        style={{ flex: 2, borderRadius: 6, paddingVertical: 7, alignItems: 'center', backgroundColor: C.okDim, borderWidth: 1, borderColor: `${C.ok}40` }}>
                        <Text style={{ color: C.ok, fontSize: 11, fontWeight: '700' }}>Confirm Match</Text>
                      </TouchableOpacity>
                    </>
                  )}
                  {m.status === 'Confirmed' && !notif && (
                    <TouchableOpacity onPress={(e) => { e.stopPropagation(); onNotify(m.id, m.reportId, m.recoveredId, m.matchType, m.confidence, m.recovered?.imei); }}
                      style={{ flex: 1, borderRadius: 6, paddingVertical: 7, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 5, backgroundColor: C.infoDim, borderWidth: 1, borderColor: `${C.info}40` }}>
                      {notifSending?.[m.id]
                        ? <ActivityIndicator size="small" color={C.info} />
                        : <><Ionicons name="mail-outline" size={12} color={C.info} /><Text style={{ color: C.info, fontSize: 11, fontWeight: '700' }}>Send Notification</Text></>
                      }
                    </TouchableOpacity>
                  )}
                  <View style={{ flex: m.status === 'Pending' ? 0 : 1 }} />
                  <TouchableOpacity onPress={() => setSel(m)} style={{ flexDirection: 'row', alignItems: 'center', gap: 3, paddingVertical: 7 }}>
                    <Text style={{ color: C.copper, fontSize: 11, fontWeight: '600' }}>Details</Text>
                    <Ionicons name="chevron-forward" size={12} color={C.copper} />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
