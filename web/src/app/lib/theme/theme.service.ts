import { Injectable, effect, signal } from '@angular/core';
import {
  FONT_MONO_OPTIONS,
  FONT_SANS_OPTIONS,
  NEUTRAL,
  PRESETS,
  TEXT_STEPS,
  TOKEN_NAMES,
  ThemeMode,
  ThemePreset,
  ThemeTokens,
  fontStack,
  tintedPreset,
} from './presets';

const STORAGE_KEY = 'webnew-theme';
const PRESET_PARAM = 'preset';

export type RandomGroup = 'colors' | 'radius' | 'fonts' | 'spacing' | 'textSizes';

export const RANDOM_GROUPS: { id: RandomGroup; label: string }[] = [
  { id: 'colors', label: 'Colors' },
  { id: 'radius', label: 'Border radius' },
  { id: 'fonts', label: 'Fonts' },
  { id: 'spacing', label: 'Gaps & paddings' },
  { id: 'textSizes', label: 'Text sizes' },
];

export interface LayoutState {
  fontSans: string;
  fontMono: string;
  /** Tailwind v4 spacing base (rem) — scales every padding/margin/gap/size utility. */
  spacing: number;
  /** Multiplier applied to the text-size ramp. */
  textScale: number;
}

const DEFAULT_LAYOUT: LayoutState = {
  fontSans: 'Inter',
  fontMono: 'JetBrains Mono',
  spacing: 0.25,
  textScale: 1,
};

interface PersistedTheme {
  mode: ThemeMode;
  tokens: Record<ThemeMode, ThemeTokens>;
  radius: number;
  layout: LayoutState;
}

interface EncodedPreset extends PersistedTheme {
  v: 1;
}

/**
 * Owns the live theme state: light/dark mode, the 19 color tokens per mode, the
 * global radius and the layout genome (fonts, spacing base, text scale).
 * Everything is applied as inline CSS custom properties on `<html>`, persisted
 * to localStorage and mirrored into the `?preset=` URL parameter.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly presets = PRESETS;
  readonly fontSansOptions = FONT_SANS_OPTIONS;
  readonly fontMonoOptions = FONT_MONO_OPTIONS;

  readonly mode = signal<ThemeMode>('light');
  readonly tokens = signal<Record<ThemeMode, ThemeTokens>>({
    light: { ...NEUTRAL.light },
    dark: { ...NEUTRAL.dark },
  });
  readonly radius = signal(0.625);
  readonly layout = signal<LayoutState>({ ...DEFAULT_LAYOUT });
  /** Which groups `randomize()` is allowed to touch. */
  readonly enabledGroups = signal<Record<RandomGroup, boolean>>({
    colors: true,
    radius: true,
    fonts: true,
    spacing: true,
    textSizes: true,
  });
  /** Name of the last applied preset (highlight in the configurator). */
  readonly activePresetName = signal('neutral');

  /** Suppresses URL rewrites while restoring state from the URL itself. */
  private restoreFromUrl = false;

  constructor() {
    this.restore();

    effect(() => {
      const el = document.documentElement;
      el.classList.toggle('dark', this.mode() === 'dark');

      // Colors
      const tokens = this.tokens();
      for (const name of TOKEN_NAMES) {
        el.style.removeProperty(`--${name}`);
      }
      const current = this.mode() === 'dark' ? tokens.dark : tokens.light;
      for (const [name, value] of Object.entries(current)) {
        el.style.setProperty(`--${name}`, value);
      }
      el.style.setProperty('--radius', `${this.radius()}rem`);

      // Layout genome: fonts, spacing base, scaled text ramp
      const layout = this.layout();
      el.style.setProperty('--font-sans', fontStack(FONT_SANS_OPTIONS, layout.fontSans));
      el.style.setProperty('--font-mono', fontStack(FONT_MONO_OPTIONS, layout.fontMono));
      el.style.setProperty('--spacing', `${layout.spacing}rem`);
      for (const [step, { size, lh }] of Object.entries(TEXT_STEPS)) {
        el.style.setProperty(`--text-${step}`, `${round3(size * layout.textScale)}rem`);
        el.style.setProperty(`--text-${step}--line-height`, `${round3(lh * layout.textScale)}rem`);
      }

      this.syncUrl();
      this.persist();
    });

    window.addEventListener('popstate', () => this.applyFromUrl());
  }

  toggleMode(): void {
    this.mode.update((m) => (m === 'dark' ? 'light' : 'dark'));
  }

  setMode(mode: ThemeMode): void {
    this.mode.set(mode);
  }

  /** Current value of one token for the active mode (used by color pickers). */
  tokenValue(name: string): string {
    const mode = this.mode();
    return this.tokens()[mode][name] ?? '';
  }

  setToken(name: string, value: string): void {
    const mode = this.mode();
    this.tokens.update((t) => ({ ...t, [mode]: { ...t[mode], [name]: value } }));
  }

  updateLayout(patch: Partial<LayoutState>): void {
    this.layout.update((l) => ({ ...l, ...patch }));
  }

  setGroup(group: RandomGroup, enabled: boolean): void {
    this.enabledGroups.update((g) => ({ ...g, [group]: enabled }));
  }

  applyPreset(preset: ThemePreset): void {
    this.tokens.set({
      light: { ...preset.light },
      dark: { ...preset.dark },
    });
    this.activePresetName.set(preset.name);
  }

  /**
   * Randomizes every enabled group:
   * colors → random-hue tinted palette, radius → random value, fonts → random
   * sans+mono pair, spacing → random Tailwind spacing base, textSizes → random type scale.
   */
  randomize(): void {
    const on = this.enabledGroups();

    if (on.colors) {
      const hue = Math.floor(Math.random() * 360);
      this.applyPreset(tintedPreset('random', `Random ${hue}`, hue));
    }
    if (on.radius) {
      this.radius.set(round3(0.15 + Math.random() * 1.05));
    }
    if (on.fonts) {
      const sans = FONT_SANS_OPTIONS[Math.floor(Math.random() * FONT_SANS_OPTIONS.length)];
      const mono = FONT_MONO_OPTIONS[Math.floor(Math.random() * FONT_MONO_OPTIONS.length)];
      this.updateLayout({ fontSans: sans.name, fontMono: mono.name });
    }
    if (on.spacing) {
      this.updateLayout({ spacing: round3(0.22 + Math.random() * 0.08) });
    }
    if (on.textSizes) {
      this.updateLayout({ textScale: round3(0.9 + Math.random() * 0.25) });
    }
  }

  reset(): void {
    this.tokens.set({ light: { ...NEUTRAL.light }, dark: { ...NEUTRAL.dark } });
    this.radius.set(0.625);
    this.layout.set({ ...DEFAULT_LAYOUT });
    this.mode.set('light');
    this.activePresetName.set('neutral');
  }

  /** Serializes the full token set as CSS, ready to paste into a project. */
  copyCss(): string {
    const t = this.tokens();
    const layout = this.layout();
    const extra = [
      `  --radius: ${this.radius()}rem;`,
      `  --font-sans: ${fontStack(FONT_SANS_OPTIONS, layout.fontSans)};`,
      `  --font-mono: ${fontStack(FONT_MONO_OPTIONS, layout.fontMono)};`,
      `  --spacing: ${layout.spacing}rem;`,
    ];
    const block = (vars: ThemeTokens, selector: string, withExtras = false) =>
      `${selector} {\n` +
      Object.entries(vars)
        .map(([k, v]) => `  --${k}: ${v};`)
        .join('\n') +
      (withExtras ? '\n' + extra.join('\n') : '') +
      `\n}`;
    return `${block(t.light, ':root', true)}\n\n${block(t.dark, '.dark')}\n`;
  }

  /** Compact URL-safe id encoding the full theme state. */
  encodePreset(): string {
    const data: EncodedPreset = {
      v: 1,
      mode: this.mode(),
      tokens: this.tokens(),
      radius: this.radius(),
      layout: this.layout(),
    };
    return btoa(JSON.stringify(data)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  private syncUrl(): void {
    if (this.restoreFromUrl) {
      return;
    }
    const url = `${location.pathname}?${PRESET_PARAM}=${this.encodePreset()}`;
    history.replaceState(null, '', url);
  }

  private applyFromUrl(): boolean {
    const preset = new URLSearchParams(location.search).get(PRESET_PARAM);
    if (!preset) {
      return false;
    }
    const data = this.decodePreset(preset);
    if (!data) {
      return false;
    }
    this.restoreFromUrl = true;
    this.applyPersisted(data);
    this.restoreFromUrl = false;
    return true;
  }

  private decodePreset(id: string): PersistedTheme | null {
    try {
      const json = atob(id.replace(/-/g, '+').replace(/_/g, '/'));
      const data = JSON.parse(json) as EncodedPreset;
      if (data?.v !== 1 || !data.tokens?.light || !data.layout) {
        return null;
      }
      return data;
    } catch {
      return null;
    }
  }

  private persist(): void {
    const data: PersistedTheme = {
      mode: this.mode(),
      tokens: this.tokens(),
      radius: this.radius(),
      layout: this.layout(),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // storage unavailable — theme stays session-only
    }
  }

  private restore(): void {
    if (this.applyFromUrl()) {
      return;
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        if (matchMedia('(prefers-color-scheme: dark)').matches) {
          this.mode.set('dark');
        }
        return;
      }
      this.applyPersisted(JSON.parse(raw) as PersistedTheme);
    } catch {
      // corrupted state — fall back to defaults
    }
  }

  private applyPersisted(data: PersistedTheme): void {
    if (data.mode === 'dark' || data.mode === 'light') {
      this.mode.set(data.mode);
    }
    if (data.tokens?.light && data.tokens?.dark) {
      this.tokens.set(data.tokens);
    }
    if (typeof data.radius === 'number') {
      this.radius.set(data.radius);
    }
    if (data.layout) {
      this.layout.set({ ...DEFAULT_LAYOUT, ...data.layout });
    }
  }
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}
