
import { StyleSheet, Platform } from 'react-native';
import { C } from './colors';

export const S = StyleSheet.create({
  screen:    { flex: 1, backgroundColor: C.bg },
  safe:      { flex: 1, backgroundColor: C.bg },
  scroll:    { flex: 1 },
  scrollContent: { flexGrow: 1, padding: 16 },
  card:      { backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 12, padding: 16, marginBottom: 12 },
  row:       { flexDirection: 'row', alignItems: 'center' },
  spacer:    { flex: 1 },
  divider:   { height: 1, backgroundColor: C.border, marginVertical: 12 },

  h1:        { fontSize: 26, fontWeight: '800', color: C.text, letterSpacing: -0.5, marginBottom: 4 },
  h2:        { fontSize: 20, fontWeight: '700', color: C.text, letterSpacing: -0.3, marginBottom: 4 },
  h3:        { fontSize: 16, fontWeight: '700', color: C.text, marginBottom: 4 },
  body:      { fontSize: 14, color: C.text, lineHeight: 21 },
  muted:     { fontSize: 13, color: C.muted, lineHeight: 20 },
  small:     { fontSize: 11, color: C.muted },
  mono:      { fontFamily: Platform.OS === 'ios' ? 'Courier New' : 'monospace' },
  label:     { fontSize: 10, color: C.muted, letterSpacing: 1, marginBottom: 4, fontWeight: '600' },
  sectionHd: { fontSize: 11, color: C.muted, letterSpacing: 1, fontWeight: '600', marginBottom: 10, marginTop: 4 },

  input:     { backgroundColor: C.bg, borderWidth: 1, borderColor: C.border, borderRadius: 8, paddingHorizontal: 13, paddingVertical: 11, color: C.text, fontSize: 14, marginBottom: 12 },
  inputFocus:{ borderColor: C.copper },
  inputErr:  { borderColor: C.err },
  errText:   { fontSize: 11, color: C.err, marginTop: -8, marginBottom: 8 },

  btn:       { backgroundColor: C.copper, borderRadius: 8, paddingVertical: 12, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center' },
  btnText:   { color: '#fff', fontSize: 15, fontWeight: '700', letterSpacing: 0.3 },
  btnSec:    { backgroundColor: C.surface, borderWidth: 1, borderColor: C.border },
  btnSecTxt: { color: C.muted, fontSize: 14, fontWeight: '600' },
  btnSm:     { paddingVertical: 7, paddingHorizontal: 13, borderRadius: 6 },
  btnSmTxt:  { fontSize: 12 },
  btnDanger: { backgroundColor: C.err },

  statCard:  { backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 10, padding: 14, flex: 1 },
  statVal:   { fontSize: 28, fontWeight: '800', letterSpacing: -0.5, marginTop: 4 },
  statLbl:   { fontSize: 9, color: C.muted, letterSpacing: 1, fontWeight: '600' },

  navBar:    { flexDirection: 'row', backgroundColor: C.surface, borderTopWidth: 1, borderTopColor: C.border, paddingBottom: Platform.OS === 'ios' ? 20 : 8, paddingTop: 8 },
  navItem:   { flex: 1, alignItems: 'center', paddingVertical: 4 },
  navLabel:  { fontSize: 10, marginTop: 3, color: C.muted },
  navActive: { color: C.copper },

  topBar:    { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: C.border },

  badge:     { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 5, borderWidth: 1 },
  badgeText: { fontSize: 10, fontWeight: '600', letterSpacing: 0.3 },
});

export const DEVICE_TYPES   = ['Mobile Phone','Laptop','Tablet','Desktop Computer','Smart Watch','Camera','Other'];
export const INCIDENT_TYPES = ['Robbery / Assault','Pickpocketing / Theft','House Break-in / Burglary','Lost / Misplaced','Motor Vehicle Theft','Other'];
export const BRANDS         = ['Samsung','Apple','HP','Lenovo','Dell','Huawei','Tecno','Infinix','Oppo','Itel','Other'];
export const COLORS_LIST    = ['Black','White','Silver','Grey','Blue','Red','Gold','Green','Purple','Pink','Other'];
export const CONDITIONS     = ['Good — No visible damage','Fair — Minor scratches / wear','Poor — Significant damage','Damaged — Not functional'];
export const REC_METHODS    = ['Found on suspect','Abandoned / Found','Handed in to station','Recovered in vehicle','Seized during search','Other'];

export const SEED_USERS: any[] = [];

export const SEED_REPORTS: any[] = [];

export const getDeviceIcon = (type: string): string => {
  const icons: Record<string,string> = { 'Mobile Phone':'phone-portrait-outline', 'Laptop':'laptop-outline', 'Tablet':'tablet-portrait-outline', 'Desktop Computer':'desktop-outline', 'Smart Watch':'watch-outline', 'Camera':'camera-outline' };
  return icons[type] || 'cube-outline';
};
