import { Platform } from 'react-native';

/**
 * Surakshit Nepal design tokens.
 * Navy = trust / police, red = emergency only, soft tinted tiles for actions.
 */
const light = {
  bg: '#F4F6FB',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF1F8',
  text: '#0F172A',
  textMuted: '#64748B',
  border: '#E2E8F0',
  primary: '#1D3B8B',
  primaryDeep: '#0F2257',
  primarySoft: '#E6ECFA',
  onPrimary: '#FFFFFF',
  danger: '#E53935',
  dangerDeep: '#B71C1C',
  dangerSoft: '#FDECEC',
  success: '#16A34A',
  successSoft: '#E7F6EC',
  warning: '#D97706',
  warningSoft: '#FEF3C7',
  purple: '#7C3AED',
  purpleSoft: '#F1EAFE',
  teal: '#0E9F9E',
  tealSoft: '#DFF5F4',
  shadow: '0 6px 20px rgba(15, 34, 87, 0.08)',
};

export type Palette = typeof light;

const dark: Palette = {
  bg: '#0B1120',
  surface: '#141C30',
  surfaceAlt: '#1C2640',
  text: '#F1F5F9',
  textMuted: '#94A3B8',
  border: '#26324D',
  primary: '#7EA2FF',
  primaryDeep: '#0F2257',
  primarySoft: '#1C2A52',
  onPrimary: '#0B1120',
  danger: '#FF5A52',
  dangerDeep: '#B71C1C',
  dangerSoft: '#3A1618',
  success: '#4ADE80',
  successSoft: '#12301F',
  warning: '#FBBF24',
  warningSoft: '#3A2E0E',
  purple: '#A78BFA',
  purpleSoft: '#2A1F47',
  teal: '#2DD4BF',
  tealSoft: '#0F2F2E',
  shadow: '0 6px 20px rgba(0, 0, 0, 0.35)',
};

export const Palettes = { light, dark };

/** Tones for icon tiles: [foreground key, background key]. */
export const Tones = {
  blue: ['primary', 'primarySoft'],
  red: ['danger', 'dangerSoft'],
  green: ['success', 'successSoft'],
  amber: ['warning', 'warningSoft'],
  purple: ['purple', 'purpleSoft'],
  teal: ['teal', 'tealSoft'],
} as const satisfies Record<string, readonly [keyof Palette, keyof Palette]>;
export type Tone = keyof typeof Tones;

/** Poppins covers both Latin and Devanagari. With custom fonts set the weight via family, not fontWeight. */
export const Font = {
  regular: 'Poppins_400Regular',
  medium: 'Poppins_500Medium',
  semibold: 'Poppins_600SemiBold',
  bold: 'Poppins_700Bold',
};

export const Radius = { sm: 10, md: 16, lg: 22, xl: 28, pill: 999 };

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 640;
