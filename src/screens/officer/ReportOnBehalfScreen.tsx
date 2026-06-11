
import React, { useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, StatusBar, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../constants/colors';
import { S, DEVICE_TYPES, INCIDENT_TYPES, BRANDS, COLORS_LIST } from '../../constants/styles';
import { Button, Input, Select, StepIndicator, ScreenHeader } from '../../components/ui/index';

const EMPTY = {
  ownerName: '', ownerPhone: '', ownerEmail: '', ownerNrc: '',
  deviceType: '', brand: '', model: '', color: '', imei: '', serial: '',
  incidentType: '', dateIncident: '', locationLost: '', notes: '',
};

export default function ReportOnBehalfScreen({ navigation, user, onSubmit }: any) {
  const [step, setStep]       = useState(1);
  const [form, setForm]       = useState({ ...EMPTY });
  const [errors, setErrors]   = useState<any>({});
  const [submitting, setSub]  = useState(false);
  const set = (k: string) => (v: string) => setForm(p => ({ ...p, [k]: v }));
  const needsImei = form.deviceType === 'Mobile Phone' || form.deviceType === 'Tablet';

  const nextStep = () => {
    const e: any = {};
    if (!form.ownerName.trim())  e.ownerName  = 'Owner name is required';
    if (!form.ownerPhone.trim()) e.ownerPhone = 'Phone number is required';
    if (!form.ownerNrc.trim())   e.ownerNrc   = 'NRC number is required';
    if (!form.deviceType)        e.deviceType  = 'Required';
    if (!form.brand)             e.brand       = 'Required';
    if (!form.model.trim())      e.model       = 'Required';
    if (!form.color)             e.color       = 'Required';
    if (needsImei) {
      if (!form.imei.trim()) e.imei = 'IMEI required for phones/tablets';
      else if (!/^\d{15}\/\d{2}$/.test(form.imei.trim())) e.imei = 'Format: 15 digits / 2 digits';
    }
    if (!form.serial.trim())     e.serial = 'Required (N/A if unknown)';
    setErrors(e);
    if (!Object.keys(e).length) setStep(2);
  };

  const submit = async () => {
    const e: any = {};
    if (!form.incidentType)          e.incidentType = 'Required';
    if (!form.dateIncident)          e.dateIncident = 'Date required';
    if (!form.locationLost.trim())   e.locationLost = 'Location required';
    setErrors(e);
    if (Object.keys(e).length) return;

    setSub(true);
    try {
      await onSubmit({
        ...form,
        reportedByOfficer: user.name,
        reportedByBadge: user.badge,
        station: user.station || user.stationId || '',
      });
      Alert.alert(
        'Report Filed',
        `Stolen device report filed for ${form.ownerName}'s ${form.brand} ${form.model}. IMEI matching will run automatically.`,
        [{ text: 'OK', onPress: () => { setStep(1); setForm({ ...EMPTY }); navigation.goBack(); } }],
      );
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to submit report.');
    } finally {
      setSub(false);
    }
  };

  return (
    <SafeAreaView style={S.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <ScreenHeader title="Report for Citizen" subtitle="File a stolen device report on behalf of a citizen" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={S.scrollContent}>
          <View style={{ backgroundColor: C.blueDim, borderRadius: 8, padding: 12, marginBottom: 16, flexDirection: 'row', alignItems: 'center' }}>
            <Ionicons name="shield-half-outline" size={18} color={C.blue} style={{ marginRight: 10 }} />
            <View>
              <Text style={{ color: C.blue, fontWeight: '700', fontSize: 13 }}>Filing as: {user.rank} {user.name} · {user.station || user.stationId}</Text>
              <Text style={{ color: C.muted, fontSize: 12 }}>Badge {user.badge}</Text>
            </View>
          </View>
          <StepIndicator step={step} labels={['Citizen & Device', 'Incident Details']} />

          {step === 1 && (
            <View style={S.card}>
              <Text style={{ color: C.copper, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 14 }}>STEP 1 — CITIZEN & DEVICE INFO</Text>

              <Text style={{ color: C.muted, fontSize: 10, fontWeight: '700', letterSpacing: 0.5, marginBottom: 8 }}>CITIZEN DETAILS</Text>
              <Input label="FULL NAME"     value={form.ownerName}  onChangeText={set('ownerName')}  placeholder="As on NRC"            error={errors.ownerName} />
              <Input label="NRC NUMBER"    value={form.ownerNrc}   onChangeText={set('ownerNrc')}   placeholder="e.g. 123456/78/1"     error={errors.ownerNrc} />
              <Input label="PHONE NUMBER"  value={form.ownerPhone} onChangeText={set('ownerPhone')} placeholder="+260 9XX XXX XXX"     keyboardType="phone-pad" error={errors.ownerPhone} />
              <Input label="EMAIL (OPTIONAL)" value={form.ownerEmail} onChangeText={set('ownerEmail')} placeholder="citizen@example.com" keyboardType="email-address" autoCapitalize="none" />

              <View style={{ height: 1, backgroundColor: C.border, marginVertical: 14 }} />

              <Text style={{ color: C.muted, fontSize: 10, fontWeight: '700', letterSpacing: 0.5, marginBottom: 8 }}>DEVICE INFORMATION</Text>
              <Select label="DEVICE TYPE" value={form.deviceType} options={DEVICE_TYPES} onSelect={v => { set('deviceType')(v); set('imei')(''); }} error={errors.deviceType} />
              <Select label="BRAND"       value={form.brand}      options={BRANDS}       onSelect={set('brand')}  error={errors.brand} />
              <Input  label="MODEL"       value={form.model}      onChangeText={set('model')}      placeholder="e.g. Galaxy A54"  error={errors.model} />
              <Select label="COLOR"       value={form.color}      options={COLORS_LIST}  onSelect={set('color')}  error={errors.color} />
              {needsImei && <Input label="IMEI NUMBER" value={form.imei} onChangeText={set('imei')} placeholder="e.g. 123456789876543/21" error={errors.imei} hint="Format: 15 digits / 2 digits" />}
              <Input label="SERIAL NUMBER" value={form.serial} onChangeText={set('serial')} placeholder="N/A if unknown" error={errors.serial} />

              <Button title="Next: Incident Details →" onPress={nextStep} full />
            </View>
          )}

          {step === 2 && (
            <View style={S.card}>
              <Text style={{ color: C.copper, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 14 }}>STEP 2 — INCIDENT DETAILS</Text>
              <View style={{ backgroundColor: C.bg, borderRadius: 7, padding: 10, marginBottom: 14 }}>
                <Text style={{ fontWeight: '700', color: C.text, fontSize: 13 }}>{form.ownerName}</Text>
                <Text style={{ color: C.muted, fontSize: 12 }}>{form.brand} {form.model} · {form.deviceType}{form.imei ? ` · IMEI: ${form.imei}` : ''}</Text>
              </View>

              <Select label="INCIDENT TYPE"           value={form.incidentType}  options={INCIDENT_TYPES} onSelect={set('incidentType')} error={errors.incidentType} />
              <Input  label="DATE OF INCIDENT (YYYY-MM-DD)" value={form.dateIncident} onChangeText={set('dateIncident')} placeholder="e.g. 2026-06-08" error={errors.dateIncident} />
              <Input  label="LOCATION STOLEN / LOST"  value={form.locationLost}  onChangeText={set('locationLost')}  placeholder="e.g. Cairo Road, Lusaka" error={errors.locationLost} />
              <Input  label="ADDITIONAL NOTES (OPTIONAL)" value={form.notes} onChangeText={set('notes')} placeholder="Citizen's account of what happened..." multiline numberOfLines={3} />

              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Button title="← Back" secondary onPress={() => { setStep(1); setErrors({}); }} style={{ flex: 1 }} />
                <Button title={submitting ? 'Submitting…' : 'File Report'} onPress={submit} loading={submitting} style={{ flex: 2 }} />
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
