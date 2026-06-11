
import React, { useState } from 'react';
import { View, Text, TextInput, FlatList, StatusBar, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../constants/colors';
import { S } from '../../constants/styles';
import { EmptyState, ScreenHeader } from '../../components/ui/index';

const AUDIT_CFG: Record<string, { color: string; icon: string; label: string }> = {
  USER_REGISTERED:   { color: C.ok,     icon: 'person-add-outline',    label: 'User Registered'    },
  OFFICER_CREATED:   { color: C.info,   icon: 'shield-half-outline',   label: 'Officer Created'    },
  REPORT_FILED:      { color: C.warn,   icon: 'document-text-outline', label: 'Report Filed'       },
  RECOVERY_LOGGED:   { color: C.info,   icon: 'archive-outline',       label: 'Recovery Logged'    },
  MATCH_CONFIRMED:   { color: C.ok,     icon: 'git-compare-outline',   label: 'Match Confirmed'    },
  MATCH_REJECTED:    { color: C.muted,  icon: 'close-circle-outline',  label: 'Match Rejected'     },
  NOTIFICATION_SENT: { color: C.info,   icon: 'mail-outline',          label: 'Notification Sent'  },
  STATION_ADDED:     { color: C.purple, icon: 'business-outline',      label: 'Station Added'      },
  USER_DEACTIVATED:  { color: C.err,    icon: 'person-remove-outline', label: 'User Deactivated'   },
};

const EVENT_TYPES = ['All', ...Object.keys(AUDIT_CFG)];

function fmtDT(d: any) {
  if (!d) return '—';
  return new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function AuditLogScreen({ auditLog }: any) {
  const [q,      setQ]      = useState('');
  const [filter, setFilter] = useState('All');
  const [typeOpen, setTypeOpen] = useState(false);

  const visible = (auditLog || []).filter((e: any) => {
    if (filter !== 'All' && e.type !== filter) return false;
    if (q) {
      const lq = q.toLowerCase();
      return [e.actor, e.desc, e.ref].some((v: any) => v && String(v).toLowerCase().includes(lq));
    }
    return true;
  });

  const activeFilterCfg = filter !== 'All' ? AUDIT_CFG[filter] : null;

  return (
    <SafeAreaView style={S.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <ScreenHeader title="Audit Log" subtitle={`${(auditLog || []).length} events`} />

      <View style={{ paddingHorizontal: 16, paddingBottom: 8, gap: 8 }}>
        <TextInput value={q} onChangeText={setQ} placeholder="Search events, actors, references…"
          placeholderTextColor="#999999" style={S.input} />

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <TouchableOpacity onPress={() => setTypeOpen(v => !v)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: activeFilterCfg ? C.up : C.surface, borderWidth: 1, borderColor: activeFilterCfg ? activeFilterCfg.color : C.border, borderRadius: 7, paddingHorizontal: 10, paddingVertical: 6 }}>
            <Ionicons name="filter-outline" size={13} color={activeFilterCfg?.color || C.muted} />
            <Text style={{ fontSize: 12, color: activeFilterCfg?.color || C.muted, fontWeight: activeFilterCfg ? '700' : '400' }}>
              {activeFilterCfg ? activeFilterCfg.label : 'All Events'}
            </Text>
            <Ionicons name={typeOpen ? 'chevron-up' : 'chevron-down'} size={11} color={activeFilterCfg?.color || C.muted} />
          </TouchableOpacity>
          {filter !== 'All' && (
            <TouchableOpacity onPress={() => setFilter('All')} style={{ backgroundColor: C.up, borderRadius: 7, paddingHorizontal: 10, paddingVertical: 6 }}>
              <Text style={{ fontSize: 12, color: C.muted }}>Clear</Text>
            </TouchableOpacity>
          )}
          <Text style={{ color: C.muted, fontSize: 11, marginLeft: 'auto' }}>{visible.length} shown</Text>
        </View>

        {typeOpen && (
          <View style={{ backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 8, overflow: 'hidden' }}>
            {EVENT_TYPES.map((t, i) => {
              const cfg = t !== 'All' ? AUDIT_CFG[t] : null;
              return (
                <TouchableOpacity key={t} onPress={() => { setFilter(t); setTypeOpen(false); }}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10,
                    backgroundColor: filter === t ? C.bg : C.surface,
                    borderBottomWidth: i < EVENT_TYPES.length - 1 ? 1 : 0, borderBottomColor: C.dim }}>
                  {cfg && <Ionicons name={cfg.icon as any} size={14} color={cfg.color} />}
                  {!cfg && <Ionicons name="list-outline" size={14} color={C.muted} />}
                  <Text style={{ fontSize: 13, color: filter === t ? C.copper : C.text, fontWeight: filter === t ? '700' : '400' }}>
                    {cfg ? cfg.label : 'All Events'}
                  </Text>
                  {filter === t && <Ionicons name="checkmark" size={14} color={C.copper} style={{ marginLeft: 'auto' }} />}
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </View>

      <FlatList
        data={visible}
        keyExtractor={(e: any) => e.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
        ListEmptyComponent={<EmptyState icon="time-outline" title="No events match" message="Try adjusting your search or filter." />}
        renderItem={({ item: e, index: i }) => {
          const cfg = AUDIT_CFG[e.type] || { color: C.muted, icon: 'ellipse-outline', label: e.type };
          return (
            <View style={[S.card, { padding: 12, marginBottom: 8 }]}>
              <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
                <View style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: C.up, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Ionicons name={cfg.icon as any} size={14} color={cfg.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1, flexWrap: 'wrap' }}>
                      <View style={{ backgroundColor: C.up, borderWidth: 1, borderColor: C.border, borderRadius: 3, paddingHorizontal: 5, paddingVertical: 1 }}>
                        <Text style={{ color: cfg.color, fontSize: 9, fontWeight: '700' }}>{cfg.label}</Text>
                      </View>
                      <Text style={{ color: C.text, fontSize: 12, fontWeight: '700' }}>{e.actor}</Text>
                    </View>
                    <Text style={[S.mono, { fontSize: 10, color: C.muted, flexShrink: 0, marginLeft: 6 }]}>{fmtDT(e.time)}</Text>
                  </View>
                  <Text style={{ color: C.muted, fontSize: 12 }}>{e.desc}</Text>
                  {e.ref && <Text style={[S.mono, { fontSize: 10, color: C.muted, marginTop: 3 }]}>ref: {e.ref}</Text>}
                </View>
              </View>
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
}
