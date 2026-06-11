
import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C } from '../../constants/colors';
import { S } from '../../constants/styles';
import { Button, Input } from '../../components/ui/index';
import { registerUser } from '../../services/firebase';

export default function RegisterScreen({ navigation, onRegister }: any) {
  const [form, setForm]       = useState({ name: '', email: '', phone: '', nrc: '', password: '', confirm: '' });
  const [errors, setErrors]   = useState<any>({});
  const [loading, setLoading] = useState(false);
  const set = (k: string) => (v: string) => setForm(p => ({ ...p, [k]: v }));

  const handleRegister = async () => {
    const e: any = {};
    if (!form.name.trim())  e.name = 'Full name required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email';
    if (!form.phone.trim()) e.phone = 'Phone required';
    if (!form.nrc.trim())   e.nrc = 'NRC required';
    if (form.password.length < 8)          e.password = 'Min 8 characters';
    if (form.password !== form.confirm)    e.confirm  = 'Passwords do not match';
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      const user = await registerUser({
        name:     form.name.trim(),
        email:    form.email.trim().toLowerCase(),
        phone:    form.phone.trim(),
        nrc:      form.nrc.trim(),
        password: form.password,
      });
      onRegister('firebase', user);
    } catch (err: any) {
      setErrors({ general: err.message || 'Registration failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={S.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <View style={S.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={{ color: C.muted, fontSize: 14 }}>← Back</Text>
        </TouchableOpacity>
        <Text style={{ fontWeight: '800', color: C.text, fontSize: 14, flex: 1, textAlign: 'center' }}>ZDRS</Text>
        <View style={{ width: 60 }} />
      </View>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 20 }}>
          <Text style={S.h1}>Create Account</Text>
          <Text style={[S.muted, { marginBottom: 22 }]}>Register to report and track stolen devices.</Text>

          {errors.general && (
            <View style={{ backgroundColor: C.errDim, borderLeftWidth: 3, borderLeftColor: C.err, borderRadius: 7, padding: 12, marginBottom: 14 }}>
              <Text style={{ color: C.err, fontSize: 13 }}>{errors.general}</Text>
            </View>
          )}

          <Input label="FULL LEGAL NAME"  value={form.name}     onChangeText={set('name')}     placeholder="As on your NRC" error={errors.name} />
          <Input label="EMAIL ADDRESS"    value={form.email}    onChangeText={set('email')}    placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" error={errors.email} />
          <Input label="PHONE NUMBER"     value={form.phone}    onChangeText={set('phone')}    placeholder="+260 9XX XXX XXX" keyboardType="phone-pad" error={errors.phone} />
          <Input label="NRC NUMBER"       value={form.nrc}      onChangeText={set('nrc')}      placeholder="e.g. 123456/78/1" error={errors.nrc} />
          <Input label="PASSWORD"         value={form.password} onChangeText={set('password')} placeholder="Min 8 characters" secureTextEntry error={errors.password} />
          <Input label="CONFIRM PASSWORD" value={form.confirm}  onChangeText={set('confirm')}  placeholder="Repeat password"  secureTextEntry error={errors.confirm} />

          <View style={{ borderLeftWidth: 2, borderLeftColor: C.border, paddingLeft: 12, marginBottom: 20 }}>
            <Text style={[S.small, { lineHeight: 16 }]}>
              Information submitted is shared with the Zambia Police Service for device recovery purposes under the Data Protection Act No. 3 of 2021.
            </Text>
          </View>
          <Button title={loading ? 'Creating Account…' : 'Create Account'} onPress={handleRegister} loading={loading} full />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
