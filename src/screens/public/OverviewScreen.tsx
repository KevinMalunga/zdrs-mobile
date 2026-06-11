
import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../constants/colors';
import { S } from '../../constants/styles';
import { StatRow, Badge } from '../../components/ui/index';

export default function OverviewScreen({ navigation, user, myReports, notifications, registeredDevices = [] }: any) {
  const matched   = myReports.filter((r: any) => ['Matched','Owner Notified','Recovered'].includes(r.status));
  const notified  = myReports.filter((r: any) => r.status === 'Owner Notified');
  const safeDevs  = registeredDevices.filter((d: any) => d.status === 'Safe');
  const stolenDevs= registeredDevices.filter((d: any) => d.status === 'Stolen');
  return (
    <SafeAreaView style={S.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <View style={S.topBar}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Ionicons name="shield-checkmark" size={20} color={C.copper} />
          <Text style={{ fontWeight: '800', color: C.text, fontSize: 15 }}>ZDRS</Text>
        </View>
        <View style={{ flex: 1 }} />
        <Badge label="Public User" color={C.green} bg={C.greenDim} />
      </View>
      <ScrollView contentContainerStyle={S.scrollContent}>

        <Text style={S.h2}>Hello, {user?.name?.split(' ')[0]}</Text>
        <Text style={[S.muted, { marginBottom: 16 }]}>Your ZDRS citizen dashboard</Text>

        {notified.length > 0 && (
          <View style={{ backgroundColor: C.infoDim, borderWidth: 1, borderColor: `${C.info}40`, borderRadius: 10, padding: 14, marginBottom: 14, flexDirection: 'row', alignItems: 'flex-start' }}>
            <Ionicons name="mail" size={20} color={C.info} style={{ marginRight: 10, marginTop: 1 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: C.info, fontWeight: '700', fontSize: 14, marginBottom: 4 }}>Notification received!</Text>
              <Text style={{ color: C.muted, fontSize: 13 }}>Your device was recovered. Check My Devices for details and visit the station.</Text>
            </View>
          </View>
        )}

        {matched.length > 0 && notified.length === 0 && (
          <TouchableOpacity onPress={() => navigation.navigate('MyReports')} style={{ backgroundColor: C.okDim, borderWidth: 1, borderColor: `${C.ok}40`, borderRadius: 10, padding: 14, marginBottom: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="checkmark-circle-outline" size={20} color={C.ok} />
              <View style={{ flex: 1 }}>
                <Text style={{ color: C.ok, fontWeight: '700', fontSize: 14, marginBottom: 3 }}>Device match found!</Text>
                <Text style={{ color: C.muted, fontSize: 12.5 }}>Police have recovered a device matching yours. Verification in progress.</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={C.ok} />
            </View>
          </TouchableOpacity>
        )}

        {stolenDevs.length > 0 && notified.length === 0 && (
          <TouchableOpacity onPress={() => navigation.navigate('Devices')} style={{ backgroundColor: C.errDim, borderWidth: 1, borderColor: `${C.err}40`, borderRadius: 10, padding: 14, marginBottom: 14 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Ionicons name="warning-outline" size={18} color={C.err} />
                <View style={{ flex: 1 }}>
                  <Text style={{ color: C.err, fontWeight: '700', fontSize: 14, marginBottom: 3 }}>{stolenDevs.length} device{stolenDevs.length > 1 ? 's' : ''} reported stolen</Text>
                  <Text style={{ color: C.muted, fontSize: 12.5 }}>Tap to view status and track recovery.</Text>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color={C.err} />
            </View>
          </TouchableOpacity>
        )}

        <StatRow stats={[
          { label: 'REGISTERED',    value: registeredDevices.length, color: C.blue,   sub: `${safeDevs.length} safe` },
          { label: 'REPORTS FILED', value: myReports.length,         color: C.copper  },
          { label: 'MATCHED',       value: matched.length,           color: C.ok,     sub: matched.length ? 'Device found!' : 'Awaiting match' },
          { label: 'NOTIFIED',      value: notified.length,          color: C.cyan,   sub: notified.length ? 'Check your phone' : 'Awaiting match' },
        ]} />

        <Text style={[S.sectionHd, { marginBottom: 12 }]}>QUICK ACTIONS</Text>

        <TouchableOpacity onPress={() => navigation.navigate('Devices')} style={[S.card, { borderColor: `${C.blue}40`, marginBottom: 10 }]}>
          <Ionicons name="phone-portrait-outline" size={24} color={C.blue} style={{ marginBottom: 8 }} />
          <Text style={S.h3}>My Devices</Text>
          <Text style={S.muted}>{registeredDevices.length === 0 ? 'Register a device to report theft instantly with one tap.' : `${registeredDevices.length} registered · ${safeDevs.length} safe · ${stolenDevs.length} stolen`}</Text>
          <Text style={{ color: C.blue, fontWeight: '700', marginTop: 10, fontSize: 13 }}>Open →</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('RegisterDevice')} style={[S.card, { marginBottom: 10 }]}>
          <Ionicons name="add-circle-outline" size={24} color={C.copper} style={{ marginBottom: 8 }} />
          <Text style={S.h3}>Register a Device</Text>
          <Text style={S.muted}>Store your device's IMEI now. Report theft in seconds if it happens later.</Text>
          <Text style={{ color: C.copper, fontWeight: '700', marginTop: 10, fontSize: 13 }}>Register →</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('ReportDevice', {})} style={[S.card, { marginBottom: 10 }]}>
          <Ionicons name="document-text-outline" size={24} color={C.muted} style={{ marginBottom: 8 }} />
          <Text style={S.h3}>Report Stolen Device</Text>
          <Text style={S.muted}>File a manual report for a device not yet registered in your account.</Text>
          <Text style={{ color: C.muted, fontWeight: '700', marginTop: 10, fontSize: 13 }}>Start report →</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('MyReports')} style={[S.card, { marginBottom: 10 }]}>
          <Ionicons name="list-outline" size={24} color={C.info} style={{ marginBottom: 8 }} />
          <Text style={S.h3}>My Reports</Text>
          <Text style={S.muted}>{myReports.length === 0 ? 'Your filed reports and their recovery status will appear here.' : `${myReports.length} filed · ${matched.length} matched`}</Text>
          <Text style={{ color: C.info, fontWeight: '700', marginTop: 10, fontSize: 13 }}>View →</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}
