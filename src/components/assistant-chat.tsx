import { lazy, Suspense } from 'react';
import { ActivityIndicator, TurboModuleRegistry, View } from 'react-native';

import { EmptyState, IconTile } from '@/components/ui';

// react-native-executorch throws on import when its native code isn't in the binary (Expo Go or an old build),
// so only load it after confirming the module exists.
const hasNativeAI = TurboModuleRegistry.get('RnExecutorch') != null;
const NativeChat = lazy(() => import('./assistant-chat-native'));

export function AssistantChat() {
  if (!hasNativeAI) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}>
        <EmptyState
          art={<IconTile icon="update" size={64} />}
          title="Update the app to use the AI helper"
          body="This version of the app doesn't include the offline AI. Install the latest build to use it."
        />
      </View>
    );
  }
  return (
    <Suspense fallback={<ActivityIndicator style={{ flex: 1 }} />}>
      <NativeChat />
    </Suspense>
  );
}
