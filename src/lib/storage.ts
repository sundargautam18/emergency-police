import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useSyncExternalStore } from 'react';

/** Data stays on the device. Nothing is sent to a server. */
export const KEYS = {
  contacts: 'trusted-contacts',
  report: 'missing-report',
  reporter: 'reporter-profile',
  log: 'police-log',
  stations: 'stations-cache',
  aiOptIn: 'ai-model-opt-in',
  reportIds: 'missing-report-ids',
} as const;

// One in-memory cache per key, shared by every screen, persisted to AsyncStorage.
type Entry = { value: unknown; loaded: boolean; loading?: Promise<void>; listeners: Set<() => void> };
const store = new Map<string, Entry>();

function entry(key: string, initial: unknown): Entry {
  let e = store.get(key);
  if (!e) {
    e = { value: initial, loaded: false, listeners: new Set() };
    store.set(key, e);
  }
  return e;
}

function emit(e: Entry) {
  e.listeners.forEach((l) => l());
}

function ensureLoaded(key: string, e: Entry) {
  if (e.loaded || e.loading) return;
  e.loading = AsyncStorage.getItem(key)
    .then((raw) => {
      if (raw) e.value = JSON.parse(raw);
    })
    .catch(() => {})
    .finally(() => {
      e.loaded = true;
      emit(e);
    });
}

function write<T>(key: string, next: T | ((prev: T) => T)) {
  const e = store.get(key);
  if (!e) return;
  const v = typeof next === 'function' ? (next as (p: T) => T)(e.value as T) : next;
  e.value = v;
  AsyncStorage.setItem(key, JSON.stringify(v)).catch(() => {});
  emit(e);
}

/** useState that persists to AsyncStorage and stays in sync across screens. */
export function useStored<T>(key: string, initial: T) {
  const e = entry(key, initial);

  useEffect(() => ensureLoaded(key, e), [key, e]);

  const subscribe = useCallback(
    (cb: () => void) => {
      e.listeners.add(cb);
      return () => e.listeners.delete(cb);
    },
    [e],
  );
  const value = useSyncExternalStore(subscribe, () => e.value as T);
  const ready = useSyncExternalStore(subscribe, () => e.loaded);

  const update = useCallback((next: T | ((prev: T) => T)) => write(key, next), [key]);

  return [value, update, ready] as const;
}

/** Deletes a stored key and resets anyone subscribed to it. */
export function removeStored<T>(key: string, initial: T) {
  const e = store.get(key);
  if (e) {
    e.value = initial;
    emit(e);
  }
  AsyncStorage.removeItem(key).catch(() => {});
}
