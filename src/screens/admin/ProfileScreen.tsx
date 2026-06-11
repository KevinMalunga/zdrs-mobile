
import React from 'react';
import { View, Text, ScrollView, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C } from '../../constants/colors';
import { S } from '../../constants/styles';
import { Button, ScreenHeader } from '../../components/ui/index';

export default function AdminProfileScreen({ user, onLogout }: any) {
  const fields: [string, string, boolean, string?][] = [
    ['Email',      user?.email,                true],
    ['Department', user?.department || '—',    false],
    ['Account ID', user?.id,                   true],
    ['Role',       'Administrator',            false, C.purple],
    ['Status',     '● Active',                false, C.ok],
  ];
  return (
    <SafeAreaView style={S.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <ScreenHeader title="My Profile" />
      <ScrollView contentContainerStyle={S.scrollContent}>
        <View style={S.card}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: C.border }}>
            <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: C.purpleDim, borderWidth: 2, borderColor: C.purple, alignItems: 'center', justifyContent: 'center', marginRight: 14 }}>
              <Text style={{ color: C.purple, fontWeight: '800', fontSize: 16 }}>
                {user?.name?.split(' ').slice(0, 2).map((w: string) => w[0]).join('')}
              </Text>
            </View>
            <View>
              <Text style={{ fontWeight: '700', color: C.text, fontSize: 16 }}>{user?.name}</Text>
              <Text style={{ color: C.purple, fontSize: 12, marginTop: 2 }}>Administrator</Text>
            </View>
          </View>
          {fields.map(([l, v, m, color]) => (
            <View key={l} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: C.dim }}>
              <Text style={{ color: C.muted, fontSize: 12 }}>{l}</Text>
              <Text style={[{ color: color || C.text, fontSize: 13 }, m && S.mono]}>{v}</Text>
            </View>
          ))}
        </View>
        <View style={[S.card, { marginTop: 14 }]}>
          <Text style={{ color: C.muted, fontSize: 12, lineHeight: 18 }}>
            Admin read-only view. Full management features including user accounts, station configuration, and system settings are available on the ZDRS Web Application.
          </Text>
        </View>
        <Button title="Sign Out" secondary onPress={onLogout} style={{ marginTop: 16 }} full />
      </ScrollView>
    </SafeAreaView>
  );
}
