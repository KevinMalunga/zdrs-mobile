
import React, { useMemo } from 'react';
import { View, Text, ScrollView, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../constants/colors';
import { S } from '../../constants/styles';
import { ScreenHeader } from '../../components/ui/index';

const PALETTE = [C.info, C.ok, C.warn, C.purple, C.err, C.cyan];

export default function AnalyticsScreen({ stolenReports, recoveredDevices, allMatches, notifications, stations, totals }: any) {
  const confirmedMatches = allMatches.filter((m: any) => m.status === 'Confirmed');
  const recoveryRate     = stolenReports.length ? Math.round((recoveredDevices.length / stolenReports.length) * 100) : 0;
  const matchRate        = stolenReports.length ? Math.round((confirmedMatches.length / stolenReports.length) * 100) : 0;

  const typeData = useMemo(() => {
    const m: Record<string, number> = {};
    stolenReports.forEach((r: any) => { m[r.deviceType] = (m[r.deviceType] || 0) + 1; });
    const total = stolenReports.length || 1;
    return Object.entries(m)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value], i) => ({ name, value, pct: Math.round((value / total) * 100), color: PALETTE[i % PALETTE.length] }));
  }, [stolenReports]);

  const stationPerf = useMemo(() =>
    (stations || []).map((s: any) => ({
      ...s,
      rate: s.reportsReceived ? Math.round((s.devicesRecovered / s.reportsReceived) * 100) : 0,
    })).sort((a: any, b: any) => b.rate - a.rate)
  , [stations]);

  const kpis = [
    { label: 'Stolen Reports',    value: stolenReports.length,              color: C.warn,                            icon: 'document-text-outline'    },
    { label: 'Devices Recovered', value: recoveredDevices.length,           color: C.info,                            icon: 'archive-outline'          },
    { label: 'Matches Found',     value: allMatches.length,                 color: C.ok,                              icon: 'git-compare-outline'      },
    { label: 'Notifications',     value: notifications.length,              color: C.info,                            icon: 'mail-outline'             },
    { label: 'Recovery Rate',     value: `${recoveryRate}%`,                color: recoveryRate >= 50 ? C.ok : C.warn, icon: 'trending-up-outline'     },
    { label: 'Match Rate',        value: `${matchRate}%`,                   color: matchRate  >= 30 ? C.ok : C.warn,  icon: 'checkmark-circle-outline' },
    { label: 'Public Users',      value: totals?.publicUsers  ?? '—',       color: C.text,                            icon: 'people-outline'           },
    { label: 'Officers',          value: totals?.officers     ?? '—',       color: C.copper,                          icon: 'shield-half-outline'      },
  ];

  return (
    <SafeAreaView style={S.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <ScreenHeader title="Analytics" subtitle="Performance metrics" />
      <ScrollView contentContainerStyle={S.scrollContent}>

        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
          {kpis.map(k => (
            <View key={k.label} style={{ width: '47%', backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 10, padding: 14 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                <Ionicons name={k.icon as any} size={14} color={k.color} />
                <Text style={{ fontSize: 10, color: C.muted, fontWeight: '600', letterSpacing: 0.5, flex: 1 }} numberOfLines={1}>{k.label.toUpperCase()}</Text>
              </View>
              <Text style={{ fontSize: 24, fontWeight: '800', color: k.color }}>{k.value}</Text>
            </View>
          ))}
        </View>

        <View style={[S.card, { marginBottom: 14 }]}>
          <Text style={[S.sectionHd, { marginBottom: 14 }]}>DEVICE TYPES</Text>
          {typeData.length === 0 ? (
            <Text style={{ color: C.muted, fontSize: 13 }}>No data yet.</Text>
          ) : (
            typeData.map(d => (
              <View key={d.name} style={{ marginBottom: 12 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 }}>
                  <Text style={{ fontSize: 12, color: C.text }}>{d.name}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={[S.mono, { fontSize: 12, color: C.muted }]}>{d.value}</Text>
                    <Text style={[S.mono, { fontSize: 11, color: d.color, fontWeight: '700', minWidth: 34, textAlign: 'right' }]}>{d.pct}%</Text>
                  </View>
                </View>
                <View style={{ height: 6, backgroundColor: C.dim, borderRadius: 3, overflow: 'hidden' }}>
                  <View style={{ width: `${d.pct}%`, height: '100%', backgroundColor: d.color, borderRadius: 3 }} />
                </View>
              </View>
            ))
          )}
        </View>

        <Text style={[S.sectionHd, { marginBottom: 10 }]}>STATION PERFORMANCE</Text>
        {stationPerf.length === 0 ? (
          <View style={[S.card, { alignItems: 'center', padding: 24 }]}>
            <Text style={{ color: C.muted, fontSize: 13 }}>No station data available.</Text>
          </View>
        ) : (
          stationPerf.map((s: any, i: number) => (
            <View key={s.id} style={[S.card, { marginBottom: 10 }]}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '700', color: C.text, fontSize: 13 }}>{s.name}</Text>
                  <Text style={{ color: C.muted, fontSize: 11, marginTop: 2 }}>{(s.province || '').replace(' Province', '')} · {s.officerCount || 0} officers</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={[S.mono, { fontSize: 18, fontWeight: '800', color: s.rate >= 50 ? C.ok : C.warn }]}>{s.rate}%</Text>
                  <Text style={{ fontSize: 10, color: C.muted }}>recovery</Text>
                </View>
              </View>
              <View style={{ height: 5, backgroundColor: C.dim, borderRadius: 3, overflow: 'hidden', marginBottom: 10 }}>
                <View style={{ width: `${s.rate}%`, height: '100%', backgroundColor: s.rate >= 50 ? C.ok : C.warn, borderRadius: 3 }} />
              </View>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {[['REPORTS', s.reportsReceived || 0, C.warn], ['RECOVERED', s.devicesRecovered || 0, C.ok]].map(([l, v, c]) => (
                  <View key={l as string} style={{ flex: 1, backgroundColor: C.bg, borderRadius: 6, padding: 8 }}>
                    <Text style={{ fontSize: 9, color: C.muted, fontWeight: '600', letterSpacing: 0.5 }}>{l}</Text>
                    <Text style={[S.mono, { fontSize: 16, fontWeight: '800', color: c as string, marginTop: 2 }]}>{v}</Text>
                  </View>
                ))}
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
