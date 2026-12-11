import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import type { ComponentProps, ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabInset, Font, MaxContentWidth, Radius, Tones, type Tone } from '@/constants/theme';
import { useTheme, type Palette } from '@/hooks/use-theme';

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];
export const Icon = MaterialCommunityIcons;

export function tap() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

/* ---------- Text ---------- */

const TEXT = {
  display: { fontFamily: Font.bold, fontSize: 28, lineHeight: 36 },
  h1: { fontFamily: Font.bold, fontSize: 24, lineHeight: 32 },
  h2: { fontFamily: Font.semibold, fontSize: 18, lineHeight: 26 },
  h3: { fontFamily: Font.semibold, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: Font.regular, fontSize: 15, lineHeight: 22 },
  bodyStrong: { fontFamily: Font.medium, fontSize: 15, lineHeight: 22 },
  caption: { fontFamily: Font.regular, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: Font.medium, fontSize: 13, lineHeight: 18 },
  overline: { fontFamily: Font.semibold, fontSize: 12, lineHeight: 16, letterSpacing: 0.6 },
} satisfies Record<string, TextStyle>;

export function T({
  v = 'body',
  color,
  muted,
  style,
  children,
  selectable,
  numberOfLines,
}: {
  v?: keyof typeof TEXT;
  color?: string;
  muted?: boolean;
  style?: StyleProp<TextStyle>;
  children: ReactNode;
  selectable?: boolean;
  numberOfLines?: number;
}) {
  const theme = useTheme();
  return (
    <Text
      // Screen readers can jump between headings.
      accessibilityRole={v === 'h1' || v === 'h2' || v === 'display' ? 'header' : undefined}
      selectable={selectable}
      numberOfLines={numberOfLines}
      style={[TEXT[v], { color: color ?? (muted ? theme.textMuted : theme.text) }, style]}>
      {children}
    </Text>
  );
}

/* ---------- Layout ---------- */

export function Screen({
  title,
  subtitle,
  header,
  children,
  tabs = true,
}: {
  title?: string;
  subtitle?: string;
  /** Full-bleed header (e.g. GradientHeader). Replaces title/subtitle. */
  header?: ReactNode;
  children: ReactNode;
  /** Leave room for the bottom tab bar. */
  tabs?: boolean;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAwareScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      bottomOffset={24}
      keyboardShouldPersistTaps="handled"
      // Android's native tab bar already sits outside the content; only iOS draws content under it.
      contentContainerStyle={{ paddingBottom: (tabs ? BottomTabInset : insets.bottom) + 24 }}>
      {header}
      <View
        style={{
          // Stack screens (tabs={false}) already have a native header that covers the status bar.
          paddingTop: header ? 20 : tabs ? insets.top + 12 : 8,
          paddingHorizontal: 20,
          gap: 20,
          width: '100%',
          maxWidth: MaxContentWidth,
          alignSelf: 'center',
        }}>
        {!header && (title || subtitle) ? (
          <View style={{ gap: 2 }}>
            {title ? <T v="display">{title}</T> : null}
            {subtitle ? <T muted>{subtitle}</T> : null}
          </View>
        ) : null}
        {children}
      </View>
    </KeyboardAwareScrollView>
  );
}

export function GradientHeader({ children, colors }: { children: ReactNode; colors?: [string, string] }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <LinearGradient
      colors={colors ?? [theme.primaryDeep, '#2F5BD3']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        paddingTop: insets.top + 16,
        paddingBottom: 28,
        paddingHorizontal: 20,
        borderBottomLeftRadius: Radius.xl,
        borderBottomRightRadius: Radius.xl,
        gap: 16,
        overflow: 'hidden',
      }}>
      {children}
    </LinearGradient>
  );
}

export function Card({
  children,
  tone,
  style,
  onPress,
}: {
  children: ReactNode;
  tone?: Tone;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}) {
  const theme = useTheme();
  const base: ViewStyle = {
    backgroundColor: tone ? theme[Tones[tone][1]] : theme.surface,
    borderRadius: Radius.lg,
    borderCurve: 'continuous',
    padding: 16,
    gap: 12,
    boxShadow: tone ? undefined : theme.shadow,
  };
  if (!onPress) return <View style={[base, style]}>{children}</View>;
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [base, { transform: [{ scale: pressed ? 0.98 : 1 }] }, style]}>
      {children}
    </Pressable>
  );
}

export function Row({ children, gap = 10, style }: { children: ReactNode; gap?: number; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap }, style]}>{children}</View>;
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const theme = useTheme();
  return (
    <Row style={{ justifyContent: 'space-between', marginBottom: -8 }}>
      <T v="h2">{title}</T>
      {action && onAction ? (
        <Pressable onPress={onAction} hitSlop={10}>
          <T v="label" color={theme.primary}>
            {action}
          </T>
        </Pressable>
      ) : null}
    </Row>
  );
}

/* ---------- Icons & avatars ---------- */

export function IconTile({ icon, tone = 'blue', size = 44 }: { icon: IconName; tone?: Tone; size?: number }) {
  const theme = useTheme();
  const [fg, bg] = Tones[tone];
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.32,
        borderCurve: 'continuous',
        backgroundColor: theme[bg],
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Icon name={icon} size={size * 0.5} color={theme[fg]} />
    </View>
  );
}

const AVATAR_TONES: Tone[] = ['blue', 'purple', 'teal', 'amber', 'green', 'red'];

export function initials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() || '?';
}

export function Avatar({ name, size = 48 }: { name: string; size?: number }) {
  const theme = useTheme();
  const hash = [...name].reduce((a, c) => a + c.charCodeAt(0), 0);
  const [fg, bg] = Tones[AVATAR_TONES[hash % AVATAR_TONES.length]];
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: theme[bg],
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <T v="h3" color={theme[fg]} style={{ fontSize: size * 0.36, lineHeight: size * 0.5 }}>
        {initials(name)}
      </T>
    </View>
  );
}

export function Badge({ label, tone = 'blue' }: { label: string; tone?: Tone }) {
  const theme = useTheme();
  const [fg, bg] = Tones[tone];
  return (
    <View style={{ backgroundColor: theme[bg], borderRadius: Radius.pill, paddingHorizontal: 10, paddingVertical: 3 }}>
      <T v="label" color={theme[fg]} style={{ fontSize: 12 }}>
        {label}
      </T>
    </View>
  );
}

/* ---------- Buttons ---------- */

type ButtonProps = {
  label: string;
  onPress: () => void;
  icon?: IconName;
  variant?: 'primary' | 'danger' | 'secondary' | 'outline' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
};

function buttonColors(theme: Palette, variant: NonNullable<ButtonProps['variant']>) {
  switch (variant) {
    case 'primary':
      return { bg: theme.primary, fg: theme.onPrimary, border: 'transparent' };
    case 'danger':
      return { bg: theme.danger, fg: '#FFFFFF', border: 'transparent' };
    case 'secondary':
      return { bg: theme.primarySoft, fg: theme.primary, border: 'transparent' };
    case 'outline':
      return { bg: 'transparent', fg: theme.text, border: theme.border };
    case 'ghost':
      return { bg: 'transparent', fg: theme.primary, border: 'transparent' };
  }
}

export function Button({ label, onPress, icon, variant = 'primary', loading, disabled, compact, style }: ButtonProps) {
  const theme = useTheme();
  const c = buttonColors(theme, variant);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        tap();
        onPress();
      }}
      disabled={disabled || loading}
      style={({ pressed }) => [
        {
          backgroundColor: c.bg,
          borderColor: c.border,
          borderWidth: 1.5,
          opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
          paddingVertical: compact ? 9 : 14,
          paddingHorizontal: compact ? 14 : 20,
          borderRadius: Radius.md,
          borderCurve: 'continuous',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          flexGrow: compact ? 0 : 1,
        },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={c.fg} />
      ) : (
        <>
          {icon ? <Icon name={icon} size={compact ? 18 : 20} color={c.fg} /> : null}
          <T v={compact ? 'label' : 'h3'} color={c.fg}>
            {label}
          </T>
        </>
      )}
    </Pressable>
  );
}

export function IconButton({
  icon,
  onPress,
  tone = 'blue',
  label,
  size = 40,
}: {
  icon: IconName;
  onPress: () => void;
  tone?: Tone;
  label: string;
  size?: number;
}) {
  const theme = useTheme();
  const [fg, bg] = Tones[tone];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => ({
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: theme[bg],
        alignItems: 'center',
        justifyContent: 'center',
        opacity: pressed ? 0.7 : 1,
      })}>
      <Icon name={icon} size={size * 0.5} color={theme[fg]} />
    </Pressable>
  );
}

/* ---------- Lists ---------- */

export function ListRow({
  icon,
  tone,
  leading,
  title,
  subtitle,
  trailing,
  onPress,
}: {
  icon?: IconName;
  tone?: Tone;
  leading?: ReactNode;
  title: string;
  subtitle?: string;
  trailing?: ReactNode;
  onPress?: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      disabled={!onPress}
      onPress={() => {
        tap();
        onPress?.();
      }}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14,
        paddingVertical: 6,
        opacity: pressed ? 0.7 : 1,
      })}>
      {leading ?? (icon ? <IconTile icon={icon} tone={tone} /> : null)}
      <View style={{ flex: 1, gap: 1 }}>
        <T v="h3" numberOfLines={2}>
          {title}
        </T>
        {subtitle ? (
          <T v="caption" muted numberOfLines={2}>
            {subtitle}
          </T>
        ) : null}
      </View>
      {trailing ?? (onPress ? <Icon name="chevron-right" size={22} color={theme.textMuted} /> : null)}
    </Pressable>
  );
}

export function Divider() {
  const theme = useTheme();
  return <View style={{ height: 1, backgroundColor: theme.border }} />;
}

/* ---------- Forms ---------- */

export function Chip({
  label,
  selected,
  onPress,
  icon,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
  icon?: IconName;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: Radius.pill,
        borderWidth: 1.5,
        borderColor: selected ? theme.primary : theme.border,
        backgroundColor: selected ? theme.primarySoft : theme.surface,
        opacity: pressed ? 0.75 : 1,
      })}>
      {icon ? <Icon name={icon} size={16} color={selected ? theme.primary : theme.textMuted} /> : null}
      <T v="label" color={selected ? theme.primary : theme.text}>
        {label}
      </T>
    </Pressable>
  );
}

export function ChipGroup({ children }: { children: ReactNode }) {
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{children}</View>;
}

export function Field({
  label,
  icon,
  hint,
  ...props
}: TextInputProps & { label: string; icon?: IconName; hint?: string }) {
  const theme = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <T v="label" muted>
        {label}
      </T>
      <View
        style={{
          flexDirection: 'row',
          alignItems: props.multiline ? 'flex-start' : 'center',
          gap: 10,
          backgroundColor: theme.surfaceAlt,
          borderRadius: Radius.md,
          borderCurve: 'continuous',
          paddingHorizontal: 14,
          paddingVertical: props.multiline ? 12 : 0,
        }}>
        {icon ? <Icon name={icon} size={20} color={theme.textMuted} style={{ marginTop: props.multiline ? 2 : 0 }} /> : null}
        <TextInput
          placeholderTextColor={theme.textMuted}
          {...props}
          style={[
            {
              flex: 1,
              color: theme.text,
              fontFamily: Font.regular,
              fontSize: 16,
              paddingVertical: props.multiline ? 0 : 13,
              minHeight: props.multiline ? 72 : undefined,
              textAlignVertical: props.multiline ? 'top' : 'center',
            },
            props.style,
          ]}
        />
      </View>
      {hint ? (
        <T v="caption" muted>
          {hint}
        </T>
      ) : null}
    </View>
  );
}

export function EmptyState({
  art,
  title,
  body,
  children,
}: {
  art?: ReactNode;
  title: string;
  body: string;
  children?: ReactNode;
}) {
  return (
    <View style={{ alignItems: 'center', gap: 10, paddingVertical: 12 }}>
      {art}
      <T v="h2" style={{ textAlign: 'center' }}>
        {title}
      </T>
      <T muted style={{ textAlign: 'center', maxWidth: 320 }}>
        {body}
      </T>
      {children ? <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 8 }}>{children}</View> : null}
    </View>
  );
}
