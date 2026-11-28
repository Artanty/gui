import { Injectable, effect, signal } from '@angular/core';
import { NEUTRAL, PRESETS, TOKEN_NAMES, ThemeMode, ThemePreset, ThemeTokens } from './presets';

const STORAGE_KEY = 'webnew-theme';

interface PersistedTheme {
  mode: ThemeMode;
  tokens: Record<ThemeMode, ThemeTokens>;
  radius: number;
}

/**
 * Owns the live theme state: light/dark mode, the 19 design tokens per mode,
 * and the global radius. Everything is applied as inline CSS custom properties
 * on `<html>` and persisted to localStorage.
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly presets = PRESETS;

  readonly mode = signal<ThemeMode>('light');
  readonly tokens = signal<Record<ThemeMode, ThemeTokens>>({
    light: { ...NEUTRAL.light },
    dark: { ...NEUTRAL.dark },
  });
  readonly radius = signal(0.625);
  /** Name of the last applied preset (highlight in the configurator). */
  readonly activePresetName = signal('neutral');

  constructor() {
    this.restore();

    effect(() => {
      const el = document.documentElement;
      el.classList.toggle('dark', this.mode() === 'dark');

      const tokens = this.tokens();
      for (const name of TOKEN_NAMES) {
        el.style.removeProperty(`--${name}`);
      }
      const current = this.mode() === 'dark' ? tokens.dark : tokens.light;
      for (const [name, value] of Object.entries(current)) {
        el.style.setProperty(`--${name}`, value);
      }
      el.style.setProperty('--radius', `${this.radius()}rem`);

      this.persist();
    });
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

  applyPreset(preset: ThemePreset): void {
    this.tokens.set({
      light: { ...preset.light },
      dark: { ...preset.dark },
    });
    this.activePresetName.set(preset.name);
  }

  /** Generates a fresh random-hue palette from the tinted-preset builder. */
  randomize(): void {
    const hue = Math.floor(Math.random() * 360);
    this.applyPreset({
      name: 'random',
      label: `Random ${hue}`,
      swatch: `oklch(0.55 0.19 ${hue})`,
      ...this.buildRandomHue(hue),
    });
  }

  reset(): void {
    this.tokens.set({ light: { ...NEUTRAL.light }, dark: { ...NEUTRAL.dark } });
    this.radius.set(0.625);
    this.mode.set('light');
    this.activePresetName.set('neutral');
  }

  /** Serializes the full token set as CSS, ready to paste into a project. */
  copyCss(): string {
    const t = this.tokens();
    const block = (vars: ThemeTokens, selector: string, withRadius = false) =>
      `${selector} {\n` +
      Object.entries(vars)
        .map(([k, v]) => `  --${k}: ${v};`)
        .join('\n') +
      (withRadius ? `\n  --radius: ${this.radius()}rem;` : '') +
      `\n}`;
    return `${block(t.light, ':root', true)}\n\n${block(t.dark, '.dark')}\n`;
  }

  private buildRandomHue(hue: number): Pick<ThemePreset, 'light' | 'dark'> {
    const build = (base: ThemeTokens) => {
      const out: ThemeTokens = {};
      for (const [k, v] of Object.entries(base)) {
        // Re-hue every oklch token, keep destructive red untouched.
        out[k] = k.startsWith('destructive') ? v : v.replace(/ \d+(\.\d+)?\)$/, ` ${hue})`);
      }
      return out;
    };
    return { light: build(this.tokens().light), dark: build(this.tokens().dark) };
  }

  private persist(): void {
    const data: PersistedTheme = {
      mode: this.mode(),
      tokens: this.tokens(),
      radius: this.radius(),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // storage unavailable — theme stays session-only
    }
  }

  private restore(): void {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        if (matchMedia('(prefers-color-scheme: dark)').matches) {
          this.mode.set('dark');
        }
        return;
      }
      const data = JSON.parse(raw) as PersistedTheme;
      if (data.mode === 'dark' || data.mode === 'light') {
        this.mode.set(data.mode);
      }
      if (data.tokens?.light && data.tokens?.dark) {
        this.tokens.set(data.tokens);
      }
      if (typeof data.radius === 'number') {
        this.radius.set(data.radius);
      }
    } catch {
      // corrupted state — fall back to defaults
    }
  }
}
