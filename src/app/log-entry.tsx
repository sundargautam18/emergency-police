import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, View } from 'react-native';

import { Button, Chip, ChipGroup, Field, Screen, T } from '@/components/ui';
import type { LogEntry } from '@/lib/log';
import { KEYS, useStored } from '@/lib/storage';

const HOW: { label: LogEntry['how']; icon: 'walk' | 'phone' | 'dots-horizontal' }[] = [
  { label: 'In person', icon: 'walk' },
  { label: 'Phone call', icon: 'phone' },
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
  const [entries, setEntries] = useStored<LogEntry[]>(KEYS.log, []);
  const [how, setHow] = useState<LogEntry['how']>('In person');
  const [station, setStation] = useState('');
  const [officer, setOfficer] = useState('');
  const [regNo, setRegNo] = useState('');
  const [response, setResponse] = useState('');

  const recentStations = useMemo(() => [...new Set(entries.map((e) => e.station))].slice(0, 4), [entries]);

  function addResponse(text: string) {
    setResponse((prev) => (prev.includes(text) ? prev : prev ? `${prev}. ${text}` : text));
  }

  function save() {
    if (!station.trim() || !response.trim()) {
      Alert.alert('Add details', 'Enter the station and what happened.');
      return;
    }
    const entry: LogEntry = { id: String(Date.now()), at: new Date().toISOString(), how, station: station.trim(), officer: officer.trim(), regNo: regNo.trim(), response: response.trim() };
    setEntries((prev) => [entry, ...prev]);
    router.back();
  }

  return (
    <Screen tabs={false}>
      <T muted>The time is recorded automatically: {new Date().toLocaleString('en-GB', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}</T>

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
      <Field label="Registration number (दर्ता नं.)" icon="pound" value={regNo} onChangeText={setRegNo} placeholder="Ask for it. Leave empty if not given." />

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

      <Button label="Save entry" icon="check" onPress={save} />
    </Screen>
  );
}
