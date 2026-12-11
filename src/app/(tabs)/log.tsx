import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import { LogArt } from '@/components/illustrations';
import { Badge, Button, Card, EmptyState, Icon, IconButton, IconTile, Row, Screen, SectionHeader, T } from '@/components/ui';
import { ESCALATION_STEPS } from '@/constants/emergency';
import { useTheme } from '@/hooks/use-theme';
import { buildLogHtml, since, type LogEntry } from '@/lib/log';
import { formatTime, shareHtmlAsPdf } from '@/lib/pdf';
import { KEYS, useStored } from '@/lib/storage';

export default function LogScreen() {
  const theme = useTheme();
  const [entries, setEntries] = useStored<LogEntry[]>(KEYS.log, []);
  const [busy, setBusy] = useState(false);

  function remove(id: string) {
    Alert.alert('Delete entry?', 'Deleted entries cannot be recovered.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => setEntries((prev) => prev.filter((e) => e.id !== id)) },
    ]);
  }

  async function exportPdf() {
    setBusy(true);
    try {
      await shareHtmlAsPdf(buildLogHtml(entries), 'Share police contact log');
    } catch (e) {
      Alert.alert('Could not create PDF', String(e));
    } finally {
      setBusy(false);
    }
  }

  const first = entries.at(-1);

  return (
    <Screen title="Police log" subtitle="Every call and visit, timestamped">
      {first ? (
        <Card tone="red">
          <Row gap={12}>
            <IconTile icon="timer-sand" tone="red" size={44} />
            <View style={{ flex: 1 }}>
              <T v="h2" color={theme.danger}>
                {since(first.at)}
              </T>
              <T v="caption">
                since first contact ({formatTime(first.at)}) · {entries.length} contact{entries.length === 1 ? '' : 's'}
              </T>
            </View>
          </Row>
        </Card>
      ) : (
        <Card>
          <EmptyState
            art={<LogArt />}
            title="Keep a record"
            body="Each time you call or visit police, add it here. The exact time is saved automatically. If police don't act, this record helps you escalate."
          />
        </Card>
      )}

      <Row>
        <Button label="Add entry" icon="plus" onPress={() => router.push('/log-entry')} />
        {entries.length ? <Button label="PDF" icon="file-pdf-box" variant="secondary" loading={busy} onPress={exportPdf} style={{ flexGrow: 0 }} /> : null}
      </Row>

      {entries.length ? (
        <View>
          {entries.map((e, i) => (
            <View key={e.id} style={{ flexDirection: 'row', gap: 14 }}>
              {/* timeline rail */}
              <View style={{ alignItems: 'center', width: 20 }}>
                <View style={{ width: 2, height: 18, backgroundColor: i === 0 ? 'transparent' : theme.border }} />
                <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: i === 0 ? theme.primary : theme.surface, borderWidth: 3, borderColor: theme.primary }} />
                <View style={{ width: 2, flex: 1, backgroundColor: i === entries.length - 1 ? 'transparent' : theme.border }} />
              </View>
              <Card style={{ flex: 1, marginVertical: 6, gap: 8 }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <Row gap={6}>
                    <Icon name={e.how === 'Phone call' ? 'phone' : e.how === 'In person' ? 'walk' : e.how === 'Online form' ? 'web' : 'dots-horizontal'} size={16} color={theme.textMuted} />
                    <T v="label" muted>
                      {formatTime(e.at)}
                    </T>
                  </Row>
                  <IconButton icon="trash-can-outline" tone="red" size={32} label="Delete entry" onPress={() => remove(e.id)} />
                </Row>
                <T v="h3" selectable>
                  {e.station}
                </T>
                {e.officer || e.regNo ? (
                  <Row gap={6} style={{ flexWrap: 'wrap' }}>
                    {e.officer ? <Badge label={e.officer} tone="blue" /> : null}
                    {e.regNo ? <Badge label={`Reg. ${e.regNo}`} tone="green" /> : <Badge label="Not registered" tone="amber" />}
                  </Row>
                ) : (
                  <Badge label="Not registered" tone="amber" />
                )}
                <T selectable>{e.response}</T>
              </Card>
            </View>
          ))}
        </View>
      ) : null}

      <SectionHeader title="If police don't act" />
      <Card>
        {ESCALATION_STEPS.map((s, i) => (
          <Row key={s.title} gap={14} style={{ alignItems: 'flex-start' }}>
            <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: theme.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
              <T v="label" color={theme.primary}>
                {i + 1}
              </T>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <T v="h3">{s.title}</T>
              <T v="caption" muted>
                {s.body}
              </T>
            </View>
          </Row>
        ))}
      </Card>
    </Screen>
  );
}
