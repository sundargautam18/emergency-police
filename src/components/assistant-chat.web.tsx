import { View } from 'react-native';

import { EmptyState, IconTile } from '@/components/ui';

// The on-device model runs only on iOS and Android.
export function AssistantChat() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}>
      <EmptyState
        art={<IconTile icon="robot-outline" size={64} />}
        title="Available in the mobile app"
        body="The offline AI helper runs on your phone. Install the Android or iPhone app to use it."
      />
    </View>
  );
}
