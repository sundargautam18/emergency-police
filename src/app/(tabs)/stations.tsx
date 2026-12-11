import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { MapArt } from '@/components/illustrations';
import { StationMap, type StationMapHandle } from '@/components/station-map';
import { Badge, Button, Card, EmptyState, IconButton, IconTile, Row, Screen, T } from '@/components/ui';
import { POLICE_EMERGENCY } from '@/constants/emergency';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  BUNDLED_STATIONS,
  call,
  distanceKm,
  fetchNearbyStations,
  getPosition,
  mergeStations,
  openDirections,
  searchPoliceOnGoogleMaps,
  type Coords,
  type Station,
} from '@/lib/geo';
import { KEYS, useStored } from '@/lib/storage';

const SHOW = 15;
type Status = 'locating' | 'searching' | 'done' | 'denied';

function fmtKm(km: number) {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
}

export default function StationsScreen() {
  const theme = useTheme();
  const map = useRef<StationMapHandle>(null);
  const [cached, setCached] = useStored<Station[]>(KEYS.stations, []);
  const [pos, setPos] = useState<Coords | null>(null);
  const [status, setStatus] = useState<Status>('locating');
  const [offline, setOffline] = useState(false);

  function locate() {
    setStatus('locating');
    findStations();
  }

  // No synchronous setState before the first await, so this is safe to run from an effect.
  async function findStations() {
    const p = await getPosition();
    if (!p) {
      setStatus('denied');
      return;
    }
    setPos(p);
    setStatus('searching');
    try {
      const fresh = await fetchNearbyStations(p);
      setCached((prev) => mergeStations(prev, fresh));
      setOffline(false);
    } catch {
      setOffline(true);
    }
    setStatus('done');
  }

  useEffect(() => {
    findStations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const nearest = useMemo(() => {
    if (!pos) return [];
    return mergeStations(BUNDLED_STATIONS, cached)
      .map((s) => ({ ...s, km: distanceKm(pos, s) }))
      .sort((a, b) => a.km - b.km)
      .slice(0, SHOW);
  }, [pos, cached]);

  useEffect(() => {
    if (!pos || nearest.length === 0) return;
    const pts = [pos, ...nearest.slice(0, 5).map((s) => ({ latitude: s.lat, longitude: s.lon }))];
    map.current?.fit(pts);
  }, [pos, nearest]);

  function focus(s: Station) {
    map.current?.focus(s.lat, s.lon);
  }

  return (
    <Screen title="Nearest police" subtitle="नजिकको प्रहरी कार्यालय">
      <View style={{ height: 280, borderRadius: Radius.lg, overflow: 'hidden', backgroundColor: theme.surfaceAlt, boxShadow: theme.shadow }}>
        {pos ? (
          <StationMap
            ref={map}
            center={pos}
            stations={nearest.map((st, i) => ({ ...st, subtitle: `${fmtKm(st.km)} away`, highlight: i === 0 }))}
            colors={{ normal: theme.primary, highlight: theme.danger }}
          />
        ) : (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            {status === 'denied' ? (
              <>
                <MapArt size={140} />
                <T muted style={{ textAlign: 'center', paddingHorizontal: 24 }}>
                  Turn on location to see police near you
                </T>
              </>
            ) : (
              <>
                <ActivityIndicator size="large" color={theme.primary} />
                <T muted>Finding your location…</T>
              </>
            )}
          </View>
        )}
      </View>

      <Row>
        <Button label="Refresh" icon="crosshairs-gps" variant="secondary" loading={status === 'locating'} onPress={locate} />
        <Button label={`Call ${POLICE_EMERGENCY}`} icon="phone" variant="danger" onPress={() => call(POLICE_EMERGENCY)} />
      </Row>

      {status === 'searching' ? (
        <Row>
          <ActivityIndicator color={theme.primary} />
          <T muted>Looking up stations near you…</T>
        </Row>
      ) : null}
      {offline ? (
        <Card tone="amber">
          <Row>
            <IconTile icon="wifi-off" tone="amber" size={36} />
            <T style={{ flex: 1 }}>You are offline. Showing stations saved on this phone.</T>
          </Row>
        </Card>
      ) : null}

      {status === 'done' && nearest.length === 0 ? (
        <EmptyState
          art={<MapArt />}
          title="No stations found nearby"
          body={`No police stations are mapped within 50 km${offline ? ' and none are saved offline' : ''}. Search Google Maps for stations with phone numbers, or call ${POLICE_EMERGENCY}.`}>
          <Button label="Search on Google Maps" icon="google-maps" onPress={() => searchPoliceOnGoogleMaps(pos)} />
        </EmptyState>
      ) : null}

      {nearest.map((s, i) => (
        <Card key={s.id} onPress={() => focus(s)}>
          <Row gap={14}>
            <IconTile icon="police-badge" tone={i === 0 ? 'red' : 'blue'} size={48} />
            <View style={{ flex: 1, gap: 4 }}>
              <T v="h3" numberOfLines={2} selectable>
                {s.name}
              </T>
              <Row gap={8}>
                {i === 0 ? <Badge label="Nearest" tone="red" /> : null}
                <T v="caption" muted style={{ fontVariant: ['tabular-nums'] }}>
                  {fmtKm(s.km)} away
                </T>
              </Row>
            </View>
            <IconButton icon="directions" tone="blue" label="Directions" onPress={() => openDirections(s)} />
            <IconButton
              icon="phone"
              tone="green"
              label={s.phone ? 'Call station' : `Call ${POLICE_EMERGENCY}`}
              onPress={() => call(s.phone ?? POLICE_EMERGENCY)}
            />
          </Row>
        </Card>
      ))}

      {nearest.length ? (
        <Button label="More stations & phone numbers on Google Maps" icon="google-maps" variant="outline" onPress={() => searchPoliceOnGoogleMaps(pos)} />
      ) : null}

      <T v="caption" muted style={{ textAlign: 'center' }}>
        Map data © OpenStreetMap contributors. Stations may be missing or out of date. Distances are straight-line. In an
        emergency always call {POLICE_EMERGENCY}.
      </T>
    </Screen>
  );
}
