import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AssistantChat } from '@/components/assistant-chat';
import { Icon, T } from '@/components/ui';
import { useTheme } from '@/hooks/use-theme';

// Own header (stack header hidden) so the keyboard-avoiding chat needs no header offset.
export default function AssistantScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: insets.top + 8, paddingHorizontal: 12, paddingBottom: 8 }}>
        <Pressable onPress={() => router.back()} hitSlop={10} accessibilityLabel="Back" style={{ padding: 6 }}>
          <Icon name="arrow-left" size={24} color={theme.text} />
        </Pressable>
        <View>
          <T v="h3">AI helper</T>
          <T v="caption" muted>
            Offline · Gemma 4
          </T>
        </View>
      </View>
      <AssistantChat />
    </View>
  );
}
