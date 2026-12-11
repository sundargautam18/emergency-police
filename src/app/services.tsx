import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { View } from 'react-native';

import { Badge, Card, Icon, ListRow, Row, Screen, SectionHeader, T, tap } from '@/components/ui';
import { GOV_CATEGORIES, isEmbeddable, type GovForm } from '@/constants/gov-forms';
import { type Tone } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const TYPE_BADGE: Record<GovForm['type'], { label: string; tone: Tone }> = {
  online: { label: 'Fill in app', tone: 'green' },
  portal: { label: 'Login portal', tone: 'blue' },
  pdf: { label: 'PDF form', tone: 'amber' },
  info: { label: 'Guide', tone: 'purple' },
};

function openForm(form: GovForm) {
  tap();
  if (isEmbeddable(form)) {
    router.push({ pathname: '/gov-form', params: { url: form.url, title: form.title } });
  } else {
    WebBrowser.openBrowserAsync(form.url);
  }
}

export default function ServicesScreen() {
  const theme = useTheme();
  return (
    <Screen title="Government services" subtitle="सरकारी सेवा तथा फारम" tabs={false}>
      <Card tone="blue">
        <Row gap={12} style={{ alignItems: 'flex-start' }}>
          <Icon name="shield-check" size={22} color={theme.primary} />
          <T v="caption" style={{ flex: 1 }}>
            Each service opens the <T v="caption" color={theme.primary}>official government website</T>. Your details go
            straight to the government — this app never stores or sends them for you.
          </T>
        </Row>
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
                  onPress={() => openForm(form)}
                  trailing={
                    <Row gap={6}>
                      <Badge label={TYPE_BADGE[form.type].label} tone={TYPE_BADGE[form.type].tone} />
                      <Icon name={isEmbeddable(form) ? 'chevron-right' : 'open-in-new'} size={20} color={theme.textMuted} />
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
