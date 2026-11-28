export type ThemeTokens = Record<string, string>;
export type ThemeMode = 'light' | 'dark';

export interface ThemePreset {
  name: string;
  label: string;
  /** oklch string used for the swatch preview in the configurator. */
  swatch: string;
  light: ThemeTokens;
  dark: ThemeTokens;
}

export const TOKEN_NAMES = [
  'background',
  'foreground',
  'card',
  'card-foreground',
  'popover',
  'popover-foreground',
  'primary',
  'primary-foreground',
  'secondary',
  'secondary-foreground',
  'muted',
  'muted-foreground',
  'accent',
  'accent-foreground',
  'destructive',
  'destructive-foreground',
  'border',
  'input',
  'ring',
] as const;

export type TokenName = (typeof TOKEN_NAMES)[number];

/** The authentic shadcn "neutral" palette (light + dark). */
export const NEUTRAL: ThemePreset = {
  name: 'neutral',
  label: 'Neutral',
  swatch: 'oklch(0.205 0 0)',
  light: {
    background: 'oklch(1 0 0)',
    foreground: 'oklch(0.145 0 0)',
    card: 'oklch(1 0 0)',
    'card-foreground': 'oklch(0.145 0 0)',
    popover: 'oklch(1 0 0)',
    'popover-foreground': 'oklch(0.145 0 0)',
    primary: 'oklch(0.205 0 0)',
    'primary-foreground': 'oklch(0.985 0 0)',
    secondary: 'oklch(0.97 0 0)',
    'secondary-foreground': 'oklch(0.205 0 0)',
    muted: 'oklch(0.97 0 0)',
    'muted-foreground': 'oklch(0.556 0 0)',
    accent: 'oklch(0.97 0 0)',
    'accent-foreground': 'oklch(0.205 0 0)',
    destructive: 'oklch(0.577 0.245 27.325)',
    'destructive-foreground': 'oklch(0.985 0 0)',
    border: 'oklch(0.922 0 0)',
    input: 'oklch(0.922 0 0)',
    ring: 'oklch(0.708 0 0)',
  },
  dark: {
    background: 'oklch(0.145 0 0)',
    foreground: 'oklch(0.985 0 0)',
    card: 'oklch(0.205 0 0)',
    'card-foreground': 'oklch(0.985 0 0)',
    popover: 'oklch(0.205 0 0)',
    'popover-foreground': 'oklch(0.985 0 0)',
    primary: 'oklch(0.922 0 0)',
    'primary-foreground': 'oklch(0.205 0 0)',
    secondary: 'oklch(0.269 0 0)',
    'secondary-foreground': 'oklch(0.985 0 0)',
    muted: 'oklch(0.269 0 0)',
    'muted-foreground': 'oklch(0.708 0 0)',
    accent: 'oklch(0.269 0 0)',
    'accent-foreground': 'oklch(0.985 0 0)',
    destructive: 'oklch(0.704 0.191 22.216)',
    'destructive-foreground': 'oklch(0.985 0 0)',
    border: 'oklch(0.3 0 0)',
    input: 'oklch(0.3 0 0)',
    ring: 'oklch(0.556 0 0)',
  },
};

const DESTRUCTIVE_LIGHT = 'oklch(0.577 0.245 27.325)';
const DESTRUCTIVE_DARK = 'oklch(0.704 0.191 22.216)';

/**
 * Builds a tinted variant of the neutral palette: surfaces get a faint hue cast,
 * `primary` and `ring` get the brand color, `destructive` stays red.
 */
export function tintedPreset(name: string, label: string, hue: number): ThemePreset {
  const g = (l: number, c = 0.012) => `oklch(${l} ${c} ${hue})`;
  const chroma = (l: number, c: number) => `oklch(${l} ${c} ${hue})`;
  return {
    name,
    label,
    swatch: chroma(0.55, 0.19),
    light: {
      background: g(1),
      foreground: g(0.145),
      card: g(1),
      'card-foreground': g(0.145),
      popover: g(1),
      'popover-foreground': g(0.145),
      primary: chroma(0.55, 0.19),
      'primary-foreground': 'oklch(0.985 0 0)',
      secondary: g(0.96),
      'secondary-foreground': g(0.205),
      muted: g(0.96),
      'muted-foreground': g(0.556),
      accent: g(0.955),
      'accent-foreground': g(0.205),
      destructive: DESTRUCTIVE_LIGHT,
      'destructive-foreground': 'oklch(0.985 0 0)',
      border: g(0.91),
      input: g(0.91),
      ring: chroma(0.65, 0.09),
    },
    dark: {
      background: g(0.145, 0.014),
      foreground: g(0.985),
      card: g(0.205, 0.014),
      'card-foreground': g(0.985),
      popover: g(0.205, 0.014),
      'popover-foreground': g(0.985),
      primary: chroma(0.75, 0.14),
      'primary-foreground': g(0.145, 0.02),
      secondary: g(0.269, 0.014),
      'secondary-foreground': g(0.985),
      muted: g(0.269, 0.014),
      'muted-foreground': g(0.708),
      accent: g(0.28, 0.014),
      'accent-foreground': g(0.985),
      destructive: DESTRUCTIVE_DARK,
      'destructive-foreground': 'oklch(0.985 0 0)',
      border: g(0.31, 0.014),
      input: g(0.31, 0.014),
      ring: chroma(0.55, 0.09),
    },
  };
}

export const PRESETS: ThemePreset[] = [
  NEUTRAL,
  tintedPreset('blue', 'Blue', 260),
  tintedPreset('green', 'Green', 155),
  tintedPreset('violet', 'Violet', 293),
  tintedPreset('orange', 'Orange', 50),
];
