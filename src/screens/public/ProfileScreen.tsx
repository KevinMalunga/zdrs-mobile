
import React from 'react';
import { View, Text, ScrollView, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C } from '../../constants/colors';
import { S } from '../../constants/styles';
import { Button } from '../../components/ui/index';

export default function ProfileScreen({ user, onLogout }: any) {
  const fields: [string, string, boolean, string?][] = [
    ['Email', user.email, true],
    ['Phone', user.phone || '—', true],
    ['NRC Number', user.nrc || '—', true],
    ['Account ID', user.id, true],
    ['Status', '● Active', false, C.ok],
    ['Registered', user.createdAt?.toDate ? user.createdAt.toDate().toISOString().split('T')[0] : (typeof user.createdAt === 'string' ? user.createdAt.split('T')[0] : '—'), true],
  ];

  return (
    <SafeAreaView style={S.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <View style={S.topBar}>
        <Text style={{ fontWeight: '800', color: C.text, fontSize: 16 }}>My Profile</Text>
      </View>
      <ScrollView contentContainerStyle={S.scrollContent}>
        <View style={S.card}>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: C.border }}>
            <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: C.greenDim, borderWidth: 2, borderColor: C.green, alignItems: 'center', justifyContent: 'center', marginRight: 14 }}>
              <Text style={{ color: C.green, fontWeight: '800', fontSize: 16 }}>
                {user.name?.split(' ').slice(0, 2).map((w: string) => w[0]).join('')}
              </Text>
            </View>
            <View>
              <Text style={{ fontWeight: '700', color: C.text, fontSize: 16 }}>{user.name}</Text>
              <Text style={{ color: C.green, fontSize: 12, marginTop: 2 }}>Public User</Text>
            </View>
          </View>
          {fields.map(([l, v, m, color]) => (
            <View key={l} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: C.dim }}>
              <Text style={{ color: C.muted, fontSize: 12 }}>{l}</Text>
              <Text style={[{ color: color || C.text, fontSize: 13 }, m && S.mono]}>{v}</Text>
            </View>
          ))}
        </View>
        <Button title="Sign Out" secondary onPress={onLogout} style={{ marginTop: 16 }} full />
      </ScrollView>
    </SafeAreaView>
  );
}
