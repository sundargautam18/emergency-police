import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { KeyboardAwareScrollView, KeyboardStickyView, type KeyboardAwareScrollViewRef } from 'react-native-keyboard-controller';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Card, Chip, ChipGroup, Field, Icon, IconTile, Row, T, tap } from '@/components/ui';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { areaName, getPosition, mapsLink } from '@/lib/geo';
import { isStarted, missingEssentials, type Report, type Reporter } from '@/lib/report';
import { deleteReport, useReport, useReportIds } from '@/lib/reports';
import { KEYS, useStored } from '@/lib/storage';

const STEPS = [
  { title: 'Who is missing?', icon: 'account' },
  { title: 'When & where last seen', icon: 'map-marker-question' },
  { title: 'What do they look like?', icon: 'tshirt-crew' },
  { title: 'Your details & review', icon: 'check-decagram' },
] as const;

const GENDERS = ['Female', 'Male', 'Other'];
const HEIGHTS = ['Below 5 ft', '5 – 5′5″', '5′6″ – 6 ft', 'Above 6 ft'];
const BUILDS = ['Slim', 'Medium', 'Heavy'];
const RELATIONS = ['Mother', 'Father', 'Sister', 'Brother', 'Spouse', 'Friend', 'Relative'];
const MEDICAL = ['None', 'Diabetes', 'Epilepsy', 'Heart condition', 'Mental health', 'Pregnant', 'Disability'];

function fmt(d: Date) {
  return d.toLocaleString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const WHEN: { label: string; at: () => Date }[] = [
  { label: 'Just now', at: () => new Date() },
  { label: '1 hour ago', at: () => new Date(Date.now() - 36e5) },
  { label: '3 hours ago', at: () => new Date(Date.now() - 3 * 36e5) },
  {
    label: 'This morning',
    at: () => {
      const d = new Date();
      d.setHours(8, 0, 0, 0);
      return d;
    },
  },
  {
    label: 'Last night',
    at: () => {
      const d = new Date(Date.now() - 864e5);
      d.setHours(21, 0, 0, 0);
      return d;
    },
  },
  { label: 'Yesterday', at: () => new Date(Date.now() - 864e5) },
];

/** Toggle a value in a comma-separated list (for multi-select chips). */
function toggleIn(list: string, v: string) {
  const items = list
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (v === 'None') return items.includes('None') ? '' : 'None';
  const rest = items.filter((i) => i !== 'None');
  return (rest.includes(v) ? rest.filter((i) => i !== v) : [...rest, v]).join(', ');
}

export default function ReportForm() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const scroll = useRef<KeyboardAwareScrollViewRef>(null);
  const { id, from } = useLocalSearchParams<{ id: string; from?: string }>();
  const [report, setReport] = useReport(id);
  const [reporter, setReporter, reporterReady] = useStored<Reporter | null>(KEYS.reporter, null);
  const [step, setStep] = useState(0);
  const [locating, setLocating] = useState(false);
  const [remember, setRemember] = useState(true);

  const r = report;
  const set = <K extends keyof Report>(k: K, v: Report[K]) =>
    setReport((prev) => ({
      ...prev,
      [k]: v,
      createdAt: prev.createdAt ?? new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }));

  // Leaving a brand-new report without filling anything in discards it instead of leaving an empty card behind.
  const [, setIds] = useReportIds();
  const latest = useRef(report);
  useEffect(() => {
    latest.current = report;
  }, [report]);
  useEffect(
    () => () => {
      if (!isStarted(latest.current)) deleteReport(id, setIds);
    },
    [id, setIds],
  );

  // Prefill the reporter's details from last time.
  useEffect(() => {
    if (!reporterReady || !reporter) return;
    setReport((prev) => (prev.reporterName || prev.reporterPhone ? prev : { ...prev, ...reporter }));
  }, [reporterReady, reporter, setReport]);

  function go(n: number) {
    setStep(n);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }

  function finish() {
    if (remember) {
      setReporter({
        reporterName: r.reporterName,
        reporterRelation: r.reporterRelation,
        reporterPhone: r.reporterPhone,
      });
    }
    // Opened from the report itself: go back to it. New report: open it, so the next steps are the first thing seen.
    if (from === 'detail') router.back();
    else router.replace({ pathname: '/report-detail', params: { id } });
  }

  async function addPhoto(source: 'camera' | 'library') {
    const opts: ImagePicker.ImagePickerOptions = {
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.3,
      base64: true,
    };
    if (source === 'camera') {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Camera permission needed', 'Allow camera access in Settings, or choose a photo from the gallery.');
        return;
      }
    }
    const res = source === 'camera' ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    const b64 = res.assets?.[0]?.base64;
    if (!res.canceled && b64) set('photo', b64);
  }

  async function useMyLocation() {
    setLocating(true);
    try {
      const pos = await getPosition();
      if (!pos) {
        Alert.alert('Location unavailable', 'Turn on location, or type the place.');
        return;
      }
      const name = await areaName(pos);
      set('lastSeenWhere', `${name ?? 'Current location'} (${mapsLink(pos)})`);
    } finally {
      setLocating(false);
    }
  }

  const missing = missingEssentials(r);

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen options={{ title: `Step ${step + 1} of ${STEPS.length}` }} />

      {/* progress */}
      <View style={{ paddingHorizontal: 20, paddingBottom: 12, gap: 12 }}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {STEPS.map((s, i) => (
            <Pressable
              key={s.title}
              onPress={() => go(i)}
              hitSlop={8}
              style={{
                flex: 1,
                height: 6,
                borderRadius: 3,
                backgroundColor: i <= step ? theme.primary : theme.border,
              }}
            />
          ))}
        </View>
        <Row gap={12}>
          <IconTile icon={STEPS[step].icon} tone="blue" size={40} />
          <T v="h1" style={{ flex: 1 }}>
            {STEPS[step].title}
          </T>
        </Row>
      </View>

      <View style={{ flex: 1 }}>
        {/* Scrolls the focused field above the keyboard and the sticky footer. */}
        <KeyboardAwareScrollView
          ref={scroll}
          bottomOffset={96}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: 20, paddingTop: 4, gap: 16 }}>
          <Animated.View key={step} entering={FadeInRight.duration(220)} style={{ gap: 16 }}>
            {step === 0 ? (
              <>
                <Card>
                  <Row gap={16}>
                    <View
                      style={{
                        width: 96,
                        height: 124,
                        borderRadius: Radius.md,
                        backgroundColor: theme.surfaceAlt,
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden',
                      }}>
                      {r.photo ? (
                        <Image source={{ uri: `data:image/jpeg;base64,${r.photo}` }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
                      ) : (
                        <Icon name="account-box-outline" size={44} color={theme.textMuted} />
                      )}
                    </View>
                    <View style={{ flex: 1, gap: 8 }}>
                      <T v="h3">Recent photo</T>
                      <T v="caption" muted>
                        A clear face photo helps police most.
                      </T>
                      <Button label="Camera" icon="camera" variant="secondary" compact onPress={() => addPhoto('camera')} />
                      <Button label="Gallery" icon="image" variant="secondary" compact onPress={() => addPhoto('library')} />
                    </View>
                  </Row>
                </Card>
                <Field
                  label="Full name / पूरा नाम"
                  icon="account-outline"
                  value={r.name}
                  onChangeText={(v) => set('name', v)}
                  placeholder="As on citizenship / ID"
                  autoCapitalize="words"
                />
                <Field
                  label="Age"
                  icon="cake-variant-outline"
                  value={r.age}
                  onChangeText={(v) => set('age', v.replace(/\D/g, ''))}
                  keyboardType="number-pad"
                  placeholder="e.g. 19"
                  maxLength={3}
                />
                <View style={{ gap: 8 }}>
                  <T v="label" muted>
                    Gender
                  </T>
                  <ChipGroup>
                    {GENDERS.map((g) => (
                      <Chip key={g} label={g} selected={r.gender === g} onPress={() => set('gender', r.gender === g ? '' : g)} />
                    ))}
                  </ChipGroup>
                </View>
                <Field
                  label="Their mobile number"
                  icon="cellphone"
                  value={r.phone}
                  onChangeText={(v) => set('phone', v)}
                  keyboardType="phone-pad"
                  placeholder="98XXXXXXXX"
                  hint="Police can request its last location from the telecom operator."
                />
              </>
            ) : null}

            {step === 1 ? (
              <>
                <View style={{ gap: 8 }}>
                  <T v="label" muted>
                    When did you last see or hear from them?
                  </T>
                  <ChipGroup>
                    {WHEN.map((w) => (
                      <Chip key={w.label} label={w.label} icon="clock-outline" onPress={() => set('lastSeenWhen', fmt(w.at()))} />
                    ))}
                  </ChipGroup>
                  <Field
                    label="Date and time"
                    icon="calendar-clock"
                    value={r.lastSeenWhen}
                    onChangeText={(v) => set('lastSeenWhen', v)}
                    placeholder="Tap a chip above or type"
                  />
                </View>
                <View style={{ gap: 8 }}>
                  <Field
                    label="Place last seen"
                    icon="map-marker-outline"
                    value={r.lastSeenWhere}
                    onChangeText={(v) => set('lastSeenWhere', v)}
                    multiline
                    placeholder="Hotel / area / bus park / city"
                  />
                  <Button
                    label="Use my current location"
                    icon="crosshairs-gps"
                    variant="outline"
                    compact
                    loading={locating}
                    onPress={useMyLocation}
                  />
                </View>
                <Field
                  label="Travel details"
                  icon="bus"
                  value={r.travel}
                  onChangeText={(v) => set('travel', v)}
                  multiline
                  placeholder="Bus / flight / bike number, route, ticket"
                />
                <Field
                  label="Were they meeting someone?"
                  icon="account-multiple-outline"
                  value={r.meeting}
                  onChangeText={(v) => set('meeting', v)}
                  multiline
                  placeholder="Name, phone, how they know them"
                />
              </>
            ) : null}

            {step === 2 ? (
              <>
                <View style={{ gap: 8 }}>
                  <T v="label" muted>
                    Height
                  </T>
                  <ChipGroup>
                    {HEIGHTS.map((h) => (
                      <Chip key={h} label={h} selected={r.height === h} onPress={() => set('height', r.height === h ? '' : h)} />
                    ))}
                  </ChipGroup>
                </View>
                <View style={{ gap: 8 }}>
                  <T v="label" muted>
                    Build
                  </T>
                  <ChipGroup>
                    {BUILDS.map((b) => (
                      <Chip key={b} label={b} selected={r.build === b} onPress={() => set('build', r.build === b ? '' : b)} />
                    ))}
                  </ChipGroup>
                </View>
                <Field
                  label="Clothing when last seen"
                  icon="tshirt-crew-outline"
                  value={r.clothing}
                  onChangeText={(v) => set('clothing', v)}
                  multiline
                  placeholder="e.g. red kurta, black jacket, white shoes, blue bag"
                />
                <Field
                  label="Marks, glasses, tattoos"
                  icon="eye-outline"
                  value={r.marks}
                  onChangeText={(v) => set('marks', v)}
                  placeholder="e.g. mole on left cheek, glasses"
                />
                <View style={{ gap: 8 }}>
                  <T v="label" muted>
                    Medical needs (tap all that apply)
                  </T>
                  <ChipGroup>
                    {MEDICAL.map((m) => (
                      <Chip key={m} label={m} selected={r.medical.split(', ').includes(m)} onPress={() => set('medical', toggleIn(r.medical, m))} />
                    ))}
                  </ChipGroup>
                </View>
                <Field
                  label="Social media accounts"
                  icon="at"
                  value={r.online}
                  onChangeText={(v) => set('online', v)}
                  placeholder="Facebook / Instagram / TikTok names"
                />
                <Field
                  label="Anything else"
                  icon="text"
                  value={r.notes}
                  onChangeText={(v) => set('notes', v)}
                  multiline
                  placeholder="Threats, arguments, unusual calls…"
                />
              </>
            ) : null}

            {step === 3 ? (
              <>
                <Field
                  label="Your name"
                  icon="account-outline"
                  value={r.reporterName}
                  onChangeText={(v) => set('reporterName', v)}
                  autoCapitalize="words"
                />
                <View style={{ gap: 8 }}>
                  <T v="label" muted>
                    You are their…
                  </T>
                  <ChipGroup>
                    {RELATIONS.map((rel) => (
                      <Chip
                        key={rel}
                        label={rel}
                        selected={r.reporterRelation === rel}
                        onPress={() => set('reporterRelation', r.reporterRelation === rel ? '' : rel)}
                      />
                    ))}
                  </ChipGroup>
                </View>
                <Field
                  label="Your phone"
                  icon="phone-outline"
                  value={r.reporterPhone}
                  onChangeText={(v) => set('reporterPhone', v)}
                  keyboardType="phone-pad"
                />
                <Chip
                  label="Remember my details for next time"
                  icon={remember ? 'checkbox-marked' : 'checkbox-blank-outline'}
                  selected={remember}
                  onPress={() => setRemember(!remember)}
                />

                <Card tone={missing.length ? 'amber' : 'green'}>
                  <Row gap={12} style={{ alignItems: 'flex-start' }}>
                    <IconTile
                      icon={missing.length ? 'alert-circle-outline' : 'check-circle-outline'}
                      tone={missing.length ? 'amber' : 'green'}
                      size={36}
                    />
                    <View style={{ flex: 1, gap: 4 }}>
                      <T v="h3">{missing.length ? 'A few things are missing' : 'Report is ready'}</T>
                      <T v="caption">
                        {missing.length
                          ? `Add if you can: ${missing.join(', ')}. You can still save and share now.`
                          : 'Save, and the app shows you what to do next.'}
                      </T>
                    </View>
                  </Row>
                </Card>
              </>
            ) : null}
          </Animated.View>
        </KeyboardAwareScrollView>

        {/* footer rides on top of the keyboard */}
        <KeyboardStickyView offset={{ opened: insets.bottom }}>
          <View
            style={{
              flexDirection: 'row',
              gap: 12,
              paddingHorizontal: 20,
              paddingTop: 12,
              paddingBottom: insets.bottom + 12,
              backgroundColor: theme.surface,
              borderTopWidth: 1,
              borderTopColor: theme.border,
            }}>
            {step > 0 ? (
              <Button label="Back" icon="arrow-left" variant="outline" onPress={() => go(step - 1)} style={{ flexGrow: 0, paddingHorizontal: 18 }} />
            ) : null}
            {step < STEPS.length - 1 ? (
              <Button
                label="Next"
                icon="arrow-right"
                onPress={() => {
                  tap();
                  go(step + 1);
                }}
              />
            ) : (
              <Button label="Save and see next steps" icon="check" variant="danger" onPress={finish} />
            )}
          </View>
        </KeyboardStickyView>
      </View>
    </View>
  );
}
