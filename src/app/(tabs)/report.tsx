import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Alert, View } from 'react-native';

import { MissingArt } from '@/components/illustrations';
import { Avatar, Badge, Button, Card, EmptyState, IconButton, ListRow, Row, Screen, SectionHeader, T } from '@/components/ui';
import { Radius } from '@/constants/theme';
import { completeness, isStarted } from '@/lib/report';
import { deleteReport, newReportId, useReport, useReportIds } from '@/lib/reports';

const HOW = [
  { icon: 'form-select', title: 'Fill in 4 short steps', sub: 'About 3 minutes. Tap answers, type less.' },
  { icon: 'file-pdf-box', title: 'Get a ready report', sub: 'A PDF police can use as your written application.' },
  { icon: 'share-variant', title: 'Hand over and share', sub: 'Give it to police, send it on WhatsApp or Viber.' },
] as const;

export default function ReportTab() {
  const [ids, setIds] = useReportIds();

  function startNew() {
    const id = newReportId();
    setIds((prev) => [id, ...(prev ?? [])]);
    router.push({ pathname: '/report-form', params: { id } });
  }

  if (ids === null) return <Screen title="Missing person" subtitle="हराइरहेको व्यक्ति">{null}</Screen>;

  return (
    <Screen title="Missing person" subtitle="हराइरहेको व्यक्ति">
      {ids.length === 0 ? (
        <Card>
          <EmptyState art={<MissingArt />} title="Someone hasn't come home?" body="Report to police immediately. You do not have to wait 24 hours.">
            <Button label="Start report" icon="arrow-right" variant="danger" onPress={startNew} />
          </EmptyState>
        </Card>
      ) : (
        <>
          <Button label="New report" icon="plus" variant="danger" onPress={startNew} />
          <SectionHeader title={`Your reports (${ids.length})`} />
          {ids.map((id) => (
            <ReportCard key={id} id={id} />
          ))}
        </>
      )}
      <SectionHeader title="How it works" />
      <Card style={{ gap: 6 }}>
        {HOW.map((h, i) => (
          <ListRow key={h.title} icon={h.icon} tone={(['blue', 'purple', 'green'] as const)[i]} title={h.title} subtitle={h.sub} />
        ))}
      </Card>
    </Screen>
  );
}

function ReportCard({ id }: { id: string }) {
  const [report] = useReport(id);
  const [, setIds] = useReportIds();
  const started = isStarted(report);
  const pct = Math.round(completeness(report) * 100);
  const open = () => router.push(started ? { pathname: '/report-detail', params: { id } } : { pathname: '/report-form', params: { id } });
  const remove = () =>
    Alert.alert('Delete this report?', 'All details and the photo will be removed from this phone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteReport(id, setIds) },
    ]);
  return (
    // The delete button is kept outside the Card's Pressable so tapping it can't be
    // swallowed by the card's own press (which opens the report).
    <View>
      <Card onPress={open} style={{ paddingRight: 60 }}>
        <Row gap={14}>
          {report.photo ? (
            <Image source={{ uri: `data:image/jpeg;base64,${report.photo}` }} style={{ width: 56, height: 72, borderRadius: Radius.md }} contentFit="cover" />
          ) : (
            <Avatar name={report.name || '?'} size={56} />
          )}
          <View style={{ flex: 1, gap: 4 }}>
            <T v="h3" numberOfLines={1}>
              {report.name || 'Unnamed report'}
            </T>
            <T v="caption" muted numberOfLines={1}>
              {report.lastSeenWhere || 'Last seen place not added'}
            </T>
            <Row gap={6}>
              {report.foundAt ? <Badge label="Found" tone="green" /> : <Badge label="Missing" tone="red" />}
              <Badge label={`${pct}% complete`} tone={pct >= 80 ? 'green' : 'amber'} />
            </Row>
          </View>
        </Row>
      </Card>
      <View style={{ position: 'absolute', right: 8, top: 0, bottom: 0, justifyContent: 'center' }}>
        <IconButton icon="trash-can-outline" tone="red" label="Delete report" onPress={remove} />
      </View>
    </View>
  );
}
