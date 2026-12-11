import { Alert } from 'react-native';

import { KEYS, useStored } from '@/lib/storage';

export type Trusted = { name: string; phone: string };
export const MAX_CONTACTS = 5;

const digits = (p: string) => p.replace(/\D/g, '').replace(/^977/, '');

export function useTrustedContacts() {
  const [contacts, setContacts, ready] = useStored<Trusted[]>(KEYS.contacts, []);

  /** Returns true if added. Shows an alert explaining why not otherwise. */
  function add(name: string, phone: string) {
    const n = name.trim();
    const p = phone.trim();
    if (!n || digits(p).length < 7) {
      Alert.alert('Check details', 'Enter a name and a valid phone number.');
      return false;
    }
    if (contacts.length >= MAX_CONTACTS) {
      Alert.alert('List is full', `You can save up to ${MAX_CONTACTS} trusted contacts. Remove one first.`);
      return false;
    }
    if (contacts.some((c) => digits(c.phone) === digits(p))) {
      Alert.alert('Already added', `${n} is already a trusted contact.`);
      return false;
    }
    setContacts([...contacts, { name: n, phone: p }]);
    return true;
  }

  function remove(phone: string) {
    setContacts(contacts.filter((c) => c.phone !== phone));
  }

  const has = (phone: string) => contacts.some((c) => digits(c.phone) === digits(phone));

  return { contacts, add, remove, has, ready, full: contacts.length >= MAX_CONTACTS };
}
