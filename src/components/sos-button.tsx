import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { Icon, T } from '@/components/ui';
import { Font } from '@/constants/theme';

const SIZE = 196;
const RED = '#E53935';

function Ring({ delay }: { delay: number }) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withDelay(delay, withRepeat(withTiming(1, { duration: 2400, easing: Easing.out(Easing.quad) }), -1));
  }, [delay, p]);
  const style = useAnimatedStyle(() => ({
    opacity: 0.45 * (1 - p.value),
    transform: [{ scale: 1 + p.value * 0.55 }],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: 'absolute', width: SIZE, height: SIZE, borderRadius: SIZE / 2, backgroundColor: RED }, style]}
    />
  );
}

/** Big pulsing emergency button. */
export function SosButton({ onPress, sublabel }: { onPress: () => void; sublabel: string }) {
  return (
    <View style={{ width: SIZE * 1.6, height: SIZE * 1.6, alignItems: 'center', justifyContent: 'center' }}>
      <Ring delay={0} />
      <Ring delay={1200} />
      <View
        style={{
          position: 'absolute',
          width: SIZE + 28,
          height: SIZE + 28,
          borderRadius: (SIZE + 28) / 2,
          backgroundColor: 'rgba(229, 57, 53, 0.14)',
        }}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`SOS. ${sublabel}`}
        onPress={() => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
          onPress();
        }}
        style={({ pressed }) => ({
          width: SIZE,
          height: SIZE,
          borderRadius: SIZE / 2,
          backgroundColor: pressed ? '#C62828' : RED,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
          boxShadow: '0 14px 30px rgba(229, 57, 53, 0.45), inset 0 -6px 0 rgba(0,0,0,0.12)',
          transform: [{ scale: pressed ? 0.96 : 1 }],
        })}>
        <Icon name="phone-in-talk" size={30} color="#FFFFFF" />
        <T v="display" color="#FFFFFF" style={{ fontSize: 44, lineHeight: 52, fontFamily: Font.bold }}>
          SOS
        </T>
        <T v="label" color="#FFFFFFDD">
          {sublabel}
        </T>
      </Pressable>
    </View>
  );
}
