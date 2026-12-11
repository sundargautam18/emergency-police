import * as SMS from 'expo-sms';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, View } from 'react-native';

import { Logo } from '@/components/illustrations';
import { SosButton } from '@/components/sos-button';
import {
  Avatar,
  Card,
  GradientHeader,
  Icon,
  IconTile,
  ListRow,
  Row,
  Screen,
  SectionHeader,
  T,
  tap,
  type IconName,
} from '@/components/ui';
import { HOTLINES, POLICE_EMERGENCY } from '@/constants/emergency';
import { Radius, type Tone } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { MAX_CONTACTS, useTrustedContacts } from '@/lib/contacts';
import { areaName, call, ensureCallPermission, getPosition, mapsLink, quietPosition } from '@/lib/geo';

import { ensureDirectSmsPermission, isDirectSmsAvailable, sendDirectSms } from '../../../modules/direct-sms/src';

const QUICK: { title: string; sub: string; icon: IconName; tone: Tone; href: string }[] = [
  { title: 'Nearest police', sub: 'Map & directions', icon: 'map-marker-radius', tone: 'blue', href: '/stations' },
  { title: 'Report missing', sub: 'Ready-to-print PDF', icon: 'account-search', tone: 'red', href: '/report' },
  { title: 'Police log', sub: 'Record every call', icon: 'clipboard-text-clock', tone: 'teal', href: '/log' },
  { title: 'Your rights', sub: 'What police must do', icon: 'shield-check', tone: 'purple', href: '/rights' },
];

export default function HomeScreen() {
  const theme = useTheme();
  const { contacts } = useTrustedContacts();
  const [place, setPlace] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    // Asked once up front so an SOS tap later calls 100 immediately.
    ensureCallPermission().catch(() => {});
    (async () => {
      const pos = await quietPosition();
      if (pos) setPlace(await areaName(pos));
    })();
  }, []);

  async function alertContacts() {
    if (contacts.length === 0) {
      Alert.alert('Add trusted contacts first', 'Choose people who should get your location in an emergency.', [
        { text: 'Not now', style: 'cancel' },
        { text: 'Add contacts', onPress: () => router.push('/contacts') },
      ]);
      return;
    }
    const direct = isDirectSmsAvailable() && (await ensureDirectSmsPermission());
    if (!direct && !(await SMS.isAvailableAsync())) {
      Alert.alert('SMS not available', 'This device cannot send SMS.');
      return;
    }
    setSending(true);
    try {
      const pos = await getPosition();
      if (pos) areaName(pos).then((n) => n && setPlace(n));
      const time = new Date().toLocaleString('en-GB', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' });
      const where = pos ? `My location: ${mapsLink(pos)}` : 'My location is unavailable (GPS off).';
      const message = `EMERGENCY - I need help. ${where} (${time}). If you can't reach me, call police on ${POLICE_EMERGENCY}.`;
      const phones = contacts.map((c) => c.phone);
      let pending = phones;
      if (direct) {
        try {
          const sent = await sendDirectSms(phones, message);
          pending = phones.filter((p) => !sent.includes(p));
        } catch (e) {
          console.warn('Direct SMS failed, opening Messages instead', e);
        }
      }
      if (pending.length === 0) {
        Alert.alert('Alert sent', `Your location was sent to ${phones.length} contact${phones.length > 1 ? 's' : ''}.`);
      } else if (await SMS.isAvailableAsync()) {
        // iOS, Expo Go, permission denied or a failed number: open the compose screen for the rest.
        await SMS.sendSMSAsync(pending, message);
      }
    } catch (e) {
      Alert.alert('Could not send alert', String(e));
    } finally {
      setSending(false);
    }
  }

  return (
    <Screen
      header={
        <GradientHeader>
          <Row style={{ justifyContent: 'space-between' }}>
            <Row>
              <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}>
                <Logo size={30} light />
              </View>
              <View>
                <T v="h3" color="#FFFFFF">
                  Surakshit Nepal
                </T>
                <T v="caption" color="#FFFFFFB3">
                  सुरक्षित नेपाल
                </T>
              </View>
            </Row>
            <Pressable
              onPress={() => router.push('/contacts')}
              hitSlop={8}
              accessibilityLabel="Trusted contacts"
              style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="account-heart" size={22} color="#FFFFFF" />
            </Pressable>
          </Row>
          <View style={{ gap: 6 }}>
            <T v="display" color="#FFFFFF">
              Are you in danger?
            </T>
            <T color="#FFFFFFCC">Press SOS to call Nepal Police. Help is free, 24/7.</T>
          </View>
          <Row gap={6} style={{ alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: Radius.pill, paddingHorizontal: 12, paddingVertical: 6 }}>
            <Icon name="map-marker" size={16} color="#FFFFFF" />
            <T v="label" color="#FFFFFF" numberOfLines={1}>
              {place ?? 'Location will be shared when you alert'}
            </T>
          </Row>
        </GradientHeader>
      }>
      <View style={{ alignItems: 'center', marginVertical: -24 }}>
        <SosButton sublabel={`Call ${POLICE_EMERGENCY}`} onPress={() => call(POLICE_EMERGENCY)} />
      </View>

      <Card onPress={alertContacts}>
        <ListRow
          icon="message-alert"
          tone="red"
          title="Send my location"
          subtitle={
            contacts.length
              ? `SMS to ${contacts.length} trusted contact${contacts.length > 1 ? 's' : ''} · works without data`
              : 'Add trusted contacts to enable'
          }
          trailing={sending ? <ActivityIndicator color={theme.danger} /> : <Icon name="send" size={22} color={theme.danger} />}
        />
      </Card>

      <Card onPress={() => router.push('/assistant')}>
        <ListRow
          icon="robot-outline"
          tone="purple"
          title="Ask the AI helper"
          subtitle="Free, private, works offline"
          trailing={<Icon name="chevron-right" size={22} color={theme.textMuted} />}
        />
      </Card>

      <Card onPress={() => router.push('/report-violence')}>
        <ListRow
          icon="hand-heart"
          tone="purple"
          title="Report violence"
          subtitle="Home, sexual, child, online, trafficking"
          trailing={<Icon name="chevron-right" size={22} color={theme.textMuted} />}
        />
      </Card>

      <Card onPress={() => router.push('/services')}>
        <ListRow
          icon="file-document-multiple-outline"
          tone="teal"
          title="Complaints & help"
          subtitle="Police complaint, domestic violence, escalation"
          trailing={<Icon name="chevron-right" size={22} color={theme.textMuted} />}
        />
      </Card>

      <SectionHeader title="Quick actions" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {QUICK.map((q) => (
          <Card key={q.title} onPress={() => router.navigate(q.href as never)} style={{ flexBasis: '47%', flexGrow: 1, gap: 14 }}>
            <IconTile icon={q.icon} tone={q.tone} size={48} />
            <View>
              <T v="h3">{q.title}</T>
              <T v="caption" muted>
                {q.sub}
              </T>
            </View>
          </Card>
        ))}
      </View>

      <SectionHeader title="Trusted contacts" action="Manage" onAction={() => router.push('/contacts')} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 16, paddingVertical: 4 }}>
        {contacts.map((c) => (
          <Pressable key={c.phone} onPress={() => { tap(); call(c.phone); }} style={{ alignItems: 'center', gap: 6, width: 68 }}>
            <Avatar name={c.name} size={58} />
            <T v="caption" numberOfLines={1}>
              {c.name.split(' ')[0]}
            </T>
          </Pressable>
        ))}
        {contacts.length < MAX_CONTACTS ? (
          <Pressable onPress={() => { tap(); router.push('/contacts'); }} style={{ alignItems: 'center', gap: 6, width: 68 }}>
            <View
              style={{
                width: 58,
                height: 58,
                borderRadius: 29,
                borderWidth: 2,
                borderStyle: 'dashed',
                borderColor: theme.primary,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: theme.primarySoft,
              }}>
              <Icon name="plus" size={26} color={theme.primary} />
            </View>
            <T v="caption" color={theme.primary}>
              Add
            </T>
          </Pressable>
        ) : null}
      </ScrollView>

      <SectionHeader title="Helplines" />
      <Card style={{ gap: 4 }}>
        {HOTLINES.map((h) => (
          <ListRow
            key={h.number}
            icon={h.icon}
            tone={h.tone}
            title={h.name}
            subtitle={`${h.nameNe} · ${h.note}`}
            onPress={() => call(h.number)}
            trailing={
              <Row gap={6} style={{ backgroundColor: theme.successSoft, borderRadius: Radius.pill, paddingHorizontal: 12, paddingVertical: 6 }}>
                <Icon name="phone" size={16} color={theme.success} />
                <T v="label" color={theme.success} style={{ fontVariant: ['tabular-nums'] }}>
                  {h.number}
                </T>
              </Row>
            }
          />
        ))}
      </Card>
    </Screen>
  );
}
