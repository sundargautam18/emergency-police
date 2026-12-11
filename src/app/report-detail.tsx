import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Share, View } from 'react-native';

import { ReportSteps, type Step } from '@/components/report-steps';
import { Avatar, Button, Card, Field, Icon, IconTile, Row, Screen, T } from '@/components/ui';
import { POLICE_EMERGENCY } from '@/constants/emergency';
import { POLICE_COMPLAINT_URL } from '@/constants/gov-forms';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { call } from '@/lib/geo';
import { shareHtmlAsPdf } from '@/lib/pdf';
import { base64Bytes, setPrefill } from '@/lib/prefill';
import { buildPoliceComplaint, buildReportHtml, buildReportText, missingEssentials, missingForPolice, type Report } from '@/lib/report';
import { deleteReport, useReport, useReportIds } from '@/lib/reports';

export default function ReportDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const [report, setReport, ready] = useReport(id);
  const [, setIds] = useReportIds();
  const [busy, setBusy] = useState(false);

  const edit = () => router.push({ pathname: '/report-form', params: { id, from: 'detail' } });

  function markStep(step: keyof NonNullable<Report['steps']>, done: boolean) {
    setReport((prev) => ({ ...prev, steps: { ...prev.steps, [step]: done ? new Date().toISOString() : undefined } }));
  }

  async function sharePdf() {
    setBusy(true);
    try {
      await shareHtmlAsPdf(buildReportHtml(report), 'Share missing person report');
    } catch (e) {
      Alert.alert('Could not create PDF', String(e));
    } finally {
      setBusy(false);
    }
  }

  /** Opens the official Nepal Police complaint form in the app with this report typed in. The family submits it. */
  function fileOnline() {
    const { subject, messages } = buildPoliceComplaint(report);
    // The form accepts attachments up to 2 MB.
    const photoFits = !!report.photo && base64Bytes(report.photo) < 2 * 1024 * 1024;
    const photoHint = !report.photo ? '' : photoFits ? '' : 'The photo is over 2 MB, so attach a smaller one yourself. ';
    setPrefill({
      fields: { name: report.reporterName.trim(), phone: report.reporterPhone.trim(), subject, messages },
      files: photoFits ? { attachment: { base64: report.photo!, filename: 'missing-person.jpg' } } : undefined,
      hint: `${photoHint}Check the text, choose the district where the person went missing, enter your email, tap “OTP ईमेलमा पठाउनुहोस्”, type the code from your email, then tap पठाउनुहोस्.`,
    });
    setReport((prev) => ({ ...prev, policeSubmittedAt: prev.policeSubmittedAt ?? new Date().toISOString() }));
    router.push({ pathname: '/gov-form', params: { url: POLICE_COMPLAINT_URL, title: 'Nepal Police complaint', owner: 'Nepal Police' } });
  }

  async function shareAppeal() {
    const res = await Share.share({ message: buildReportText(report) });
    if (res.action === Share.sharedAction) markStep('share', true);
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

  const needed = missingForPolice(report);
  const optional = missingEssentials(report).filter((m) => m === 'photo');

  const steps: Step[] = [
    {
      id: 'details',
      title: 'Finish the key details',
      summary: needed.length ? `Still needed: ${needed.join(', ')}` : 'Name, last seen, and your contact are added',
      done: needed.length === 0,
      body: (
        <>
          <T>Police need these before they can register the complaint.</T>
          {needed.length ? (
            <T v="caption" color={theme.danger}>
              Still needed: {needed.join(', ')}
            </T>
          ) : null}
          {optional.length ? (
            <T v="caption" muted>
              A recent photo helps a lot. Add one if you can.
            </T>
          ) : null}
          <Button label="Add details" icon="pencil" onPress={edit} />
        </>
      ),
    },
    {
      id: 'police',
      title: 'Submit the complaint to police',
      summary: report.steps?.police
        ? 'Submitted'
        : report.policeSubmittedAt
          ? 'Online form opened. Did you press send?'
          : 'File it online now: the form is filled in for you',
      done: !!report.steps?.police,
      onToggleDone: () => markStep('police', !report.steps?.police),
      body: (
        <>
          <T>
            You do not have to wait 24 hours. Send your complaint to Nepal Police now. Your report and photo are filled into their official
            form; you check it and press send.
          </T>
          <Button
            label={report.policeSubmittedAt ? 'Open the complaint form again' : 'File complaint online now'}
            icon="file-send"
            variant="danger"
            onPress={fileOnline}
          />
          <T v="caption" muted>
            You need an email address: the form sends a code there before it accepts the complaint.
          </T>
          <Button label={`Call ${POLICE_EMERGENCY} if they may be in danger`} icon="phone" variant="outline" onPress={() => call(POLICE_EMERGENCY)} />
          <View style={{ height: 1, backgroundColor: theme.border, marginVertical: 2 }} />
          <T v="label" muted>
            Also go in person if you can
          </T>
          <T v="caption" muted>
            A station must register it and give you a number. Show them the report.
          </T>
          <Row gap={8}>
            <Button label="Nearest station" icon="police-station" variant="secondary" compact onPress={() => router.navigate('/stations')} />
            <Button label={busy ? 'Creating…' : 'Report PDF'} icon="file-pdf-box" variant="secondary" compact loading={busy} onPress={sharePdf} />
          </Row>
        </>
      ),
    },
    {
      id: 'registration',
      title: 'Get the registration number',
      summary: report.registrationNo ? `दर्ता नं. ${report.registrationNo}` : 'Ask police for the दर्ता नं. and write it here',
      done: !!report.registrationNo?.trim(),
      body: (
        <>
          <T>Ask the officer to register the complaint and give you its number. It proves you reported, and you need it to follow up.</T>
          <Field
            label="Registration number (दर्ता नं.)"
            icon="pound"
            value={report.registrationNo ?? ''}
            onChangeText={(v) => setReport((prev) => ({ ...prev, registrationNo: v }))}
            placeholder="e.g. 245"
          />
          <Field
            label="Police station or office"
            icon="police-station"
            value={report.policeStation ?? ''}
            onChangeText={(v) => setReport((prev) => ({ ...prev, policeStation: v }))}
            placeholder="e.g. Metropolitan Police Circle, Bhaktapur"
            hint="Saved on this phone and printed on the PDF."
          />
        </>
      ),
    },
    {
      id: 'share',
      title: 'Ask family and the public to help',
      summary: report.steps?.share ? 'Shared' : 'Send the appeal on WhatsApp, Viber or Facebook',
      done: !!report.steps?.share,
      onToggleDone: () => markStep('share', !report.steps?.share),
      body: (
        <>
          <T>Send a short appeal with the person&apos;s description and a number to call. Ask people to share it.</T>
          <Button label="Share appeal" icon="share-variant" onPress={shareAppeal} />
          <Button label="Share the PDF" icon="file-pdf-box" variant="secondary" loading={busy} onPress={sharePdf} />
        </>
      ),
    },
    {
      id: 'follow',
      title: 'Follow up every day',
      summary: 'Write down every call and visit. Escalate if nothing happens.',
      done: false,
      body: (
        <>
          <T>
            Call or visit the station daily and write down who you spoke to. If police don&apos;t act, the Rights tab shows who to go to next.
          </T>
          <Button label="Add to log" icon="clipboard-text-clock" onPress={() => router.push('/log-entry')} />
          <Button label="If police do not act" icon="bullhorn" variant="secondary" onPress={() => router.navigate('/rights')} />
        </>
      ),
    },
  ];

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
            <Image source={{ uri: `data:image/jpeg;base64,${report.photo}` }} style={{ width: 64, height: 82, borderRadius: Radius.md }} contentFit="cover" />
          ) : (
            <Avatar name={report.name || '?'} size={64} />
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
          <Button label="Edit" icon="pencil" variant="ghost" compact onPress={edit} />
        </Row>
      </Card>

      {report.foundAt ? null : <ReportSteps steps={steps} />}

      <View style={{ height: 4 }} />
      <Button
        label={report.foundAt ? 'Mark as still missing' : 'Mark as found'}
        icon={report.foundAt ? 'account-alert' : 'account-check'}
        variant="outline"
        onPress={() => setReport((prev) => ({ ...prev, foundAt: prev.foundAt ? undefined : new Date().toISOString() }))}
      />
      <Button label="Delete report" icon="trash-can-outline" variant="ghost" onPress={clear} />
    </Screen>
  );
}
