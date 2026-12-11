import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Tabs } from 'expo-router/js-tabs';
import { NativeTabs } from 'expo-router/native-tabs';
import type { ComponentProps } from 'react';
import { Platform } from 'react-native';

import { Font } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type IconName = ComponentProps<typeof MaterialIcons>['name'];

// Android uses the JS tab bar: the native Material bar is 80dp tall plus the system nav inset
// and has no height setting. This bar is ~49dp plus only the inset the phone reports.
const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: 'index', title: 'Home', icon: 'home' },
  { name: 'stations', title: 'Police', icon: 'local-police' },
  { name: 'report', title: 'Missing', icon: 'person-search' },
  { name: 'log', title: 'Log', icon: 'assignment' },
  { name: 'rights', title: 'Rights', icon: 'verified-user' },
];

function AndroidTabs() {
  const t = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.primary,
        tabBarInactiveTintColor: t.textMuted,
        tabBarStyle: { backgroundColor: t.surface, borderTopColor: t.border },
        tabBarLabelStyle: { fontFamily: Font.medium, fontSize: 11 },
      }}>
      {TABS.map(({ name, title, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ color, size }) => <MaterialIcons name={icon} color={color as string} size={size} />,
          }}
        />
      ))}
    </Tabs>
  );
}

export default function AppTabs() {
  const t = useTheme();
  if (Platform.OS === 'android') return <AndroidTabs />;
  return (
    <NativeTabs
      backgroundColor={t.surface}
      indicatorColor={t.primarySoft}
      iconColor={{ default: t.textMuted, selected: t.primary }}
      labelStyle={{ default: { color: t.textMuted, fontFamily: Font.medium }, selected: { color: t.primary, fontFamily: Font.semibold } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: 'house', selected: 'house.fill' }} md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="stations">
        <NativeTabs.Trigger.Label>Police</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="mappin.and.ellipse" md="local_police" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="report">
        <NativeTabs.Trigger.Label>Missing</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="person.crop.circle.badge.questionmark" md="person_search" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="log">
        <NativeTabs.Trigger.Label>Log</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="list.bullet.clipboard" md="assignment" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="rights">
        <NativeTabs.Trigger.Label>Rights</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="checkmark.shield" md="verified_user" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
