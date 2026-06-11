
import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../constants/colors';
import { S } from '../../constants/styles';
import { Badge, StatRow } from '../../components/ui/index';

export default function OfficerOverviewScreen({ navigation, user, stolenReports, recoveredDevices, allMatches, notifications, pendingCount }: any) {
  return (
    <SafeAreaView style={S.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <View style={S.topBar}>
        <View>
          <Text style={{ fontWeight: '800', color: C.text, fontSize: 15 }}>{user.rank} {user.name?.split(' ').at(-1)}</Text>
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 4 }}>
            <Badge label={`Badge: ${user.badge}`} color={C.blue} bg={C.blueDim} />
            <Badge label={user.station} color={C.muted} bg={C.up} />
          </View>
        </View>
      </View>
      <ScrollView contentContainerStyle={S.scrollContent}>
        <StatRow stats={[
          { label: 'STOLEN REPORTS', value: stolenReports.length, color: C.warn },
          { label: 'RECOVERED', value: recoveredDevices.length, color: C.copper },
          { label: 'MATCHES', value: allMatches.length, color: C.ok, sub: `${pendingCount} pending` },
          { label: 'NOTIFIED', value: notifications.length, color: C.cyan },
        ]} />
        {pendingCount > 0 && (
          <TouchableOpacity onPress={() => navigation.navigate('Matches')} style={{ backgroundColor: C.okDim, borderWidth: 1, borderColor: `${C.ok}40`, borderRadius: 10, padding: 14, marginBottom: 14 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flex: 1, flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                <Ionicons name="checkmark-circle-outline" size={18} color={C.ok} style={{ marginTop: 1 }} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: C.ok, fontWeight: '700', fontSize: 14, marginBottom: 3 }}>{pendingCount} match{pendingCount > 1 ? 'es' : ''} awaiting verification</Text>
                  <Text style={{ color: C.muted, fontSize: 13 }}>Review and confirm, then send owner notifications.</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color={C.ok} />
            </View>
          </TouchableOpacity>
        )}
        <Text style={[S.sectionHd, { marginBottom: 12 }]}>TOOLS</Text>
        <TouchableOpacity onPress={() => navigation.navigate('ReportOnBehalf')} style={[S.card, { borderColor: `${C.blue}40` }]}>
          <Ionicons name="person-add-outline" size={24} color={C.blue} style={{ marginBottom: 8 }} />
          <Text style={S.h3}>Report for Citizen</Text>
          <Text style={S.muted}>File a stolen device report on behalf of a citizen who visits the station.</Text>
          <Text style={{ color: C.blue, fontWeight: '700', marginTop: 10, fontSize: 13 }}>Open form →</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('Matches')} style={[S.card, { borderColor: `${C.copper}40` }]}>
          <Ionicons name="git-compare-outline" size={24} color={C.copper} style={{ marginBottom: 8 }} />
          <Text style={S.h3}>IMEI Match Review</Text>
          <Text style={S.muted}>{allMatches.length} total matches · {pendingCount} pending your review.</Text>
          <Text style={{ color: C.copper, fontWeight: '700', marginTop: 10, fontSize: 13 }}>Open engine →</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('LogRecovery')} style={S.card}>
          <Ionicons name="log-in-outline" size={24} color={C.muted} style={{ marginBottom: 8 }} />
          <Text style={S.h3}>Log Recovered Device</Text>
          <Text style={S.muted}>Record a device found at your station — triggers IMEI matching.</Text>
          <Text style={{ color: C.muted, fontWeight: '700', marginTop: 10, fontSize: 13 }}>Open form →</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('RecoveredDevices')} style={S.card}>
          <Ionicons name="archive-outline" size={24} color={C.muted} style={{ marginBottom: 8 }} />
          <Text style={S.h3}>Recovered Devices</Text>
          <Text style={S.muted}>{recoveredDevices.length} device{recoveredDevices.length !== 1 ? 's' : ''} logged at your station.</Text>
          <Text style={{ color: C.muted, fontWeight: '700', marginTop: 10, fontSize: 13 }}>View all →</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('Notifications')} style={S.card}>
          <Ionicons name="mail-outline" size={24} color={C.muted} style={{ marginBottom: 8 }} />
          <Text style={S.h3}>Notification History</Text>
          <Text style={S.muted}>{notifications.length} notification{notifications.length !== 1 ? 's' : ''} sent to device owners.</Text>
          <Text style={{ color: C.muted, fontWeight: '700', marginTop: 10, fontSize: 13 }}>View all →</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
