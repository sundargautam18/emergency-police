import * as Location from 'expo-location';
import { startActivityAsync } from 'expo-intent-launcher';
import { Linking, PermissionsAndroid, Platform } from 'react-native';

import bundled from '@/assets/data/police-stations.json';

export type Station = { id: string; name: string; lat: number; lon: number; phone?: string };
export type Coords = { latitude: number; longitude: number; accuracy?: number | null };

export const BUNDLED_STATIONS = bundled as Station[];

export async function getPosition(): Promise<Coords | null> {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') return null;
  try {
    // In an emergency don't wait forever for a GPS fix (indoors, poor signal).
    const pos = await Promise.race([
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 10000)),
    ]);
    if (pos) return pos.coords;
  } catch {
    // fall through to last known position
  }
  const last = await Location.getLastKnownPositionAsync();
  return last?.coords ?? null;
}

export function distanceKm(a: Coords, b: { lat: number; lon: number }) {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.latitude);
  const dLon = toRad(b.lon - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function mapsLink({ latitude, longitude }: Coords) {
  return `https://maps.google.com/?q=${latitude.toFixed(6)},${longitude.toFixed(6)}`;
}

export function openDirections(s: Station) {
  return Linking.openURL(
    `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lon}&travelmode=driving`,
  );
}

const CALL_PHONE = PermissionsAndroid.PERMISSIONS.CALL_PHONE;

/** Asks for CALL_PHONE ahead of time (Android) so an SOS tap places the call without a prompt. */
export async function ensureCallPermission() {
  if (Platform.OS !== 'android') return false;
  if (await PermissionsAndroid.check(CALL_PHONE)) return true;
  return (await PermissionsAndroid.request(CALL_PHONE)) === PermissionsAndroid.RESULTS.GRANTED;
}

/**
 * Starts the call. On Android with CALL_PHONE it rings straight away, without the dialer step;
 * otherwise (iOS, permission refused, no native module) it opens the dialer with the number in.
 */
export async function call(number: string) {
  const tel = `tel:${number.replace(/[^\d+]/g, '')}`;
  if (Platform.OS === 'android') {
    try {
      if (await PermissionsAndroid.check(CALL_PHONE)) {
        // Resolves only when the person comes back to the app, so don't wait for it.
        startActivityAsync('android.intent.action.CALL', { data: tel }).catch(() => Linking.openURL(tel));
        return;
      }
    } catch {}
  }
  return Linking.openURL(tel);
}

const OVERPASS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];

/** Opens Google Maps searching for police stations near the user (includes phone numbers and hours). */
export function searchPoliceOnGoogleMaps(c?: Coords | null) {
  const near = c ? `/@${c.latitude},${c.longitude},14z` : '';
  return Linking.openURL(`https://www.google.com/maps/search/police+station${near}`);
}

type OsmElement = {
  id: number;
  type: string;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

export function parseOsm(elements: OsmElement[]): Station[] {
  return elements
    .map((e): Station | null => {
      const lat = e.lat ?? e.center?.lat;
      const lon = e.lon ?? e.center?.lon;
      if (lat == null || lon == null) return null;
      const t = e.tags ?? {};
      return {
        id: `${e.type}/${e.id}`,
        name: t['name:en'] || t.name || t['name:ne'] || 'Police station',
        lat,
        lon,
        phone: t.phone || t['contact:phone'] || undefined,
      };
    })
    .filter((s): s is Station => s !== null);
}

/**
 * Fetch police stations near a point from OpenStreetMap.
 * Note: this sends the approximate search area to the Overpass API.
 */
export async function fetchNearbyStations(c: Coords): Promise<Station[]> {
  // Mapping in Nepal is sparse: widen the radius until something is found.
  for (const radiusM of [15000, 50000]) {
    const q = `[out:json][timeout:25];(node["amenity"="police"](around:${radiusM},${c.latitude},${c.longitude});way["amenity"="police"](around:${radiusM},${c.latitude},${c.longitude}););out center tags;`;
    let lastErr: unknown;
    let found: Station[] | null = null;
    for (const url of OVERPASS) {
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: `data=${encodeURIComponent(q)}`,
        });
        if (!res.ok) throw new Error(`Overpass ${res.status}`);
        found = parseOsm(((await res.json()) as { elements: OsmElement[] }).elements);
        break;
      } catch (e) {
        lastErr = e;
      }
    }
    if (!found) throw lastErr;
    if (found.length) return found;
  }
  return [];
}

export function mergeStations(...lists: Station[][]): Station[] {
  const map = new Map<string, Station>();
  for (const list of lists) for (const s of list) map.set(s.id, s);
  return [...map.values()];
}

/** Human-readable area name ("Thamel, Kathmandu") for a point, or null. Works offline on most Android phones. */
export async function areaName(c: Coords): Promise<string | null> {
  try {
    const [a] = await Location.reverseGeocodeAsync({ latitude: c.latitude, longitude: c.longitude });
    if (!a) return null;
    return [a.district ?? a.street ?? a.name, a.city ?? a.subregion ?? a.region].filter(Boolean).join(', ') || null;
  } catch {
    return null;
  }
}

/** Last known position without prompting, for non-urgent UI like the home location chip. */
export async function quietPosition(): Promise<Coords | null> {
  const { granted } = await Location.getForegroundPermissionsAsync();
  if (!granted) return null;
  const last = await Location.getLastKnownPositionAsync().catch(() => null);
  return last?.coords ?? null;
}
