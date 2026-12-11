import { router } from 'expo-router';
import { View } from 'react-native';

import { Badge, Card, Field, Icon, IconButton, ListRow, Row, Screen, SectionHeader, T, tap } from '@/components/ui';
import { GOV_CATEGORIES, type GovForm } from '@/constants/gov-forms';
import { type Tone } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { call } from '@/lib/geo';
import { openGovForm } from '@/lib/open-form';
import type { Reporter } from '@/lib/report';
import { KEYS, useStored } from '@/lib/storage';

const TYPE_BADGE: Record<GovForm['type'], { label: string; tone: Tone }> = {
  online: { label: 'Fill in app', tone: 'green' },
  portal: { label: 'Login portal', tone: 'blue' },
  pdf: { label: 'PDF form', tone: 'amber' },
  info: { label: 'Guide', tone: 'purple' },
};


const NO_DETAILS: Reporter = { reporterName: '', reporterRelation: '', reporterPhone: '' };

export default function ServicesScreen() {
  const theme = useTheme();
  // Same profile the missing-person report remembers, so it is typed once for every form.
  const [me, setMe] = useStored<Reporter | null>(KEYS.reporter, null);
  const update = (patch: Partial<Reporter>) => setMe((prev) => ({ ...(prev ?? NO_DETAILS), ...patch }));

  return (
    <Screen subtitle="उजुरी तथा सहायता" tabs={false}>
      <Card tone="purple" onPress={() => router.push('/report-violence')}>
        <ListRow
          icon="hand-heart"
          tone="purple"
          title="Report violence — step by step"
          subtitle="Choose what happened and get the right help"
          trailing={<Icon name="chevron-right" size={22} color={theme.textMuted} />}
        />
      </Card>
      <Card style={{ gap: 12 }}>
        <Row gap={10}>
          <Icon name="account-edit" size={22} color={theme.primary} />
          <T v="h3" style={{ flex: 1 }}>
            Your details
          </T>
        </Row>
        <T v="caption" muted>
          Filled into each official form for you. Saved only on this phone. You still check the form and press send.
        </T>
        <Field label="Your name" icon="account" value={me?.reporterName ?? ''} onChangeText={(v) => update({ reporterName: v })} />
        <Field
          label="Your phone"
          icon="phone"
          keyboardType="phone-pad"
          value={me?.reporterPhone ?? ''}
          onChangeText={(v) => update({ reporterPhone: v })}
        />
      </Card>

      {GOV_CATEGORIES.map((cat) => (
        <View key={cat.id} style={{ gap: 12 }}>
          <SectionHeader title={cat.title} />
          <Card style={{ gap: 4 }}>
            {cat.forms.map((form, i) => (
              <View key={form.id}>
                {i > 0 ? <View style={{ height: 1, backgroundColor: theme.border, marginVertical: 4 }} /> : null}
                <ListRow
                  icon={form.icon}
                  tone={form.tone}
                  title={form.title}
                  subtitle={`${form.titleNe} · ${form.owner}`}
                  onPress={() => {
                    tap();
                    openGovForm(form, me);
                  }}
                  trailing={
                    <Row gap={6}>
                      <Badge label={TYPE_BADGE[form.type].label} tone={TYPE_BADGE[form.type].tone} />
                      {form.phone ? (
                        <IconButton icon="phone" tone="green" size={36} label={`Call ${form.phone}`} onPress={() => call(form.phone!)} />
                      ) : (
                        <Icon name="chevron-right" size={20} color={theme.textMuted} />
                      )}
                    </Row>
                  }
                />
                {form.note ? (
                  <T v="caption" muted style={{ marginLeft: 58, marginTop: -2 }}>
                    {form.note}
                  </T>
                ) : null}
              </View>
            ))}
          </Card>
        </View>
      ))}

      <View style={{ height: 8 }} />
      <Row gap={8} style={{ justifyContent: 'center', opacity: 0.7 }}>
        <Icon name="information-outline" size={14} color={theme.textMuted} />
        <T v="caption" muted>
          Not affiliated with the Government of Nepal.
        </T>
      </Row>
    </Screen>
  );
}
