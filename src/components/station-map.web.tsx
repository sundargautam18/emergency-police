import { useImperativeHandle, type Ref } from 'react';
import { View } from 'react-native';

import { MapArt } from '@/components/illustrations';
import type { Coords, Station } from '@/lib/geo';

export type StationMapHandle = { fit: (pts: Coords[]) => void; focus: (lat: number, lon: number) => void };
type Props = {
  ref?: Ref<StationMapHandle>;
  center: Coords;
  stations: (Station & { subtitle: string; highlight: boolean })[];
  colors: { normal: string; highlight: string };
};

/** Web preview only: native maps are not available in the browser. */
export function StationMap({ ref }: Props) {
  useImperativeHandle(ref, () => ({ fit: () => {}, focus: () => {} }));
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
      <MapArt size={200} />
    </View>
  );
}
