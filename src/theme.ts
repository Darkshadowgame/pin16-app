import { Platform, useColorScheme } from 'react-native';

// Monospace for codes and VINs: SF Mono's sibling Menlo on iPhone.
export const MONO = Platform.select({ ios: 'Menlo', android: 'monospace', default: 'ui-monospace, Menlo, Consolas, monospace' });
// For SVG text (chart labels), which does not inherit the app font: without
// it a browser draws Times.
export const SANS = Platform.select({ ios: 'Helvetica Neue', android: 'sans-serif', default: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" });

// Pin16 colours: graphite ground, burnt orange accent. Dark is the main
// scene: the driver's seat at night. Orange fills the primary button, the lit
// pin and the selected state; switches that are on are green. Orange as text
// uses accentText, a lighter orange that holds 4.5:1 on every surface. Status
// is green, warn yellow and danger pink-red; orange is never a status colour.
//
// Contrast: every text colour (text, muted, faint, accentText, danger, ok,
// info, warn) is at least 4.5:1 on bg, surface, raised, sunken and its own
// soft wash, in both appearances (WCAG AA; __tests__/contrast.test.ts checks
// it).
const light = {
  bg: '#EFEFF2',
  surface: '#FFFFFF',
  raised: '#FFFFFF',
  sunken: '#E4E4E9',
  text: '#131316',
  muted: 'rgba(19,19,22,0.72)',
  faint: 'rgba(19,19,22,0.64)',
  border: 'rgba(19,19,22,0.14)',
  // Boundary of a control (field, unselected chip, segmented track): 3:1 on the page and cards.
  outline: '#7A7A84',
  // Track of a switch that is off: 3:1 on surface.
  switchOff: '#8E8E93',
  accent: '#E2560B',
  accentSoft: 'rgba(226,86,11,0.12)',
  accentText: '#9A3500',
  onAccent: '#0A0A0A',
  danger: '#A00F33',
  onDanger: '#FFFFFF',
  dangerSoft: 'rgba(184,18,58,0.1)',
  ok: '#196B2D',
  okSoft: 'rgba(52,199,89,0.14)',
  info: '#0058BA',
  infoSoft: 'rgba(0,122,255,0.12)',
  warn: '#6E5000',
  warnSoft: 'rgba(214,170,0,0.18)',
  hero: '#FFFFFF',
  onHero: '#131316',
  onHeroMuted: 'rgba(19,19,22,0.72)',
  // Quiet chrome: the neutral tool square, its glyph, and the card hairline
  // (text colour at 8%).
  toolBg: '#E4E4E9',
  toolFg: '#52525A',
  hairline: 'rgba(19,19,22,0.08)',
  // Glyph on the red tool square (the fault-clearing tool).
  onRed: '#FFFFFF',
  // Fill of the tab badge: white on it is 6:1 in both appearances.
  badge: '#C4112F',
  red: '#E5304F',
  blue: '#007AFF',
  green: '#34C759',
  indigo: '#5856D6',
  purple: '#AF52DE',
  teal: '#30B0C7',
  gold: '#C99700',
  grey: '#8E8E93',
};

const dark: typeof light = {
  bg: '#131316',
  surface: '#1B1B1F',
  raised: '#24242A',
  sunken: '#24242A',
  text: '#F5F5F7',
  muted: '#B0B0BB',
  faint: '#9A9AA6',
  border: '#303036',
  outline: '#7C7C88',
  switchOff: '#6A6A74',
  accent: '#E2560B',
  accentSoft: 'rgba(226,86,11,0.2)',
  accentText: '#FF8546',
  onAccent: '#0A0A0A',
  danger: '#FF7A97',
  onDanger: '#2A0612',
  dangerSoft: 'rgba(255,72,110,0.16)',
  ok: '#30D158',
  okSoft: 'rgba(48,209,88,0.16)',
  info: '#64B5FF',
  infoSoft: 'rgba(10,132,255,0.18)',
  warn: '#F5D33B',
  warnSoft: 'rgba(245,211,59,0.14)',
  hero: '#1B1B1F',
  onHero: '#F5F5F7',
  onHeroMuted: '#B0B0BB',
  toolBg: '#24242A',
  toolFg: '#B0B0BB',
  hairline: 'rgba(245,245,247,0.08)',
  onRed: '#0A0A0A',
  badge: '#C4112F',
  red: '#FF5C7A',
  blue: '#0A84FF',
  green: '#30D158',
  indigo: '#5E5CE6',
  purple: '#BF5AF2',
  teal: '#40C8E0',
  gold: '#D9A400',
  grey: '#8E8E93',
};

export const themes = { light, dark };

export type Theme = typeof light;
export type ToolColour = 'red' | 'blue' | 'green' | 'indigo' | 'purple' | 'teal' | 'gold' | 'grey';

// The glyph on a tool square: white on the deep colours, near-black on the
// light ones (gold, teal, green), where white would be under 3:1.
// Pass the theme where it is at hand: the red square needs a dark glyph in dark.
export function onTool(colour: ToolColour, t?: Theme): string {
  if (colour === 'red' && t) return t.onRed;
  return colour === 'gold' || colour === 'teal' || colour === 'green' ? '#0A0A0A' : '#FFFFFF';
}

// The square behind a tool glyph: neutral raised with a muted glyph. Red is
// kept for the fault-clearing tool only; every other hue maps to neutral.
export function toolSquare(colour: ToolColour | undefined, t: Theme): { bg: string; fg: string } {
  if (colour === 'red') return { bg: t.red, fg: t.onRed };
  return { bg: t.toolBg, fg: t.toolFg };
}

export function useTheme(): Theme {
  return useColorScheme() === 'light' ? light : dark;
}

export function useIsDark(): boolean {
  return useColorScheme() !== 'light';
}

// 4-point grid.
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { sm: 8, field: 10, md: 12, lg: 16, xl: 22 };

// iOS Dynamic Type sizes at the default reading size; RN scales them with
// the user's text-size setting.
export const type = {
  display: { fontSize: 34, lineHeight: 41, fontWeight: '500' as const, letterSpacing: 0.37 },
  title: { fontSize: 22, lineHeight: 28, fontWeight: '500' as const, letterSpacing: 0.35 },
  title3: { fontSize: 20, lineHeight: 25, fontWeight: '600' as const, letterSpacing: 0.38 },
  heading: { fontSize: 17, lineHeight: 22, fontWeight: '600' as const, letterSpacing: 0 },
  body: { fontSize: 17, lineHeight: 22, letterSpacing: 0 },
  callout: { fontSize: 16, lineHeight: 21, letterSpacing: 0 },
  sub: { fontSize: 15, lineHeight: 20, letterSpacing: 0 },
  small: { fontSize: 13, lineHeight: 18, letterSpacing: 0 },
  // Chart axes, tile footers and the label over a small figure.
  caption: { fontSize: 12, lineHeight: 16 },
  label: { fontSize: 13, lineHeight: 18, fontWeight: '500' as const, letterSpacing: 0.01 },
  // The headline count (faults, likely fails) and the running figure of a
  // drive tool (log length, trip distance, knock retard).
  figure: { fontSize: 56, lineHeight: 62, fontWeight: '500' as const, letterSpacing: -1 },
  figureMid: { fontSize: 48, lineHeight: 56, fontWeight: '500' as const, letterSpacing: -1 },
  // The value on a live tile.
  tile: { fontSize: 28, lineHeight: 34, fontWeight: '500' as const, letterSpacing: -0.5 },
  number: { fontVariant: ['tabular-nums' as const] },
};

// Display face (Space Grotesk) for large titles, hero numbers and the
// wordmark only; body text stays the system font.
export const DISPLAY_FONT = { medium: 'SpaceGrotesk_500Medium', semibold: 'SpaceGrotesk_600SemiBold' } as const;
