import * as Contacts from 'expo-contacts/legacy';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Linking, Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ContactsArt } from '@/components/illustrations';
import { Avatar, Badge, Button, EmptyState, Icon, T, tap } from '@/components/ui';
import { Font, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useTrustedContacts } from '@/lib/contacts';

type Person = { id: string; name: string; numbers: string[] };
type State = { status: 'loading' } | { status: 'denied'; canAskAgain: boolean } | { status: 'ready'; people: Person[] } | { status: 'error'; message: string };

async function loadPeople(): Promise<State> {
  const perm = await Contacts.requestPermissionsAsync();
  if (!perm.granted) return { status: 'denied', canAskAgain: perm.canAskAgain };
  const { data } = await Contacts.getContactsAsync({
    fields: [Contacts.Fields.Name, Contacts.Fields.PhoneNumbers],
    sort: Contacts.SortTypes.FirstName,
  });
  const people = data
    .map((c) => ({
      id: c.id ?? c.name,
      name: c.name || 'No name',
      numbers: [...new Set((c.phoneNumbers ?? []).map((p) => (p.number ?? '').trim()).filter(Boolean))],
    }))
    .filter((p) => p.numbers.length > 0);
  return { status: 'ready', people };
}

export default function PickContactScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { add, has, contacts } = useTrustedContacts();
  const [state, setState] = useState<State>({ status: 'loading' });
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    loadPeople()
      .then(setState)
      .catch((e) => setState({ status: 'error', message: String(e?.message ?? e) }));
  }, []);

  const people = useMemo(() => {
    if (state.status !== 'ready') return [];
    const q = query.trim().toLowerCase();
    if (!q) return state.people;
    const qd = q.replace(/\D/g, '');
    return state.people.filter(
      (p) => p.name.toLowerCase().includes(q) || (qd.length > 2 && p.numbers.some((n) => n.replace(/\D/g, '').includes(qd))),
    );
  }, [state, query]);

  function choose(p: Person, number: string) {
    if (add(p.name, number)) router.back();
  }

  if (state.status === 'loading') {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        <ActivityIndicator size="large" color={theme.primary} />
        <T muted>Loading your contacts…</T>
      </View>
    );
  }

  if (state.status !== 'ready') {
    return (
      <View style={{ flex: 1, padding: 24, justifyContent: 'center' }}>
        <EmptyState
          art={<ContactsArt />}
          title={state.status === 'denied' ? 'Allow access to contacts' : 'Could not load contacts'}
          body={
            state.status === 'denied'
              ? 'Surakshit Nepal needs permission to show your contacts so you can pick trusted people. Nothing is uploaded.'
              : state.message
          }>
          {state.status === 'denied' && !state.canAskAgain ? (
            <Button label="Open settings" icon="cog" onPress={() => Linking.openSettings()} />
          ) : (
            <Button
              label="Try again"
              icon="refresh"
              onPress={() => {
                setState({ status: 'loading' });
                loadPeople().then(setState).catch((e) => setState({ status: 'error', message: String(e?.message ?? e) }));
              }}
            />
          )}
          <Button label="Type a number instead" variant="secondary" onPress={() => router.back()} />
        </EmptyState>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12, gap: 8 }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
            backgroundColor: theme.surfaceAlt,
            borderRadius: Radius.md,
            paddingHorizontal: 14,
          }}>
          <Icon name="magnify" size={22} color={theme.textMuted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search name or number"
            placeholderTextColor={theme.textMuted}
            autoFocus
            style={{ flex: 1, paddingVertical: 12, fontSize: 16, fontFamily: Font.regular, color: theme.text }}
          />
          {query ? (
            <Pressable onPress={() => setQuery('')} hitSlop={10}>
              <Icon name="close-circle" size={20} color={theme.textMuted} />
            </Pressable>
          ) : null}
        </View>
        <T v="caption" muted>
          {state.people.length} contacts · {contacts.length}/5 chosen
        </T>
      </View>

      <FlatList
        data={people}
        keyExtractor={(p) => p.id}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 24 }}
        ListEmptyComponent={<T muted style={{ textAlign: 'center', marginTop: 40 }}>No matching contacts</T>}
        renderItem={({ item: p }) => {
          const added = p.numbers.some(has);
          const expanded = open === p.id;
          return (
            <View style={{ borderBottomWidth: 1, borderBottomColor: theme.border }}>
              <Pressable
                disabled={added}
                onPress={() => {
                  tap();
                  if (p.numbers.length === 1) choose(p, p.numbers[0]);
                  else setOpen(expanded ? null : p.id);
                }}
                style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12, opacity: pressed ? 0.6 : 1 })}>
                <Avatar name={p.name} size={44} />
                <View style={{ flex: 1 }}>
                  <T v="h3" numberOfLines={1}>
                    {p.name}
                  </T>
                  <T v="caption" muted numberOfLines={1}>
                    {p.numbers.length === 1 ? p.numbers[0] : `${p.numbers.length} numbers`}
                  </T>
                </View>
                {added ? (
                  <Badge label="Added" tone="green" />
                ) : (
                  <Icon name={p.numbers.length > 1 ? (expanded ? 'chevron-up' : 'chevron-down') : 'plus-circle'} size={26} color={theme.primary} />
                )}
              </Pressable>
              {expanded ? (
                <View style={{ gap: 8, paddingBottom: 12, paddingLeft: 58 }}>
                  {p.numbers.map((n) => (
                    <Pressable
                      key={n}
                      onPress={() => {
                        tap();
                        choose(p, n);
                      }}
                      style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: theme.primarySoft, borderRadius: Radius.sm, padding: 12 }}>
                      <Icon name="phone" size={18} color={theme.primary} />
                      <T v="bodyStrong" color={theme.primary} style={{ flex: 1 }}>
                        {n}
                      </T>
                      <Icon name="plus" size={20} color={theme.primary} />
                    </Pressable>
                  ))}
                </View>
              ) : null}
            </View>
          );
        }}
      />
    </View>
  );
}
