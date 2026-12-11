import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, View } from 'react-native';

import { Button, Card, Chip, ChipGroup, Field, Icon, Row, Screen, T } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import type { LogEntry } from '@/lib/log';
import { KEYS, useStored } from '@/lib/storage';

const HOW: { label: LogEntry['how']; icon: 'walk' | 'phone' | 'web' | 'dots-horizontal' }[] = [
  { label: 'In person', icon: 'walk' },
  { label: 'Phone call', icon: 'phone' },
  { label: 'Online form', icon: 'web' },
  { label: 'Other', icon: 'dots-horizontal' },
];

/** Common responses, tap to add — families shouldn't have to type under stress. */
const RESPONSES = [
  'Complaint registered',
  'Asked for a written application',
  'Told to wait 24 hours',
  'Told to go to another station',
  'Refused to register',
  'Said they will search',
  'Took photo and details',
  'No answer',
];

export default function LogEntryScreen() {
  const theme = useTheme();
  const [entries, setEntries] = useStored<LogEntry[]>(KEYS.log, []);
  // ?id= opens an entry already saved (e.g. right after an online form was sent) to complete it.
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [existing] = useState(() => entries.find((e) => e.id === id));
  const [how, setHow] = useState<LogEntry['how']>(existing?.how ?? 'In person');
  const [station, setStation] = useState(existing?.station ?? '');
  const [officer, setOfficer] = useState(existing?.officer ?? '');
  const [regNo, setRegNo] = useState(existing?.regNo ?? '');
  const [response, setResponse] = useState(existing?.response ?? '');

  const recentStations = useMemo(() => [...new Set(entries.map((e) => e.station))].slice(0, 4), [entries]);

  function addResponse(text: string) {
    setResponse((prev) => (prev.includes(text) ? prev : prev ? `${prev}. ${text}` : text));
  }

  function save() {
    if (!station.trim() || !response.trim()) {
      Alert.alert('Add details', 'Enter the station and what happened.');
      return;
    }
    const fields = { how, station: station.trim(), officer: officer.trim(), regNo: regNo.trim(), response: response.trim() };
    if (existing) setEntries((prev) => prev.map((e) => (e.id === existing.id ? { ...e, ...fields } : e)));
    else setEntries((prev) => [{ id: String(Date.now()), at: new Date().toISOString(), ...fields }, ...prev]);
    router.back();
  }

  return (
    <Screen tabs={false}>
      {existing ? (
        <>
          <Stack.Screen options={{ title: 'Saved to your log' }} />
          <Card tone="green">
            <Row gap={10} style={{ alignItems: 'flex-start' }}>
              <Icon name="check-circle" size={22} color={theme.success} />
              <T style={{ flex: 1 }}>
                Saved at {new Date(existing.at).toLocaleString('en-GB', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}. Add the complaint or registration number the site showed you, so you can follow it up.
              </T>
            </Row>
          </Card>
        </>
      ) : (
        <T muted>The time is recorded automatically: {new Date().toLocaleString('en-GB', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}</T>
      )}

      <View style={{ gap: 8 }}>
        <T v="label" muted>
          How did you contact them?
        </T>
        <ChipGroup>
          {HOW.map((h) => (
            <Chip key={h.label} label={h.label} icon={h.icon} selected={how === h.label} onPress={() => setHow(h.label)} />
          ))}
        </ChipGroup>
      </View>

      <View style={{ gap: 8 }}>
        <Field label="Police station / office" icon="police-badge-outline" value={station} onChangeText={setStation} placeholder="e.g. Metropolitan Police Circle, Sundhara" />
        {recentStations.length ? (
          <ChipGroup>
            {recentStations.map((s) => (
              <Chip key={s} label={s} icon="history" selected={station === s} onPress={() => setStation(s)} />
            ))}
          </ChipGroup>
        ) : null}
      </View>

      <Field label="Officer's name and rank (if given)" icon="account-tie-outline" value={officer} onChangeText={setOfficer} placeholder="e.g. ASI Sharma" />
      <Field label="Registration / complaint number (दर्ता नं.)" icon="pound" value={regNo} onChangeText={setRegNo} placeholder="Ask for it. Leave empty if not given." />

      <View style={{ gap: 8 }}>
        <T v="label" muted>
          What happened? Tap all that apply
        </T>
        <ChipGroup>
          {RESPONSES.map((t) => (
            <Chip key={t} label={t} selected={response.includes(t)} onPress={() => addResponse(t)} />
          ))}
        </ChipGroup>
        <Field label="Details" icon="text" value={response} onChangeText={setResponse} multiline placeholder="What they said or asked you to do" />
      </View>

      <Button label={existing ? 'Done' : 'Save entry'} icon="check" onPress={save} />
    </Screen>
  );
}
