import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Button, Card, Chip, ChipGroup, Icon, IconTile, Row, Screen, T, tap } from '@/components/ui';
import { VIOLENCE_TYPES, type ViolenceOption, type ViolenceType } from '@/constants/violence';
import { useTheme } from '@/hooks/use-theme';
import { call } from '@/lib/geo';
import { findForm, openGovForm } from '@/lib/open-form';
import type { Reporter } from '@/lib/report';
import { KEYS, useStored } from '@/lib/storage';

/**
 * Guided route to help for violence: pick what happened, then the right options in order.
 * Forms open filled with the person's details and a title; they write what happened and send it themselves.
 */
export default function ReportViolence() {
  const theme = useTheme();
  const [me] = useStored<Reporter | null>(KEYS.reporter, null);
  // Each step is its own page: step 2 is this route with ?type=, so the options are never hidden below the
  // list and the phone's back button returns to step 1.
  const { type: typeId } = useLocalSearchParams<{ type?: string }>();
  const type = VIOLENCE_TYPES.find((t) => t.id === typeId) ?? null;
  const [forOther, setForOther] = useState(false);

  // Leaves to the home screen with no trace of this page in the back stack.
  const leave = () => router.dismissTo('/');

  function choose(option: ViolenceOption, t: ViolenceType) {
    tap();
    if (option.kind === 'call') return call(option.number);
    const form = findForm(option.formId);
    if (!form) return;
    const who = forOther ? 'Reporting for someone else / अरूको तर्फबाट' : 'Reporting for myself / आफ्नै लागि';
    openGovForm(form, me, {
      subject: `${t.titleNe} / ${t.title}`,
      message: `${t.titleNe} / ${t.title}\n${who}\n\nWhat happened / के भयो:\n`,
    });
  }

  if (!type) {
    return (
      <Screen subtitle="हिंसाको उजुरी" tabs={false}>
      <Row gap={10}>
        <Button label="Call 100 now" icon="phone" variant="danger" onPress={() => call('100')} />
        <Button label="Leave quickly" icon="exit-run" variant="outline" compact onPress={leave} />
      </Row>
      <View style={{ gap: 6 }}>
        <T v="label" muted>
          Step 1 of 2 · Choose what happened
        </T>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <View style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: theme.primary }} />
          <View style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: theme.surfaceAlt }} />
        </View>
      </View>

      <T v="h2">What happened?</T>
      <T v="caption" muted>
        Tap the closest one. The next page shows exactly what to do. You can report for yourself or for someone else.
      </T>
      <View style={{ gap: 10 }}>
        {VIOLENCE_TYPES.map((t) => {
                    return (
            <Pressable
              key={t.id}
              accessibilityRole="button"
              accessibilityLabel={`${t.title}, ${t.titleNe}. ${t.examples}`}
              onPress={() => {
                tap();
                router.push({ pathname: '/report-violence', params: { type: t.id } });
              }}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                padding: 14,
                minHeight: 64,
                borderRadius: 16,
                backgroundColor: theme.surface,
                borderWidth: 2,
                borderColor: theme.border,
                opacity: pressed ? 0.8 : 1,
              })}>
              <IconTile icon={t.icon} tone={t.tone} size={40} />
              <View style={{ flex: 1, gap: 2 }}>
                <T v="h3">{t.title}</T>
                <T v="caption" muted>
                  {t.titleNe} · {t.examples}
                </T>
              </View>
              <Icon name="chevron-right" size={26} color={theme.textMuted} />
            </Pressable>
          );
        })}
      </View>
    </Screen>
    );
  }

  return (
    <Screen subtitle="हिंसाको उजुरी" tabs={false}>
      <Row gap={10}>
        <Button label="Call 100 now" icon="phone" variant="danger" onPress={() => call('100')} />
        <Button label="Leave quickly" icon="exit-run" variant="outline" compact onPress={leave} />
      </Row>
      <View style={{ gap: 6 }}>
        <T v="label" muted>
          Step 2 of 2 · Get help
        </T>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <View style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: theme.primary }} />
          <View style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: theme.primary }} />
        </View>
      </View>

      <Card>
        <Row gap={12}>
          <IconTile icon={type.icon} tone={type.tone} size={40} />
          <View style={{ flex: 1 }}>
            <T v="h3">{type.title}</T>
            <T v="caption" muted>
              {type.titleNe}
            </T>
          </View>
          <Button label="Change" icon="pencil" variant="ghost" compact onPress={() => router.back()} />
        </Row>
      </Card>
        <View style={{ gap: 12 }}>
          <T v="h2">
            What you can do now
          </T>
          {type.urgent ? (
            <Card tone="red">
              <Row gap={10} style={{ alignItems: 'flex-start' }}>
                <Icon name="alert" size={22} color={theme.danger} />
                <T style={{ flex: 1 }}>{type.urgent}</T>
              </Row>
            </Card>
          ) : null}
          {type.tip ? (
            <Card tone="blue">
              <Row gap={10} style={{ alignItems: 'flex-start' }}>
                <Icon name="lightbulb-on-outline" size={22} color={theme.primary} />
                <T style={{ flex: 1 }}>{type.tip}</T>
              </Row>
            </Card>
          ) : null}

          <T v="label" muted>
            Who is this for?
          </T>
          <ChipGroup>
            <Chip label="Me" icon="account" selected={!forOther} onPress={() => setForOther(false)} />
            <Chip label="Someone else" icon="account-multiple" selected={forOther} onPress={() => setForOther(true)} />
          </ChipGroup>

          {type.options.map((o, i) => (
            <Pressable
              key={o.title}
              accessibilityRole={o.kind === 'call' ? 'button' : 'link'}
              accessibilityLabel={`${i + 1}. ${o.title}. ${o.note}`}
              accessibilityHint={o.kind === 'call' ? 'Starts a phone call' : 'Opens the official form, filled in with your details'}
              onPress={() => choose(o, type)}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                padding: 14,
                minHeight: 64,
                borderRadius: 16,
                backgroundColor: i === 0 ? theme.primarySoft : theme.surface,
                borderWidth: 1,
                borderColor: theme.border,
                opacity: pressed ? 0.8 : 1,
              })}>
              <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: i === 0 ? theme.primary : theme.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
                <T v="label" color={i === 0 ? theme.onPrimary : theme.textMuted}>
                  {i + 1}
                </T>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <T v="h3">{o.title}</T>
                <T v="caption" muted>
                  {o.note}
                </T>
              </View>
              <Icon name={o.kind === 'call' ? 'phone' : 'file-document-edit-outline'} size={22} color={theme.primary} />
            </Pressable>
          ))}

          {!me?.reporterName ? (
            <T v="caption" muted>
              Tip: add your name and phone under Complaints & help → Your details, and the forms fill them in for you.
            </T>
          ) : null}
        </View>
    </Screen>
  );
}
