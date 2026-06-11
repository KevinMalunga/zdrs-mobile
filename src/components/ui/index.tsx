

import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, Modal,
  ScrollView, Platform, ActivityIndicator, StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, STATUS_COLORS } from '../../constants/colors';
import { S } from '../../constants/styles';

interface BadgeProps { label: string; color: string; bg?: string; }
export function Badge({ label, color, bg }: BadgeProps) {
  return (
    <View style={[S.badge, { backgroundColor: bg || `${color}20`, borderColor: `${color}50` }]}>
      <Text style={[S.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const cfg = STATUS_COLORS[status] || { color: C.muted, bg: C.up };
  return <Badge label={status} color={cfg.color} bg={cfg.bg} />;
}

interface BtnProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  secondary?: boolean;
  small?: boolean;
  danger?: boolean;
  full?: boolean;
  loading?: boolean;
  style?: any;
}
export function Button({ title, onPress, disabled, secondary, small, danger, full, loading, style }: BtnProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[
        S.btn,
        secondary && S.btnSec,
        small     && S.btnSm,
        danger    && S.btnDanger,
        full      && { width: '100%' },
        (disabled || loading) && { opacity: 0.6 },
        style,
      ]}
    >
      {loading
        ? <ActivityIndicator color={secondary ? C.muted : '#fff'} size="small" />
        : <Text style={[S.btnText, secondary && S.btnSecTxt, small && S.btnSmTxt]}>{title}</Text>
      }
    </TouchableOpacity>
  );
}

interface InputProps {
  label?: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  error?: string;
  hint?: string;
  keyboardType?: any;
  autoCapitalize?: any;
  multiline?: boolean;
  numberOfLines?: number;
  maxLength?: number;
}
export function Input({ label, value, onChangeText, placeholder, secureTextEntry, error, hint, keyboardType = 'default', autoCapitalize = 'sentences', multiline, numberOfLines, maxLength }: InputProps) {
  const [focused, setFocused] = useState(false);
  return (
    <View>
      {label && <Text style={S.label}>{label}</Text>}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#999999"
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        multiline={multiline}
        numberOfLines={numberOfLines}
        maxLength={maxLength}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[
          S.input,
          focused    && S.inputFocus,
          error      && S.inputErr,
          multiline  && { minHeight: numberOfLines ? numberOfLines * 22 + 20 : 80, textAlignVertical: 'top' },
        ]}
      />
      {hint && !error && <Text style={[S.small, { marginTop: -8, marginBottom: 8 }]}>{hint}</Text>}
      {error && <Text style={S.errText}>{error}</Text>}
    </View>
  );
}

interface SelectProps {
  label?: string;
  value: string;
  options: string[];
  onSelect: (v: string) => void;
  error?: string;
  placeholder?: string;
}
export function Select({ label, value, options, onSelect, error, placeholder = 'Select…' }: SelectProps) {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ marginBottom: 12 }}>
      {label && <Text style={S.label}>{label}</Text>}
      <TouchableOpacity
        onPress={() => setOpen(true)}
        style={[S.input, { justifyContent: 'space-between', flexDirection: 'row', alignItems: 'center', marginBottom: 0 }, error && S.inputErr]}
      >
        <Text style={{ color: value ? C.text : '#999999', fontSize: 14, flex: 1 }}>{value || placeholder}</Text>
        <Ionicons name="chevron-down" size={14} color={C.muted} />
      </TouchableOpacity>
      {error && <Text style={S.errText}>{error}</Text>}
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <TouchableOpacity style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' }} activeOpacity={1} onPress={() => setOpen(false)}>
          <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: C.surface, borderTopLeftRadius: 16, borderTopRightRadius: 16, maxHeight: '65%' }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: C.border }}>
              <Text style={S.h3}>{label || 'Select'}</Text>
              <TouchableOpacity onPress={() => setOpen(false)}><Text style={{ color: C.copper, fontSize: 14, fontWeight: '600' }}>Done</Text></TouchableOpacity>
            </View>
            <ScrollView>
              {options.map(opt => (
                <TouchableOpacity key={opt} onPress={() => { onSelect(opt); setOpen(false); }}
                  style={{ padding: 15, borderBottomWidth: 1, borderBottomColor: C.dim, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text style={[S.body, value === opt && { color: C.copper, fontWeight: '700' }]}>{opt}</Text>
                  {value === opt && <Ionicons name="checkmark" size={16} color={C.copper} />}
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

interface Stat { label: string; value: string | number; color?: string; sub?: string; }
export function StatRow({ stats }: { stats: Stat[] }) {
  return (
    <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}>
      {stats.map(stat => (
        <View key={stat.label} style={S.statCard}>
          <Text style={S.statLbl}>{stat.label}</Text>
          <Text style={[S.statVal, { color: stat.color || C.text }]}>{stat.value}</Text>
          {stat.sub && <Text style={[S.small, { marginTop: 3 }]}>{stat.sub}</Text>}
        </View>
      ))}
    </View>
  );
}

export function StepIndicator({ step, labels }: { step: number; labels: string[] }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
      {labels.map((lbl, i) => {
        const n = i + 1; const done = n < step; const active = n === step;
        return (
          <React.Fragment key={n}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: done ? C.ok : active ? C.copper : C.surface, borderWidth: 2, borderColor: done ? C.ok : active ? C.copper : C.border, alignItems: 'center', justifyContent: 'center' }}>
                {done
                  ? <Ionicons name="checkmark" size={12} color="#fff" />
                  : <Text style={{ color: active ? '#fff' : C.muted, fontSize: 9, fontWeight: '700' }}>{n}</Text>
                }
              </View>
              <Text style={{ fontSize: 12, color: active ? C.text : C.muted, fontWeight: active ? '700' : '400' }}>{lbl}</Text>
            </View>
            {n < labels.length && <View style={{ flex: 1, height: 1, backgroundColor: done ? C.ok : C.border, marginHorizontal: 8 }} />}
          </React.Fragment>
        );
      })}
    </View>
  );
}

interface HeaderProps { title: string; subtitle?: string; right?: React.ReactNode; onBack?: () => void; }
export function ScreenHeader({ title, subtitle, right, onBack }: HeaderProps) {
  return (
    <View style={S.topBar}>
      {onBack && (
        <TouchableOpacity onPress={onBack} style={{ marginRight: 12 }}>
          <Ionicons name="arrow-back" size={20} color={C.muted} />
        </TouchableOpacity>
      )}
      <View style={{ flex: 1 }}>
        <Text style={[S.h2, { marginBottom: 0, fontSize: 18 }]}>{title}</Text>
        {subtitle && <Text style={[S.muted, { fontSize: 12 }]}>{subtitle}</Text>}
      </View>
      {right && <View style={{ marginLeft: 8 }}>{right}</View>}
    </View>
  );
}

const DEVICE_ICON_MAP: Record<string, string> = {
  'Mobile Phone':     'phone-portrait-outline',
  'Laptop':           'laptop-outline',
  'Tablet':           'tablet-portrait-outline',
  'Desktop Computer': 'desktop-outline',
  'Smart Watch':      'watch-outline',
  'Camera':           'camera-outline',
};

export function DeviceIconText({ type }: { type: string }) {
  const name = (DEVICE_ICON_MAP[type] || 'cube-outline') as any;
  return <Ionicons name={name} size={20} color={C.muted} />;
}

interface DetailRowProps { label: string; value: string | undefined | null; mono?: boolean; color?: string; }
export function DetailRow({ label, value, mono, color }: DetailRowProps) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: C.dim }}>
      <Text style={{ color: C.muted, fontSize: 12, flex: 1 }}>{label}</Text>
      <Text style={[{ color: color || C.text, fontSize: 12.5, maxWidth: 200, textAlign: 'right' }, mono ? { fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace' } : {}]}>{value || '—'}</Text>
    </View>
  );
}

interface EmptyProps { icon: string; title: string; message: string; actionLabel?: string; onAction?: () => void; }
export function EmptyState({ icon, title, message, actionLabel, onAction }: EmptyProps) {
  return (
    <View style={[S.card, { alignItems: 'center', paddingVertical: 40 }]}>
      <Ionicons name={icon as any} size={40} color={C.muted} style={{ marginBottom: 12 }} />
      <Text style={[S.h3, { marginBottom: 6, textAlign: 'center' }]}>{title}</Text>
      <Text style={[S.muted, { textAlign: 'center', marginBottom: actionLabel ? 18 : 0 }]}>{message}</Text>
      {actionLabel && onAction && <Button title={actionLabel} onPress={onAction} />}
    </View>
  );
}
