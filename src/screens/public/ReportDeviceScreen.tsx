
import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, StatusBar, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C } from '../../constants/colors';
import { S, DEVICE_TYPES, INCIDENT_TYPES, BRANDS, COLORS_LIST } from '../../constants/styles';
import { Button, Input, Select, StepIndicator, DeviceIconText, ScreenHeader } from '../../components/ui/index';

const EMPTY = { deviceType:'', brand:'', model:'', color:'', imei:'', serial:'', incidentType:'', dateIncident:'', locationLost:'', notes:'' };

export default function ReportDeviceScreen({ navigation, user, onAddReport, prefillDevice = null, onClearPrefill }: any) {
  const isPrefilled = !!prefillDevice;
  const [step, setStep]      = useState(isPrefilled ? 2 : 1);
  const [form, setForm]      = useState(isPrefilled
    ? { ...EMPTY, deviceType:prefillDevice.deviceType, brand:prefillDevice.brand, model:prefillDevice.model, color:prefillDevice.color, imei:prefillDevice.imei || '', serial:prefillDevice.serial || '' }
    : { ...EMPTY }
  );
  const [errors, setErrors]  = useState<any>({});
  const [submitting, setSub] = useState(false);
  const set = (k: string) => (v: string) => setForm(p => ({ ...p, [k]: v }));
  const needsImei = form.deviceType === 'Mobile Phone' || form.deviceType === 'Tablet';

  const nextStep = () => {
    const e: any = {};
    if (!form.deviceType) e.deviceType = 'Required';
    if (!form.brand)      e.brand = 'Required';
    if (!form.model)      e.model = 'Required';
    if (!form.color)      e.color = 'Required';
    if (needsImei) {
      if (!form.imei)              e.imei = 'IMEI required for phones/tablets';
      else if (!/^\d{15}\/\d{2}$/.test(form.imei)) e.imei = 'IMEI format must be 15 digits / 2 digits (e.g. 123456789876543/21)';
    }
    if (!form.serial)     e.serial = 'Required (enter N/A if unknown)';
    setErrors(e); if (!Object.keys(e).length) setStep(2);
  };

  const submit = async () => {
    const e: any = {};
    if (!form.incidentType) e.incidentType = 'Required';
    if (!form.dateIncident) e.dateIncident = 'Date required';
    if (!form.locationLost) e.locationLost = 'Location required';
    setErrors(e); if (Object.keys(e).length) return;

    setSub(true);
    try {
      await onAddReport({
        deviceType:   form.deviceType,
        brand:        form.brand,
        model:        form.model,
        color:        form.color,
        imei:         form.imei   || '',
        serial:       form.serial || '',
        incidentType: form.incidentType,
        dateIncident: form.dateIncident,
        locationLost: form.locationLost,
        notes:        form.notes  || '',
        ownerName:    user?.name  || '',
        ownerPhone:   user?.phone || '',
        ownerEmail:   user?.email || '',
      });
      if (onClearPrefill) onClearPrefill();
      Alert.alert('Report Filed ✓',
        'Your report has been submitted. You will be notified by SMS and email if your device is found.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]);
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Failed to submit report. Please try again.');
    } finally {
      setSub(false);
    }
  };

  return (
    <SafeAreaView style={S.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <ScreenHeader title="Report Stolen Device" onBack={() => { if (onClearPrefill) onClearPrefill(); navigation.goBack(); }} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={S.scrollContent}>
          <Text style={[S.muted, { marginBottom: 16 }]}>IMEI is matched automatically against all recovered devices.</Text>

          {isPrefilled && (
            <View style={{ backgroundColor: C.copperDim, borderWidth: 1, borderColor: `${C.copper}50`, borderRadius: 9, padding: 12, marginBottom: 16, flexDirection: 'row', alignItems: 'center' }}>
              <DeviceIconText type={prefillDevice.deviceType} />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={{ color: C.copper, fontWeight: '700', fontSize: 13 }}>{prefillDevice.brand} {prefillDevice.model}</Text>
                <Text style={{ color: C.muted, fontSize: 11.5 }}>Device details pre-filled — add incident info below</Text>
              </View>
            </View>
          )}

          <StepIndicator step={step} labels={isPrefilled ? ['Device ✓ (pre-filled)', 'Incident Details'] : ['Device Info', 'Incident Details']} />

          {step === 1 && (
            <View style={S.card}>
              <Text style={{ color: C.copper, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 14 }}>STEP 1 — DEVICE INFORMATION</Text>
              <Select label="DEVICE TYPE" value={form.deviceType} options={DEVICE_TYPES} onSelect={v => { set('deviceType')(v); set('imei')(''); }} error={errors.deviceType} />
              <Select label="BRAND"       value={form.brand}      options={BRANDS}        onSelect={set('brand')}  error={errors.brand} />
              <Input  label="MODEL"       value={form.model}      onChangeText={set('model')}  placeholder="e.g. Galaxy A54" error={errors.model} />
              <Select label="COLOR"       value={form.color}      options={COLORS_LIST}   onSelect={set('color')}  error={errors.color} />
              {needsImei && <Input label="IMEI NUMBER" value={form.imei} onChangeText={set('imei')} placeholder="e.g. 123456789876543/21" maxLength={18} error={errors.imei} hint="Format: 15 digits / 2 digits — dial *#06# to find" />}
              <Input label="SERIAL NUMBER" value={form.serial} onChangeText={set('serial')} placeholder="Settings › About · N/A if unknown" error={errors.serial} />
              <Button title="Next: Incident Details →" onPress={nextStep} full />
            </View>
          )}

          {step === 2 && (
            <View style={S.card}>
              <Text style={{ color: C.copper, fontSize: 11, fontWeight: '700', letterSpacing: 1, marginBottom: 14 }}>INCIDENT DETAILS</Text>
              <View style={{ backgroundColor: C.bg, borderRadius: 8, padding: 10, marginBottom: 14, flexDirection: 'row', alignItems: 'center' }}>
                <DeviceIconText type={form.deviceType} />
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={{ fontWeight: '700', color: C.text }}>{form.brand} {form.model}</Text>
                  <Text style={{ color: C.muted, fontSize: 12 }}>{form.deviceType}{form.imei && form.imei !== 'N/A' ? ` · IMEI: ${form.imei}` : ''}</Text>
                </View>
                {!isPrefilled && <TouchableOpacity onPress={() => { setStep(1); setErrors({}); }}><Text style={{ color: C.copper, fontSize: 12 }}>Edit</Text></TouchableOpacity>}
              </View>
              <Select label="INCIDENT TYPE" value={form.incidentType} options={INCIDENT_TYPES} onSelect={set('incidentType')} error={errors.incidentType} />
              <Input label="DATE OF INCIDENT (YYYY-MM-DD)" value={form.dateIncident} onChangeText={set('dateIncident')} placeholder="e.g. 2026-05-20" error={errors.dateIncident} />
              <Input label="LOCATION STOLEN / LOST"        value={form.locationLost} onChangeText={set('locationLost')} placeholder="e.g. Manda Hill Mall, Lusaka" error={errors.locationLost} />
              <Input label="ADDITIONAL NOTES (OPTIONAL)"   value={form.notes}        onChangeText={set('notes')}        placeholder="Describe what happened…" multiline numberOfLines={3} />
              <View style={{ flexDirection: 'row', gap: 10 }}>
                {!isPrefilled && <Button title="← Back" secondary onPress={() => { setStep(1); setErrors({}); }} style={{ flex: 1 }} />}
                <Button title={submitting ? 'Submitting…' : 'Submit Report'} onPress={submit} loading={submitting} style={{ flex: 2 }} />
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
