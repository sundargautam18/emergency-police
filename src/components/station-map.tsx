import { useImperativeHandle, useRef, type Ref } from 'react';
import MapView, { Marker } from 'react-native-maps';

import type { Coords, Station } from '@/lib/geo';

export type StationMapHandle = { fit: (pts: Coords[]) => void; focus: (lat: number, lon: number) => void };
type Props = {
  ref?: Ref<StationMapHandle>;
  center: Coords;
  stations: (Station & { subtitle: string; highlight: boolean })[];
  colors: { normal: string; highlight: string };
};

export function StationMap({ ref, center, stations, colors }: Props) {
  const map = useRef<MapView>(null);
  useImperativeHandle(ref, () => ({
    fit: (pts) => map.current?.fitToCoordinates(pts, { edgePadding: { top: 60, right: 60, bottom: 60, left: 60 }, animated: true }),
    focus: (latitude, longitude) =>
      map.current?.animateToRegion({ latitude, longitude, latitudeDelta: 0.01, longitudeDelta: 0.01 }, 500),
  }));
  return (
    <MapView
      ref={map}
      style={{ flex: 1 }}
      showsUserLocation
      showsMyLocationButton
      initialRegion={{ latitude: center.latitude, longitude: center.longitude, latitudeDelta: 0.08, longitudeDelta: 0.08 }}>
      {stations.map((s) => (
        <Marker
          key={s.id}
          coordinate={{ latitude: s.lat, longitude: s.lon }}
          title={s.name}
          description={s.subtitle}
          pinColor={s.highlight ? colors.highlight : colors.normal}
        />
      ))}
    </MapView>
  );
}
