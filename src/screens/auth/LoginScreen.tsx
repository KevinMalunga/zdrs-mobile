
import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C, ROLE_CFG } from '../../constants/colors';
import { S } from '../../constants/styles';
import { Badge, Button, Input } from '../../components/ui/index';
import { loginUser, resetPassword } from '../../services/firebase';

export default function LoginScreen({ navigation, route, onLogin }: any) {
  const role = route?.params?.role || 'public';
  const rc   = ROLE_CFG[role] || ROLE_CFG.public;
  const isOfficer = role === 'officer';

  const [email,     setEmail]     = useState('');
  const [officerId, setOfficerId] = useState('');
  const [password,  setPassword]  = useState('');
  const [errors,    setErrors]    = useState<any>({});
  const [loading,   setLoading]   = useState(false);
  const [showPw,    setShowPw]    = useState(false);
  const [resetMsg,  setResetMsg]  = useState('');
  const [resetting, setResetting] = useState(false);

  const handleLogin = async () => {
    const e: any = {};
    if (isOfficer && !officerId.trim()) e.officerId = 'Badge / Officer ID is required';
    if (!isOfficer && !email.trim())    e.email     = 'Email is required';
    if (!password)                       e.password  = 'Password is required';
    setErrors(e);
    if (Object.keys(e).length) return;

    setLoading(true);
    try {
      const identifier = isOfficer ? officerId.trim() : email.trim().toLowerCase();
      const user = await loginUser(identifier, password, role);
      onLogin('firebase', user);
    } catch (err: any) {
      setErrors({ general: err.message || 'Invalid credentials.' });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setResetMsg('');
    if (!email.trim()) {
      setErrors({ email: 'Enter your email above first, then tap "Forgot password?"' });
      return;
    }
    setResetting(true);
    setErrors({});
    try {
      await resetPassword(email.trim().toLowerCase());
      setResetMsg('If an account exists for that email, a password reset link has been sent. Check your inbox (and spam folder).');
    } catch (err: any) {
      setErrors({ general: err.message || 'Could not send reset email.' });
    } finally {
      setResetting(false);
    }
  };

  return (
    <SafeAreaView style={S.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <View style={S.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 12 }}>
          <Text style={{ color: C.muted, fontSize: 14 }}>← Back</Text>
        </TouchableOpacity>
        <Text style={{ fontWeight: '800', color: C.text, fontSize: 14, flex: 1 }}>SDS</Text>
        <Badge label={rc.label} color={rc.color} bg={rc.dim} />
      </View>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 20, flexGrow: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: rc.dim, borderWidth: 1, borderColor: `${rc.color}40`, borderRadius: 8, padding: 12, marginBottom: 20 }}>
            <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: rc.color, marginRight: 8 }} />
            <Text style={{ color: rc.color, fontWeight: '700', fontSize: 13 }}>{rc.label} Sign In</Text>
            {role !== 'public' && <Text style={{ color: C.muted, fontSize: 12, marginLeft: 'auto' }}>Restricted</Text>}
          </View>

          <Text style={S.h1}>Sign in</Text>
          <Text style={[S.muted, { marginBottom: 22 }]}>
            {role === 'public'  ? 'Access your reports and track device recovery.'
           : role === 'officer' ? 'Authorised officers only.'
           :                      'Full system administration.'}
          </Text>

          {errors.general && (
            <View style={{ backgroundColor: C.errDim, borderLeftWidth: 3, borderLeftColor: C.err, borderRadius: 7, padding: 12, marginBottom: 14 }}>
              <Text style={{ color: C.err, fontSize: 13 }}>{errors.general}</Text>
            </View>
          )}

          {resetMsg ? (
            <View style={{ backgroundColor: C.blueDim, borderLeftWidth: 3, borderLeftColor: C.blue, borderRadius: 7, padding: 12, marginBottom: 14 }}>
              <Text style={{ color: C.text, fontSize: 13 }}>{resetMsg}</Text>
            </View>
          ) : null}

          {isOfficer ? (
            <Input label="BADGE / OFFICER ID" value={officerId} onChangeText={setOfficerId}
              placeholder="e.g. ZPS-001" autoCapitalize="characters" error={errors.officerId} />
          ) : (
            <Input label="EMAIL ADDRESS" value={email} onChangeText={setEmail}
              placeholder="you@example.com" keyboardType="email-address" autoCapitalize="none" error={errors.email} />
          )}

          <Input label="PASSWORD" value={password} onChangeText={setPassword}
            placeholder="••••••••" secureTextEntry={!showPw} error={errors.password} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: -8, marginBottom: 16 }}>
            {role === 'public' ? (
              <TouchableOpacity onPress={handleForgotPassword} disabled={resetting}>
                <Text style={{ color: C.copper, fontSize: 12, fontWeight: '700' }}>
                  {resetting ? 'Sending…' : 'Forgot password?'}
                </Text>
              </TouchableOpacity>
            ) : <View />}
            <TouchableOpacity onPress={() => setShowPw(p => !p)}>
              <Text style={{ color: C.muted, fontSize: 12 }}>{showPw ? 'Hide' : 'Show'} password</Text>
            </TouchableOpacity>
          </View>

          <Button title={loading ? 'Signing in…' : 'Sign In'} onPress={handleLogin} loading={loading} full />

          {role === 'officer' && (
            <View style={{ backgroundColor: C.blueDim, borderRadius: 8, padding: 12, marginTop: 16, borderWidth: 1, borderColor: `${C.blue}30` }}>
              <Text style={{ color: C.muted, fontSize: 11, fontWeight: '700', letterSpacing: 0.5, marginBottom: 6 }}>DEMO CREDENTIALS</Text>
              <Text style={{ color: C.text, fontSize: 13 }}>ID: <Text style={{ fontWeight: '700', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }}>ZPS-4421</Text></Text>
              <Text style={{ color: C.text, fontSize: 13 }}>Password: <Text style={{ fontWeight: '700', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }}>Officer2024</Text></Text>
              <TouchableOpacity onPress={() => { setOfficerId('ZPS-4421'); setPassword('Officer2024'); }} style={{ backgroundColor: C.blue, borderRadius: 6, paddingVertical: 8, alignItems: 'center', marginTop: 8 }}>
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>Fill Demo Account</Text>
              </TouchableOpacity>
            </View>
          )}

          {role === 'admin' && (
            <View style={{ backgroundColor: C.purpleDim, borderRadius: 8, padding: 12, marginTop: 16, borderWidth: 1, borderColor: `${C.purple}30` }}>
              <Text style={{ color: C.muted, fontSize: 11, fontWeight: '700', letterSpacing: 0.5, marginBottom: 6 }}>DEMO CREDENTIALS</Text>
              <Text style={{ color: C.text, fontSize: 13 }}>Email: <Text style={{ fontWeight: '700', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }}>admin@zps.zm</Text></Text>
              <Text style={{ color: C.text, fontSize: 13 }}>Password: <Text style={{ fontWeight: '700', fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace' }}>Admin2024</Text></Text>
              <TouchableOpacity onPress={() => { setEmail('admin@zps.zm'); setPassword('Admin2024'); }} style={{ backgroundColor: C.purple, borderRadius: 6, paddingVertical: 8, alignItems: 'center', marginTop: 8 }}>
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>Fill Demo Account</Text>
              </TouchableOpacity>
            </View>
          )}

          {role === 'public' && (
            <TouchableOpacity onPress={() => navigation.navigate('Register')} style={{ marginTop: 16, alignItems: 'center' }}>
              <Text style={S.muted}>New to SDS? <Text style={{ color: C.copper, fontWeight: '700' }}>Create an account</Text></Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
