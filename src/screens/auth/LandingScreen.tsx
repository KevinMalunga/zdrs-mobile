
import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { C, ROLE_CFG } from '../../constants/colors';
import { S } from '../../constants/styles';
import { Badge } from '../../components/ui/index';

const ROLE_ICONS: Record<string, string> = {
  public:  'person-outline',
  officer: 'shield-half-outline',
  admin:   'settings-outline',
};

export default function LandingScreen({ onSelectRole }: any) {
  const cards = [
    { id: 'public',  title: 'Report a Device', sub: 'Citizens & device owners',  desc: 'Report theft, track recovery, receive SMS & email notifications.' },
    { id: 'officer', title: 'Police Access',   sub: 'Officers & investigators',  desc: 'Log recovered devices, run IMEI matching, send owner notifications.' },
    { id: 'admin',   title: 'Admin Console',   sub: 'System administrators',      desc: 'Full admin features available on the SDS web application.' },
  ];

  return (
    <SafeAreaView style={S.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 20 }}>
        <View style={{ alignItems: 'center', marginVertical: 32 }}>
          <View style={{ width: 72, height: 72, backgroundColor: C.copperDim, borderRadius: 36, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: C.copper, marginBottom: 16 }}>
            <Ionicons name="shield-checkmark" size={36} color={C.copper} />
          </View>
          <Text style={[S.h1, { textAlign: 'center' }]}>Stolen Device Reporting{'\n'}and Matching System</Text>
          <Text style={[S.muted, { textAlign: 'center', marginTop: 8, paddingHorizontal: 20 }]}>
            Connecting recovered devices with their rightful owners through the Zambia Police Service CID
          </Text>
        </View>

        <Text style={[S.sectionHd, { marginBottom: 14 }]}>SELECT YOUR ROLE TO CONTINUE</Text>
        {cards.map(r => {
          const rc = ROLE_CFG[r.id];
          return (
            <TouchableOpacity key={r.id} onPress={() => onSelectRole(r.id)} activeOpacity={0.85}
              style={[S.card, { borderColor: `${rc.color}50`, marginBottom: 12 }]}>
              <View style={[S.row, { marginBottom: 8 }]}>
                <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: rc.dim, alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
                  <Ionicons name={ROLE_ICONS[r.id] as any} size={20} color={rc.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[S.h3, { marginBottom: 1 }]}>{r.title}</Text>
                  <Text style={[S.muted, { fontSize: 12 }]}>{r.sub}</Text>
                </View>
                <Badge label={r.id.charAt(0).toUpperCase() + r.id.slice(1)} color={rc.color} bg={rc.dim} />
              </View>
              <Text style={[S.muted, { fontSize: 13 }]}>{r.desc}</Text>
              <Text style={{ color: C.copper, fontSize: 13, fontWeight: '700', marginTop: 10 }}>Enter system →</Text>
            </TouchableOpacity>
          );
        })}
        <Text style={[S.small, { textAlign: 'center', marginTop: 16, opacity: 0.5 }]}>© 2026 Zambia Police Service CID · Act No. 3/2021</Text>
      </ScrollView>
    </SafeAreaView>
  );
}
