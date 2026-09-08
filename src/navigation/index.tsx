
import React from 'react';
import { View, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../constants/colors';

import LandingScreen        from '../screens/auth/LandingScreen';
import LoginScreen          from '../screens/auth/LoginScreen';
import RegisterScreen       from '../screens/auth/RegisterScreen';
import PublicOverview       from '../screens/public/OverviewScreen';
import ReportDeviceScreen   from '../screens/public/ReportDeviceScreen';
import MyReportsScreen      from '../screens/public/MyReportsScreen';
import PublicProfile        from '../screens/public/ProfileScreen';
import MyDevicesScreen      from '../screens/public/MyDevicesScreen';
import RegisterDeviceScreen from '../screens/public/RegisterDeviceScreen';
import OfficerOverview      from '../screens/officer/OfficerOverviewScreen';
import StolenReports        from '../screens/officer/StolenReportsScreen';
import LogRecovery          from '../screens/officer/LogRecoveryScreen';
import RecoveredDevices     from '../screens/officer/RecoveredDevicesScreen';
import MatchesScreen        from '../screens/officer/MatchesScreen';
import NotificationsScreen  from '../screens/officer/NotificationsScreen';
import OfficerProfile       from '../screens/officer/ProfileScreen';
import ReportOnBehalf       from '../screens/officer/ReportOnBehalfScreen';
import AdminOverview        from '../screens/admin/AdminOverviewScreen';
import AnalyticsScreen      from '../screens/admin/AnalyticsScreen';
import AuditLogScreen       from '../screens/admin/AuditLogScreen';
import AdminProfile         from '../screens/admin/ProfileScreen';

const Stack = createNativeStackNavigator();
const Tab   = createBottomTabNavigator();

function TabIcon({ iconName, label, focused, badge }: { iconName: string; label: string; focused: boolean; badge?: number }) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 2, position: 'relative' }}>
      <Ionicons name={iconName as any} size={22} color={focused ? C.copper : C.muted} />
      <Text style={{ fontSize: 9, color: focused ? C.copper : C.muted, marginTop: 2 }}>{label}</Text>
      {!!badge && badge > 0 && (
        <View style={{ position: 'absolute', top: -2, right: -8, backgroundColor: C.ok, borderRadius: 8, minWidth: 16, height: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 }}>
          <Text style={{ color: '#fff', fontSize: 9, fontWeight: '700' }}>{badge}</Text>
        </View>
      )}
    </View>
  );
}

function useTabBarStyle() {
  const insets = useSafeAreaInsets();
  return {
    backgroundColor: C.surface,
    borderTopColor:  C.border,
    paddingBottom:   insets.bottom || 6,
    paddingTop:      8,
  };
}

function PublicStack({ user, stolenReports, registeredDevices, notifications, myReports, onAddReport, onAddDevice, onMarkStolen, onClearPrefill, onLogout, prefillDevice }: any) {
  const tabBarStyle = useTabBarStyle();
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
      <Stack.Screen name="PublicTabs">
        {() => (
          <Tab.Navigator screenOptions={{ tabBarStyle, headerShown: false, tabBarShowLabel: false }}>
            <Tab.Screen name="Overview" options={{ tabBarIcon: ({ focused }) => <TabIcon iconName="home-outline" label="Home" focused={focused} /> }}>
              {props => <PublicOverview {...props} user={user} myReports={myReports} registeredDevices={registeredDevices} notifications={notifications} />}
            </Tab.Screen>
            <Tab.Screen name="Devices" options={{ tabBarIcon: ({ focused }) => <TabIcon iconName="phone-portrait-outline" label="My Devices" focused={focused} badge={registeredDevices.filter((d: any) => d.status === 'Stolen').length} /> }}>
              {props => <MyDevicesScreen {...props} registeredDevices={registeredDevices} myReports={myReports} notifications={notifications} onMarkStolen={(d: any) => { onMarkStolen(d.id); props.navigation.navigate('ReportDevice', { prefillDevice: d }); }} onGoRegister={() => props.navigation.navigate('RegisterDevice')} />}
            </Tab.Screen>
            <Tab.Screen name="MyReports" options={{ tabBarIcon: ({ focused }) => <TabIcon iconName="document-text-outline" label="Reports" focused={focused} /> }}>
              {props => <MyReportsScreen {...props} myReports={myReports} notifications={notifications} />}
            </Tab.Screen>
            <Tab.Screen name="Profile" options={{ tabBarIcon: ({ focused }) => <TabIcon iconName="person-outline" label="Profile" focused={focused} /> }}>
              {props => <PublicProfile {...props} user={user} onLogout={onLogout} />}
            </Tab.Screen>
          </Tab.Navigator>
        )}
      </Stack.Screen>

      <Stack.Screen name="ReportDevice">
        {props => <ReportDeviceScreen {...props} user={user} stolenReports={stolenReports} onAddReport={onAddReport} prefillDevice={(props.route.params as any)?.prefillDevice || prefillDevice} onClearPrefill={onClearPrefill} />}
      </Stack.Screen>
      <Stack.Screen name="RegisterDevice">
        {props => <RegisterDeviceScreen {...props} user={user} registeredDevices={registeredDevices} onRegister={onAddDevice} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}

function OfficerTabsInner({ user, stolenReports, recoveredDevices, allMatches, notifications, onAddRecovery, onConfirmMatch, onRejectMatch, onSendNotification, onLogout, notifSending }: any) {
  const tabBarStyle  = useTabBarStyle();
  const pendingCount = allMatches.filter((m: any) => m.status === 'Pending').length;
  return (
    <Tab.Navigator screenOptions={{ tabBarStyle, headerShown: false, tabBarShowLabel: false }}>
      <Tab.Screen name="Overview" options={{ tabBarIcon: ({ focused }) => <TabIcon iconName="home-outline" label="Overview" focused={focused} /> }}>
        {props => <OfficerOverview {...props} user={user} stolenReports={stolenReports} recoveredDevices={recoveredDevices} allMatches={allMatches} notifications={notifications} pendingCount={pendingCount} />}
      </Tab.Screen>
      <Tab.Screen name="Matches" options={{ tabBarIcon: ({ focused }) => <TabIcon iconName="git-compare-outline" label="Matches" focused={focused} badge={pendingCount} /> }}>
        {props => <MatchesScreen {...props} user={user} allMatches={allMatches} stolenReports={stolenReports} recoveredDevices={recoveredDevices} notifications={notifications} notifSending={notifSending} onConfirm={onConfirmMatch} onReject={onRejectMatch} onNotify={onSendNotification} />}
      </Tab.Screen>
      <Tab.Screen name="StolenReports" options={{ tabBarIcon: ({ focused }) => <TabIcon iconName="list-outline" label="Reports" focused={focused} /> }}>
        {props => <StolenReports {...props} stolenReports={stolenReports} />}
      </Tab.Screen>
      <Tab.Screen name="RecoveredDevices" options={{ tabBarIcon: ({ focused }) => <TabIcon iconName="archive-outline" label="Recovered" focused={focused} /> }}>
        {props => <RecoveredDevices {...props} recoveredDevices={recoveredDevices} allMatches={allMatches} />}
      </Tab.Screen>
      <Tab.Screen name="LogRecovery" options={{ tabBarIcon: ({ focused }) => <TabIcon iconName="add-circle-outline" label="Log" focused={focused} /> }}>
        {props => <LogRecovery {...props} user={user} stolenReports={stolenReports} onSubmit={onAddRecovery} />}
      </Tab.Screen>
      <Tab.Screen name="Notifications" options={{ tabBarIcon: ({ focused }) => <TabIcon iconName="mail-outline" label="Notifs" focused={focused} badge={notifications.length} /> }}>
        {props => <NotificationsScreen {...props} notifications={notifications} />}
      </Tab.Screen>
      <Tab.Screen name="Profile" options={{ tabBarIcon: ({ focused }) => <TabIcon iconName="person-outline" label="Profile" focused={focused} /> }}>
        {props => <OfficerProfile {...props} user={user} onLogout={onLogout} />}
      </Tab.Screen>
    </Tab.Navigator>
  );
}

function OfficerStack({ user, stolenReports, recoveredDevices, allMatches, notifications, onAddRecovery, onConfirmMatch, onRejectMatch, onSendNotification, onLogout, notifSending, onReportOnBehalf }: any) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
      <Stack.Screen name="OfficerTabs">
        {() => <OfficerTabsInner user={user} stolenReports={stolenReports} recoveredDevices={recoveredDevices} allMatches={allMatches} notifications={notifications} onAddRecovery={onAddRecovery} onConfirmMatch={onConfirmMatch} onRejectMatch={onRejectMatch} onSendNotification={onSendNotification} onLogout={onLogout} notifSending={notifSending} />}
      </Stack.Screen>
      <Stack.Screen name="ReportOnBehalf">
        {props => <ReportOnBehalf {...props} user={user} onSubmit={onReportOnBehalf} />}
      </Stack.Screen>
    </Stack.Navigator>
  );
}

function AdminStack({ user, stolenReports, recoveredDevices, allMatches, notifications, users, stations, auditLog, analyticsTotals, onLogout }: any) {
  const tabBarStyle = useTabBarStyle();
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
      <Stack.Screen name="AdminTabs">
        {() => (
          <Tab.Navigator screenOptions={{ tabBarStyle, headerShown: false, tabBarShowLabel: false }}>
            <Tab.Screen name="Overview" options={{ tabBarIcon: ({ focused }) => <TabIcon iconName="home-outline" label="Overview" focused={focused} /> }}>
              {props => <AdminOverview {...props} user={user} stolenReports={stolenReports} recoveredDevices={recoveredDevices} allMatches={allMatches} notifications={notifications} users={users} auditLog={auditLog} analyticsTotals={analyticsTotals} />}
            </Tab.Screen>
            <Tab.Screen name="Analytics" options={{ tabBarIcon: ({ focused }) => <TabIcon iconName="bar-chart-outline" label="Analytics" focused={focused} /> }}>
              {props => <AnalyticsScreen {...props} stolenReports={stolenReports} recoveredDevices={recoveredDevices} allMatches={allMatches} notifications={notifications} stations={stations} totals={analyticsTotals} />}
            </Tab.Screen>
            <Tab.Screen name="AuditLog" options={{ tabBarIcon: ({ focused }) => <TabIcon iconName="time-outline" label="Activity" focused={focused} badge={0} /> }}>
              {props => <AuditLogScreen {...props} auditLog={auditLog} />}
            </Tab.Screen>
            <Tab.Screen name="Profile" options={{ tabBarIcon: ({ focused }) => <TabIcon iconName="person-outline" label="Profile" focused={focused} /> }}>
              {props => <AdminProfile {...props} user={user} onLogout={onLogout} />}
            </Tab.Screen>
          </Tab.Navigator>
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
}

export default function RootNavigator(props: any) {
  const { isLoggedIn, userRole, currentUser } = props;

  const AppContent = !isLoggedIn ? null
    : userRole === 'public'  ? () => <PublicStack  user={currentUser} stolenReports={props.stolenReports} registeredDevices={props.registeredDevices.filter((d: any) => d.userId === currentUser.id || d.userId === 'DEMO')} notifications={props.notifications} myReports={props.stolenReports.filter((r: any) => r.userId === currentUser.id || r.userId === 'DEMO')} onAddReport={props.onAddReport} onAddDevice={props.onAddDevice} onMarkStolen={props.onMarkStolen} onClearPrefill={props.onClearPrefill} onLogout={props.onLogout} prefillDevice={props.prefillDevice} />
    : userRole === 'officer' ? () => <OfficerStack user={currentUser} stolenReports={props.stolenReports} recoveredDevices={props.recoveredDevices} allMatches={props.allMatches} notifications={props.notifications} notifSending={props.notifSending} onAddRecovery={props.onAddRecovery} onConfirmMatch={props.onConfirmMatch} onRejectMatch={props.onRejectMatch} onSendNotification={props.onSendNotification} onReportOnBehalf={props.onReportOnBehalf} onLogout={props.onLogout} />
    : () => <AdminStack user={currentUser} stolenReports={props.stolenReports} recoveredDevices={props.recoveredDevices} allMatches={props.allMatches} notifications={props.notifications} users={props.users} stations={props.stations} auditLog={props.auditLog} analyticsTotals={props.analyticsTotals} onLogout={props.onLogout} />;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
        {!isLoggedIn ? (
          <>
            <Stack.Screen name="Landing">{navProps => <LandingScreen {...navProps} onSelectRole={(role: string) => navProps.navigation.navigate('Login', { role })} />}</Stack.Screen>
            <Stack.Screen name="Login">{navProps => <LoginScreen {...navProps} users={props.users} onLogin={props.onLogin} />}</Stack.Screen>
            <Stack.Screen name="Register">{navProps => <RegisterScreen {...navProps} users={props.users} onRegister={props.onRegister} />}</Stack.Screen>
          </>
        ) : (
          <Stack.Screen name="App" component={AppContent as any} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
