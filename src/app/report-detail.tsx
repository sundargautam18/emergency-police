import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Share, View } from 'react-native';

import { Avatar, Button, Card, Icon, IconTile, ListRow, Row, Screen, SectionHeader, T } from '@/components/ui';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { shareHtmlAsPdf } from '@/lib/pdf';
import { buildReportHtml, buildReportText, completeness, missingEssentials } from '@/lib/report';
import { deleteReport, useReport, useReportIds } from '@/lib/reports';

export default function ReportDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const [report, setReport, ready] = useReport(id);
  const [, setIds] = useReportIds();
  const [busy, setBusy] = useState(false);

  async function sharePdf() {
    const missing = missingEssentials(report).filter((m) => m !== 'photo');
    if (missing.length) {
      Alert.alert('Almost there', `Please add: ${missing.join(', ')}.`, [
        { text: 'Later', style: 'cancel' },
        { text: 'Add now', onPress: () => router.push({ pathname: '/report-form', params: { id } }) },
      ]);
      return;
    }
    setBusy(true);
    try {
      await shareHtmlAsPdf(buildReportHtml(report), 'Share missing person report');
    } catch (e) {
      Alert.alert('Could not create PDF', String(e));
    } finally {
      setBusy(false);
    }
  }

  function clear() {
    Alert.alert('Delete this report?', 'All details and the photo will be removed from this phone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteReport(id, setIds);
          router.back();
        },
      },
    ]);
  }

  if (!ready) return null;

  function toggleFound() {
    setReport((prev) => ({ ...prev, foundAt: prev.foundAt ? undefined : new Date().toISOString() }));
  }

  const pct = Math.round(completeness(report) * 100);
  const missing = missingEssentials(report);

  return (
    <Screen tabs={false}>
      {report.foundAt ? (
        <Card tone="green">
          <Row gap={12}>
            <IconTile icon="account-check" tone="green" size={36} />
            <T style={{ flex: 1 }}>Marked as found. Tell the police station so they can close the case.</T>
          </Row>
        </Card>
      ) : null}
      <Card>
        <Row gap={14}>
          {report.photo ? (
            <Image source={{ uri: `data:image/jpeg;base64,${report.photo}` }} style={{ width: 72, height: 92, borderRadius: Radius.md }} contentFit="cover" />
          ) : (
            <Avatar name={report.name || '?'} size={72} />
          )}
          <View style={{ flex: 1, gap: 4 }}>
            <T v="h2" numberOfLines={2}>
              {report.name || 'Name not added'}
            </T>
            <T v="caption" muted numberOfLines={2}>
              {[report.age && `${report.age} yrs`, report.gender].filter(Boolean).join(' · ') || 'Age and gender not added'}
            </T>
            {report.lastSeenWhere ? (
              <Row gap={4}>
                <Icon name="map-marker" size={14} color={theme.danger} />
                <T v="caption" muted numberOfLines={1} style={{ flex: 1 }}>
                  {report.lastSeenWhere}
                </T>
              </Row>
            ) : null}
          </View>
        </Row>
        <View style={{ gap: 6 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <T v="label" muted>
              Report complete
            </T>
            <T v="label" color={pct >= 80 ? theme.success : theme.warning}>
              {pct}%
            </T>
          </Row>
          <View style={{ height: 8, borderRadius: 4, backgroundColor: theme.surfaceAlt }}>
            <View style={{ width: `${pct}%`, height: 8, borderRadius: 4, backgroundColor: pct >= 80 ? theme.success : theme.warning }} />
          </View>
          {missing.length ? (
            <T v="caption" muted>
              Still needed: {missing.join(', ')}
            </T>
          ) : null}
        </View>
        <Button label="Continue editing" icon="pencil" variant="secondary" onPress={() => router.push({ pathname: '/report-form', params: { id } })} />
      </Card>

      <SectionHeader title="Share" />
      <Card style={{ gap: 6 }}>
        <ListRow icon="file-pdf-box" tone="red" title={busy ? 'Creating PDF…' : 'PDF for police'} subtitle="Print or show at the station" onPress={sharePdf} />
        <ListRow
          icon="whatsapp"
          tone="green"
          title="Message for social media"
          subtitle="Short appeal for WhatsApp, Viber, Facebook"
          onPress={() => Share.share({ message: buildReportText(report) })}
        />
        <ListRow icon="clipboard-text-clock" tone="teal" title="Log police contact" subtitle="Record who you spoke to and when" onPress={() => router.navigate('/log')} />
      </Card>

      <Card tone="blue">
        <Row gap={12} style={{ alignItems: 'flex-start' }}>
          <IconTile icon="information" tone="blue" size={36} />
          <T style={{ flex: 1 }}>
            If police ask for a written application, give them the PDF and ask for a registration number (दर्ता नं.).
          </T>
        </Row>
      </Card>

      <Button
        label={report.foundAt ? 'Mark as still missing' : 'Mark as found'}
        icon={report.foundAt ? 'account-alert' : 'account-check'}
        variant="outline"
        onPress={toggleFound}
      />
      <Button label="Delete report" icon="trash-can-outline" variant="ghost" onPress={clear} />
    </Screen>
  );
}
