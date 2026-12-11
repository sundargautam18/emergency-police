import { Palettes, type Palette } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export type { Palette };

export function useTheme(): Palette {
  return Palettes[useColorScheme() === 'dark' ? 'dark' : 'light'];
}
