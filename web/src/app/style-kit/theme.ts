import { ApplicationRef, effect } from '@angular/core';
import { createApplication } from '@angular/platform-browser';
import { ThemeService } from '../lib/theme/theme.service';
import { toHex } from '../lib/theme/color';
import { ThemeMode, ThemeTokens } from '../lib/theme/presets';

/**
 * The StyleKit theme surface: everything a NON-Angular consumer needs to know
 * about how the kit's elements look — the 19 semantic tokens (both modes,
 * converted oklch→hex via the kit's own converter), the radius/layout genome,
 * and a change subscription. No Angular types cross this boundary.
 */
export interface StyleKitTheme {
  mode: ThemeMode;
  /** Global corner radius in rem (multiply by 16 for px). */
  radius: number;
  /** Tailwind v4 spacing base in rem. */
  spacing: number;
  textScale: number;
  fontSans: string;
  fontMono: string;
  /** Active mode's tokens as `#rrggbb`. */
  colors: Record<string, string>;
  /** Both modes as `#rrggbb`, for consumers that render previews of either. */
  light: Record<string, string>;
  dark: Record<string, string>;
}

let appRefPromise: Promise<ApplicationRef> | null = null;

/**
 * Boots a headless Angular application (no root component, nothing rendered)
 * so root-provided services like ThemeService resolve inside a foreign page
 * — the custom-elements/library bootstrap pattern.
 */
export function ensureApp(): Promise<ApplicationRef> {
  appRefPromise ??= createApplication();
  return appRefPromise;
}

function hexAll(tokens: ThemeTokens): Record<string, string> {
  return Object.fromEntries(Object.entries(tokens).map(([k, v]) => [k, toHex(v)]));
}

function snapshot(t: ThemeService): StyleKitTheme {
  const mode = t.mode();
  const tokens = t.tokens();
  const layout = t.layout();
  return {
    mode,
    radius: t.radius(),
    spacing: layout.spacing,
    textScale: layout.textScale,
    fontSans: layout.fontSans,
    fontMono: layout.fontMono,
    colors: hexAll(tokens[mode]),
    light: hexAll(tokens.light),
    dark: hexAll(tokens.dark),
  };
}

/** Current theme snapshot (hex colors, active mode, radius/layout genome). */
export async function getTheme(): Promise<StyleKitTheme> {
  const theme = (await ensureApp()).injector.get(ThemeService);
  return snapshot(theme);
}

/**
 * Subscribe to theme changes. Fires once immediately with the current state,
 * then on every theme mutation (mode, tokens, radius, layout genome).
 * Returns an unsubscribe function.
 */
export async function onThemeChange(cb: (theme: StyleKitTheme) => void): Promise<() => void> {
  const appRef = await ensureApp();
  const t = appRef.injector.get(ThemeService);
  cb(snapshot(t));
  const ref = effect(() => cb(snapshot(t)), { injector: appRef.injector });
  return () => ref.destroy();
}

/** Flip the kit's light/dark mode inside the consuming page. */
export async function setMode(mode: ThemeMode): Promise<void> {
  const t = (await ensureApp()).injector.get(ThemeService);
  t.mode.set(mode);
}

interface EncodedPreset {
  v: 1;
  mode: ThemeMode;
  tokens: Record<ThemeMode, ThemeTokens>;
  radius: number;
  layout: { fontSans: string; fontMono: string; spacing: number; textScale: number };
}

/**
 * Apply a preset encoded the same way as the kit's "Copy link" button
 * (base64url JSON, the `?preset=` URL parameter value). Cross-origin
 * localStorage can't be shared, so this is how a theme tuned in the kit's
 * own page travels into a consuming page. Returns false on a bad payload.
 */
export async function applyPreset(encoded: string): Promise<boolean> {
  const t = (await ensureApp()).injector.get(ThemeService);
  try {
    const json = atob(encoded.replace(/-/g, '+').replace(/_/g, '/'));
    const data = JSON.parse(json) as EncodedPreset;
    if (data?.v !== 1 || !data.tokens?.light || !data.tokens?.dark) {
      return false;
    }
    if (data.mode === 'dark' || data.mode === 'light') {
      t.mode.set(data.mode);
    }
    t.tokens.set(data.tokens);
    if (typeof data.radius === 'number') {
      t.radius.set(data.radius);
    }
    if (data.layout) {
      t.layout.set({
        fontSans: data.layout.fontSans ?? 'Inter',
        fontMono: data.layout.fontMono ?? 'JetBrains Mono',
        spacing: data.layout.spacing ?? 0.25,
        textScale: data.layout.textScale ?? 1,
      });
    }
    return true;
  } catch {
    return false;
  }
}
