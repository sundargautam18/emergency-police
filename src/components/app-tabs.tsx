import { NativeTabs } from 'expo-router/native-tabs';

import { Font } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function AppTabs() {
  const t = useTheme();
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
