
import React, { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, StatusBar, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../constants/colors';
import { S, DEVICE_TYPES, BRANDS, COLORS_LIST } from '../../constants/styles';
import { Button, Input, Select, ScreenHeader, DeviceIconText } from '../../components/ui/index';
import { registerDevice } from '../../services/firebase';

const EMPTY = { deviceType: '', brand: '', model: '', color: '', imei: '', serial: '', purchaseDate: '', notes: '' };

export default function RegisterDeviceScreen({ user, onRegister }: any) {
  const [form, setForm]      = useState({ ...EMPTY });
  const [errors, setErrors]  = useState<any>({});
  const [submitting, setSub] = useState(false);
  const set = (k: string) => (v: string) => setForm(p => ({ ...p, [k]: v }));
  const needsImei = form.deviceType === 'Mobile Phone' || form.deviceType === 'Tablet';

  const handleSubmit = async () => {
    const e: any = {};
    if (!form.deviceType) e.deviceType = 'Required';
    if (!form.brand)      e.brand = 'Required';
    if (!form.model)      e.model = 'Required';
    if (!form.color)      e.color = 'Required';
    if (needsImei) {
      if (!form.imei)              e.imei = 'IMEI required for phones/tablets';
      else if (!/^\d{15}\/\d{2}$/.test(form.imei)) e.imei = 'IMEI format must be 15 digits / 2 digits (e.g. 123456789876543/21)';
    }
    if (!form.serial)     e.serial = 'Required (N/A if unknown)';
    setErrors(e);
    if (Object.keys(e).length) return;

    setSub(true);
    try {
      const device = await registerDevice({
        deviceType:   form.deviceType,
        brand:        form.brand,
        model:        form.model,
        color:        form.color,
        imei:         form.imei  || '',
        serial:       form.serial,
      }, user);
      onRegister(device);
      setForm({ ...EMPTY });
      Alert.alert('Device Registered',
        `Your ${device.brand} ${device.model} is now registered.\n\nIf it is ever stolen, open My Devices and tap "Mark as Stolen" to file a report instantly.`,
        [{ text: 'OK' }]);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to register device. Please try again.');
    } finally {
      setSub(false);
    }
  };

  return (
    <SafeAreaView style={S.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <ScreenHeader title="Register a Device" subtitle="Store details now — report theft in seconds later" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={S.scrollContent}>
          <View style={{ backgroundColor: C.copperDim, borderWidth: 1, borderColor: `${C.copper}50`, borderRadius: 9, padding: 14, marginBottom: 18, flexDirection: 'row', alignItems: 'flex-start' }}>
            <Ionicons name="information-circle-outline" size={18} color={C.copper} style={{ marginRight: 10, marginTop: 1 }} />
            <View style={{ flex: 1 }}>
              <Text style={{ color: C.copper, fontWeight: '700', fontSize: 13, marginBottom: 4 }}>Why register your device?</Text>
              <Text style={{ color: C.muted, fontSize: 12.5, lineHeight: 18 }}>
                Pre-registration lets police verify you are the legitimate owner when a recovered device is found. It also makes reporting much faster if your device is stolen.
              </Text>
            </View>
          </View>

          <View style={S.card}>
            <Text style={{ color: C.copper, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 14 }}>DEVICE DETAILS</Text>
            <Select label="DEVICE TYPE" value={form.deviceType} options={DEVICE_TYPES} onSelect={v => { set('deviceType')(v); set('imei')(''); }} error={errors.deviceType} />
            <Select label="BRAND"       value={form.brand}      options={BRANDS}        onSelect={set('brand')}  error={errors.brand} />
            <Input  label="MODEL"       value={form.model}      onChangeText={set('model')}  placeholder="e.g. Galaxy A54"   error={errors.model} />
            <Select label="COLOR"       value={form.color}      options={COLORS_LIST}   onSelect={set('color')}  error={errors.color} />
            {needsImei && (
              <Input label="IMEI NUMBER" value={form.imei} onChangeText={set('imei')} placeholder="e.g. 123456789876543/21" maxLength={18} error={errors.imei} hint="Format: 15 digits / 2 digits — dial *#06# to display" />
            )}
            <Input label="SERIAL NUMBER"            value={form.serial}      onChangeText={set('serial')}      placeholder="Settings › About · N/A if unknown" error={errors.serial} />
            <Input label="PURCHASE DATE (OPTIONAL)" value={form.purchaseDate} onChangeText={set('purchaseDate')} placeholder="YYYY-MM-DD" hint="Helps prove ownership" />
            <Input label="NOTES (OPTIONAL)"         value={form.notes}       onChangeText={set('notes')}       placeholder="Where you bought it, any distinguishing marks…" multiline numberOfLines={2} />
          </View>

          <View style={{ borderLeftWidth: 2, borderLeftColor: C.border, paddingLeft: 12, marginVertical: 14 }}>
            <Text style={[S.small, { lineHeight: 16 }]}>Device information is stored securely and only accessible to you and authorised Zambia Police Service officers. Protected under the Data Protection Act No. 3 of 2021.</Text>
          </View>

          <Button title={submitting ? 'Registering…' : 'Register Device'} onPress={handleSubmit} loading={submitting} full />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
