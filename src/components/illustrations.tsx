/**
 * Flat vector illustrations drawn in code (react-native-svg), in the app palette.
 * No external image files, so they are crisp at any size and recolor for dark mode.
 */
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { useTheme } from '@/hooks/use-theme';

/** App mark: shield with a location pin. */
export function Logo({ size = 40, light }: { size?: number; light?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Path
        d="M32 4 8 13v17c0 15 10.3 25.6 24 30 13.7-4.4 24-15 24-30V13L32 4Z"
        fill={light ? '#FFFFFF' : '#1D3B8B'}
      />
      <Path
        d="M32 16c-6.6 0-12 5.2-12 11.7C20 36.5 32 48 32 48s12-11.5 12-20.3C44 21.2 38.6 16 32 16Z"
        fill="#E53935"
      />
      <Circle cx={32} cy={27.5} r={4.6} fill="#FFFFFF" />
    </Svg>
  );
}

function Blob({ color }: { color: string }) {
  return (
    <Path
      d="M152 30c32 10 52 44 44 80s-44 62-86 60S24 140 18 102 36 34 72 24s48-4 80 6Z"
      fill={color}
    />
  );
}

/** Person with a magnifying glass, for the Missing tab. */
export function MissingArt({ size = 200 }: { size?: number }) {
  const t = useTheme();
  return (
    <Svg width={size} height={size * 0.85} viewBox="0 0 220 187">
      <Blob color={t.primarySoft} />
      <Ellipse cx={110} cy={172} rx={70} ry={8} fill={t.border} />
      {/* person */}
      <Path d="M70 170c0-30 14-50 34-50s34 20 34 50H70Z" fill={t.primary} />
      <Circle cx={104} cy={92} r={22} fill="#F2C6A0" />
      <Path d="M82 88c0-14 10-24 22-24 13 0 23 9 23 22-8-6-18-8-30-6-6 1-11 4-15 8Z" fill="#2B2B3B" />
      <Path d="M90 130h28v40H90z" fill="#FFFFFF" opacity={0.25} />
      {/* magnifier */}
      <G>
        <Circle cx={160} cy={82} r={26} fill={t.surface} stroke={t.danger} strokeWidth={8} />
        <Circle cx={160} cy={82} r={14} fill={t.dangerSoft} />
        <Path d="M178 102l20 22" stroke={t.danger} strokeWidth={10} strokeLinecap="round" />
      </G>
      {/* question mark */}
      <Path
        d="M155 76c0-4 3-7 6-7s6 2 6 6c0 5-6 5-6 10"
        stroke={t.danger}
        strokeWidth={4}
        fill="none"
        strokeLinecap="round"
      />
      <Circle cx={161} cy={92} r={2.5} fill={t.danger} />
    </Svg>
  );
}

/** Clipboard with a clock, for the empty Log. */
export function LogArt({ size = 180 }: { size?: number }) {
  const t = useTheme();
  return (
    <Svg width={size} height={size * 0.85} viewBox="0 0 220 187">
      <Blob color={t.tealSoft} />
      <Rect x={62} y={34} width={90} height={124} rx={12} fill={t.surface} stroke={t.border} strokeWidth={3} />
      <Rect x={84} y={26} width={46} height={18} rx={6} fill={t.teal} />
      {[64, 88, 112].map((y) => (
        <G key={y}>
          <Circle cx={80} cy={y} r={5} fill={t.teal} />
          <Rect x={92} y={y - 4} width={46} height={8} rx={4} fill={t.surfaceAlt} />
        </G>
      ))}
      <Circle cx={152} cy={134} r={28} fill={t.primary} />
      <Circle cx={152} cy={134} r={21} fill={t.surface} />
      <Path d="M152 120v15l10 6" stroke={t.primary} strokeWidth={5} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

/** Folded map with a pin, for stations. */
export function MapArt({ size = 180 }: { size?: number }) {
  const t = useTheme();
  return (
    <Svg width={size} height={size * 0.85} viewBox="0 0 220 187">
      <Blob color={t.primarySoft} />
      <Path d="M40 60l46-16 48 16 46-16v100l-46 16-48-16-46 16V60Z" fill={t.surface} stroke={t.border} strokeWidth={3} />
      <Path d="M86 44v100M134 60v100" stroke={t.border} strokeWidth={3} />
      <Path d="M52 120c20-10 30 6 50-4s30-24 66-10" stroke={t.primary} strokeWidth={4} strokeDasharray="8 8" fill="none" />
      <Path d="M150 46c-12 0-22 9.6-22 21.5C128 84 150 104 150 104s22-20 22-36.5C172 55.6 162 46 150 46Z" fill={t.danger} />
      <Circle cx={150} cy={67} r={8} fill="#FFFFFF" />
    </Svg>
  );
}

/** Shield with a check mark, for Rights. */
export function RightsArt({ size = 160 }: { size?: number }) {
  const t = useTheme();
  return (
    <Svg width={size} height={size * 0.85} viewBox="0 0 220 187">
      <Blob color={t.purpleSoft} />
      <Path d="M110 26 62 44v36c0 32 20.6 54 48 64 27.4-10 48-32 48-64V44L110 26Z" fill={t.purple} />
      <Path d="M110 38 74 52v28c0 25 15.5 42 36 50 20.5-8 36-25 36-50V52L110 38Z" fill={t.surface} opacity={0.18} />
      <Path d="M88 84l16 16 30-32" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Ellipse cx={110} cy={168} rx={56} ry={7} fill={t.border} />
    </Svg>
  );
}

/** People in a circle, for trusted contacts. */
export function ContactsArt({ size = 160 }: { size?: number }) {
  const t = useTheme();
  const person = (x: number, y: number, s: number, c: string) => (
    <G key={`${x}-${y}`}>
      <Circle cx={x} cy={y} r={11 * s} fill="#F2C6A0" />
      <Path d={`M${x - 20 * s} ${y + 40 * s}c0-14 9-24 ${20 * s}-24s${20 * s} 10 ${20 * s} 24Z`} fill={c} />
    </G>
  );
  return (
    <Svg width={size} height={size * 0.85} viewBox="0 0 220 187">
      <Blob color={t.successSoft} />
      {person(70, 82, 1, t.teal)}
      {person(150, 82, 1, t.purple)}
      {person(110, 70, 1.3, t.primary)}
      <Circle cx={160} cy={132} r={18} fill={t.success} />
      <Path d="M152 132l6 6 11-12" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" fill="none" />
    </Svg>
  );
}
