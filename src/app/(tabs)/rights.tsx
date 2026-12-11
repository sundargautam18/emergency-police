import { View } from 'react-native';

import { RightsArt } from '@/components/illustrations';
import { Button, Card, IconTile, Row, Screen, T } from '@/components/ui';
import { POLICE_EMERGENCY, RIGHTS } from '@/constants/emergency';
import { call } from '@/lib/geo';

export default function RightsScreen() {
  return (
    <Screen title="Know your rights" subtitle="तपाईंको अधिकार · when someone goes missing">
      <View style={{ alignItems: 'center', marginVertical: -8 }}>
        <RightsArt />
      </View>
      {RIGHTS.map((r) => (
        <Card key={r.title}>
          <Row gap={14} style={{ alignItems: 'flex-start' }}>
            <IconTile icon={r.icon} tone={r.tone} />
            <View style={{ flex: 1, gap: 4 }}>
              <T v="h3">{r.title}</T>
              <T muted>{r.body}</T>
            </View>
          </Row>
        </Card>
      ))}
      <Card tone="amber">
        <T v="caption">
          General information, not legal advice. Laws and procedures can change — check with Nepal Police, a lawyer, or a
          legal aid organisation.
        </T>
      </Card>
      <Button label={`Call police ${POLICE_EMERGENCY}`} icon="phone" variant="danger" onPress={() => call(POLICE_EMERGENCY)} />
    </Screen>
  );
}
