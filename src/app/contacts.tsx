import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, View } from 'react-native';

import { ContactsArt } from '@/components/illustrations';
import { Avatar, Button, Card, Divider, EmptyState, Field, IconButton, ListRow, Screen, SectionHeader, T } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';
import { MAX_CONTACTS, useTrustedContacts } from '@/lib/contacts';
import { call } from '@/lib/geo';

export default function ContactsScreen() {
  const theme = useTheme();
  const { contacts, add, remove, full } = useTrustedContacts();
  const [manual, setManual] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  function saveManual() {
    if (add(name, phone)) {
      setName('');
      setPhone('');
      setManual(false);
    }
  }

  function confirmRemove(n: string, p: string) {
    Alert.alert(`Remove ${n}?`, 'They will no longer get your SOS location.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => remove(p) },
    ]);
  }

  return (
    <Screen tabs={false}>
      {contacts.length === 0 ? (
        <EmptyState
          art={<ContactsArt />}
          title="Who should we alert?"
          body={`Add up to ${MAX_CONTACTS} family members or friends. When you press "Send my location", they get an SMS with where you are.`}
        />
      ) : (
        <>
          <SectionHeader title={`Your contacts (${contacts.length}/${MAX_CONTACTS})`} />
          <Card style={{ gap: 8 }}>
            {contacts.map((c, i) => (
              <View key={c.phone} style={{ gap: 8 }}>
                {i > 0 ? <Divider /> : null}
                <ListRow
                  leading={<Avatar name={c.name} />}
                  title={c.name}
                  subtitle={c.phone}
                  trailing={
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <IconButton icon="phone" tone="green" label={`Call ${c.name}`} onPress={() => call(c.phone)} />
                      <IconButton icon="trash-can-outline" tone="red" label={`Remove ${c.name}`} onPress={() => confirmRemove(c.name, c.phone)} />
                    </View>
                  }
                />
              </View>
            ))}
          </Card>
        </>
      )}

      {full ? (
        <Card tone="amber">
          <T>Your list is full. Remove someone to add another person.</T>
        </Card>
      ) : (
        <View style={{ gap: 12 }}>
          <Button label="Choose from phone contacts" icon="contacts" onPress={() => router.push('/pick-contact')} />
          {manual ? (
            <Card>
              <T v="h3">Enter manually</T>
              <Field label="Name" icon="account-outline" value={name} onChangeText={setName} placeholder="e.g. Aama" autoFocus />
              <Field
                label="Mobile number"
                icon="phone-outline"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                placeholder="98XXXXXXXX"
              />
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Button label="Cancel" variant="outline" onPress={() => setManual(false)} />
                <Button label="Save" icon="check" onPress={saveManual} />
              </View>
            </Card>
          ) : (
            <Button label="Type a number instead" icon="dialpad" variant="secondary" onPress={() => setManual(true)} />
          )}
        </View>
      )}

      <T v="caption" muted style={{ textAlign: 'center', color: theme.textMuted }}>
        Contacts are saved only on this phone.
      </T>
    </Screen>
  );
}
