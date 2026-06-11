
import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, StatusBar, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../constants/colors';
import { S, DEVICE_TYPES, BRANDS, COLORS_LIST, CONDITIONS, REC_METHODS } from '../../constants/styles';
import { Button, Input, Select, StepIndicator, DeviceIconText, ScreenHeader } from '../../components/ui/index';

const EMPTY = { deviceType: '', brand: '', model: '', color: '', imei: '', serial: '', condition: '', recoveryMethod: '', dateFound: '', locationFound: '', caseRef: '', notes: '' };

export default function LogRecoveryScreen({ navigation, user, onSubmit }: any) {
  const [step, setStep]      = useState(1);
  const [form, setForm]      = useState({ ...EMPTY });
  const [errors, setErrors]  = useState<any>({});
  const [submitting, setSub] = useState(false);
  const set = (k: string) => (v: string) => setForm(p => ({ ...p, [k]: v }));
  const needsImei = form.deviceType === 'Mobile Phone' || form.deviceType === 'Tablet';

  const nextStep = () => {
    const e: any = {};
    if (!form.deviceType) e.deviceType = 'Required';
    if (!form.brand)      e.brand = 'Required';
    if (!form.model)      e.model = 'Required';
    if (!form.condition)  e.condition = 'Required';
    if (needsImei) {
      if (!form.imei.trim()) e.imei = 'IMEI required — critical for auto-matching';
      else if (!/^\d{15}\/\d{2}$/.test(form.imei.trim())) e.imei = 'Format: 15 digits / 2 digits (e.g. 123456789876543/21)';
    }
    if (!form.serial)     e.serial = 'Required (N/A if unknown)';
    setErrors(e); if (!Object.keys(e).length) setStep(2);
  };

  const submit = async () => {
    const e: any = {};
    if (!form.recoveryMethod) e.recoveryMethod = 'Required';
    if (!form.dateFound)      e.dateFound = 'Date required';
    if (!form.locationFound)  e.locationFound = 'Location required';
    if (!form.caseRef)        e.caseRef = 'OB/case reference required';
    setErrors(e); if (Object.keys(e).length) return;

    setSub(true);
    try {
      await onSubmit({
        deviceType:     form.deviceType,
        brand:          form.brand,
        model:          form.model,
        color:          form.color       || '',
        imei:           form.imei        || '',
        serial:         form.serial      || '',
        condition:      form.condition,
        recoveryMethod: form.recoveryMethod,
        dateFound:      form.dateFound,
        locationFound:  form.locationFound,
        caseRef:        form.caseRef,
        notes:          form.notes       || '',
        badge:          user?.badge      || '',
      });
      Alert.alert('Recovery Logged ✓', 'IMEI matching will run automatically.', [
        { text: 'OK', onPress: () => { setStep(1); setForm({ ...EMPTY }); navigation.navigate('Overview'); } },
      ]);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to log recovery. Please try again.');
    } finally {
      setSub(false);
    }
  };

  return (
    <SafeAreaView style={S.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <ScreenHeader title="Log Recovered Device" subtitle="IMEI matched automatically on submission" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={S.scrollContent}>
          <View style={{ backgroundColor: C.blueDim, borderRadius: 8, padding: 12, marginBottom: 16, flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="shield-half-outline" size={18} color={C.blue} style={{ marginRight: 10 }} />
            <View>
              <Text style={{ color: C.blue, fontWeight: '700', fontSize: 13 }}>{user.rank} {user.name} · {user.station || user.stationId}</Text>
              <Text style={{ color: C.muted, fontSize: 12 }}>Badge {user.badge}</Text>
            </View>
          </View>
          <StepIndicator step={step} labels={['Device Info', 'Recovery Details']} />

          {step === 1 && (
            <View style={S.card}>
              <Text style={{ color: C.copper, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 14 }}>STEP 1 — DEVICE INFORMATION</Text>
              <Select label="DEVICE TYPE" value={form.deviceType} options={DEVICE_TYPES} onSelect={v => { set('deviceType')(v); set('imei')(''); }} error={errors.deviceType} />
              <Select label="BRAND"       value={form.brand}      options={BRANDS}        onSelect={set('brand')}      error={errors.brand} />
              <Input  label="MODEL"       value={form.model}      onChangeText={set('model')}      placeholder="e.g. Galaxy A32"  error={errors.model} />
              <Select label="COLOR"       value={form.color}      options={COLORS_LIST}   onSelect={set('color')} />
              <Select label="CONDITION"   value={form.condition}  options={CONDITIONS}    onSelect={set('condition')}  error={errors.condition} />
              {needsImei && <Input label="IMEI NUMBER — CRITICAL FOR MATCHING" value={form.imei} onChangeText={set('imei')} placeholder="e.g. 123456789876543/21" error={errors.imei} hint="Format: 15 digits / 2 digits — must match exactly for auto-matching" />}
              <Input label="SERIAL NUMBER" value={form.serial} onChangeText={set('serial')} placeholder="N/A if unknown" error={errors.serial} />
              <Button title="Next: Recovery Details →" onPress={nextStep} full />
            </View>
          )}

          {step === 2 && (
            <View style={S.card}>
              <Text style={{ color: C.copper, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 14 }}>STEP 2 — RECOVERY DETAILS</Text>
              <View style={{ backgroundColor: C.bg, borderRadius: 7, padding: 10, marginBottom: 14, flexDirection: 'row', alignItems: 'center' }}>
                <DeviceIconText type={form.deviceType} />
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={{ fontWeight: '700', color: C.text }}>{form.brand} {form.model}</Text>
                  <Text style={{ color: C.muted, fontSize: 12 }}>{form.deviceType}{form.imei ? ` · IMEI: ${form.imei}` : ''}</Text>
                </View>
                <TouchableOpacity onPress={() => { setStep(1); setErrors({}); }}><Text style={{ color: C.copper, fontSize: 12 }}>Edit</Text></TouchableOpacity>
              </View>
              <Select label="RECOVERY METHOD" value={form.recoveryMethod} options={REC_METHODS} onSelect={set('recoveryMethod')} error={errors.recoveryMethod} />
              <Input label="DATE FOUND (YYYY-MM-DD)"               value={form.dateFound}      onChangeText={set('dateFound')}      placeholder="e.g. 2026-05-20"            error={errors.dateFound} />
              <Input label="LOCATION WHERE DEVICE WAS FOUND"       value={form.locationFound}  onChangeText={set('locationFound')}  placeholder="e.g. Kamwala Market, Lusaka" error={errors.locationFound} />
              <Input label="OB / CASE REFERENCE NUMBER"            value={form.caseRef}        onChangeText={set('caseRef')}        placeholder="e.g. OB-2026-1234"          error={errors.caseRef} />
              <Input label="NOTES (OPTIONAL)"                      value={form.notes}          onChangeText={set('notes')}          placeholder="Describe circumstances…" multiline numberOfLines={3} />
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Button title="← Back" secondary onPress={() => { setStep(1); setErrors({}); }} style={{ flex: 1 }} />
                <Button title={submitting ? 'Logging…' : 'Submit Recovery'} onPress={submit} loading={submitting} style={{ flex: 2 }} />
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
