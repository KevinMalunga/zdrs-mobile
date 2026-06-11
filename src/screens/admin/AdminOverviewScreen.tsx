
import React from 'react';
import { View, Text, ScrollView, StatusBar, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../constants/colors';
import { S } from '../../constants/styles';
import { StatRow, Badge } from '../../components/ui/index';

const AUDIT_CFG: Record<string, { color: string; icon: string; label: string }> = {
  USER_REGISTERED:   { color: C.ok,     icon: 'person-add-outline',      label: 'User Registered'    },
  OFFICER_CREATED:   { color: C.info,   icon: 'shield-half-outline',     label: 'Officer Created'    },
  REPORT_FILED:      { color: C.warn,   icon: 'document-text-outline',   label: 'Report Filed'       },
  RECOVERY_LOGGED:   { color: C.info,   icon: 'archive-outline',         label: 'Recovery Logged'    },
  MATCH_CONFIRMED:   { color: C.ok,     icon: 'git-compare-outline',     label: 'Match Confirmed'    },
  MATCH_REJECTED:    { color: C.muted,  icon: 'close-circle-outline',    label: 'Match Rejected'     },
  NOTIFICATION_SENT: { color: C.info,   icon: 'mail-outline',            label: 'Notification Sent'  },
  STATION_ADDED:     { color: C.purple, icon: 'business-outline',        label: 'Station Added'      },
  USER_DEACTIVATED:  { color: C.err,    icon: 'person-remove-outline',   label: 'User Deactivated'   },
};

function fmtDT(d: any) {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export default function AdminOverviewScreen({ navigation, user, stolenReports, recoveredDevices, allMatches, notifications, users, auditLog, analyticsTotals }: any) {
  const confirmedMatches = allMatches.filter((m: any) => m.status === 'Confirmed');
  const recoveryRate     = stolenReports.length ? Math.round((recoveredDevices.length / stolenReports.length) * 100) : 0;
  const recentActivity   = (auditLog || []).slice(0, 6);

  return (
    <SafeAreaView style={S.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <View style={S.topBar}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Ionicons name="settings-outline" size={20} color={C.copper} />
          <Text style={{ fontWeight: '800', color: C.text, fontSize: 15 }}>ZDRS Admin</Text>
        </View>
        <View style={{ flex: 1 }} />
        <Badge label="Administrator" color={C.purple} bg={C.purpleDim} />
      </View>

      <ScrollView contentContainerStyle={S.scrollContent}>
        <Text style={S.h2}>System Overview</Text>
        <Text style={[S.muted, { marginBottom: 16 }]}>{user?.department || 'All phases active'}</Text>

        <StatRow stats={[
          { label: 'TOTAL USERS',   value: analyticsTotals?.totalUsers ?? (users || []).length,   color: C.text   },
          { label: 'REPORTS',       value: stolenReports.length,   color: C.warn   },
          { label: 'MATCHES',       value: allMatches.length,      color: C.ok,    sub: `${confirmedMatches.length} confirmed` },
          { label: 'NOTIFIED',      value: notifications.length,   color: C.info   },
        ]} />

        <View style={[S.card, { marginBottom: 14 }]}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <Text style={{ fontWeight: '700', color: C.text, fontSize: 13 }}>Recovery Rate</Text>
            <Text style={[S.mono, { fontSize: 20, fontWeight: '800', color: recoveryRate >= 50 ? C.ok : C.warn }]}>{recoveryRate}%</Text>
          </View>
          <View style={{ height: 8, backgroundColor: C.dim, borderRadius: 4, overflow: 'hidden' }}>
            <View style={{ width: `${recoveryRate}%`, height: '100%', backgroundColor: recoveryRate >= 50 ? C.ok : C.warn, borderRadius: 4 }} />
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
            <Text style={{ color: C.muted, fontSize: 11 }}>{recoveredDevices.length} recovered of {stolenReports.length} reported</Text>
            <Text style={{ color: C.muted, fontSize: 11 }}>{stolenReports.length - recoveredDevices.length} pending</Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
          <TouchableOpacity onPress={() => navigation.navigate('Analytics')}
            style={{ flex: 1, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 10, padding: 14, alignItems: 'center', gap: 6 }}>
            <Ionicons name="bar-chart-outline" size={22} color={C.copper} />
            <Text style={{ color: C.copper, fontWeight: '700', fontSize: 12 }}>Analytics</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('AuditLog')}
            style={{ flex: 1, backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 10, padding: 14, alignItems: 'center', gap: 6 }}>
            <Ionicons name="time-outline" size={22} color={C.purple} />
            <Text style={{ color: C.purple, fontWeight: '700', fontSize: 12 }}>Audit Log</Text>
          </TouchableOpacity>
        </View>

        <Text style={[S.sectionHd, { marginBottom: 10 }]}>RECENT ACTIVITY</Text>
        {recentActivity.length === 0 ? (
          <View style={[S.card, { alignItems: 'center', padding: 24 }]}>
            <Text style={{ color: C.muted, fontSize: 13 }}>No activity recorded yet.</Text>
          </View>
        ) : (
          <View style={[S.card, { padding: 0, overflow: 'hidden' }]}>
            {recentActivity.map((e: any, i: number) => {
              const cfg = AUDIT_CFG[e.type] || { color: C.muted, icon: 'ellipse-outline', label: e.type };
              return (
                <View key={e.id} style={{ flexDirection: 'row', gap: 10, padding: 12, borderBottomWidth: i < recentActivity.length - 1 ? 1 : 0, borderBottomColor: C.dim }}>
                  <View style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: C.up, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <Ionicons name={cfg.icon as any} size={14} color={cfg.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 2 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, flexWrap: 'wrap' }}>
                        <View style={{ backgroundColor: C.up, borderWidth: 1, borderColor: C.border, borderRadius: 3, paddingHorizontal: 5, paddingVertical: 1 }}>
                          <Text style={{ color: cfg.color, fontSize: 9, fontWeight: '700' }}>{cfg.label}</Text>
                        </View>
                        <Text style={{ color: C.text, fontSize: 12, fontWeight: '700' }}>{e.actor}</Text>
                      </View>
                      <Text style={[S.mono, { fontSize: 10, color: C.muted, flexShrink: 0, marginLeft: 6 }]}>{fmtDT(e.time)}</Text>
                    </View>
                    <Text style={{ color: C.muted, fontSize: 11 }}>{e.desc}</Text>
                    {e.ref && <Text style={[S.mono, { fontSize: 10, color: C.muted, marginTop: 2 }]}>ref: {e.ref}</Text>}
                  </View>
                </View>
              );
            })}
            {(auditLog || []).length > 6 && (
              <TouchableOpacity onPress={() => navigation.navigate('AuditLog')}
                style={{ padding: 12, alignItems: 'center', borderTopWidth: 1, borderTopColor: C.dim }}>
                <Text style={{ color: C.copper, fontSize: 12, fontWeight: '600' }}>View all {(auditLog || []).length} events →</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
