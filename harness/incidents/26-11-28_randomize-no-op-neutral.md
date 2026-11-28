# Randomize button no-op on the neutral palette (fixed 2026-11-28)

**Symptom:** web-new theme configurator — clicking "Randomize" did nothing
visible (reported while on the default NEUTRAL palette, dark mode).

**Root cause:** `ThemeService.randomize()` used a `buildRandomHue` helper
that only replaced the final hue number of each current token's oklch
string (`v.replace(/ \d+(\.\d+)?\)$/, …)`). Every NEUTRAL token has
chroma 0 (`oklch(L 0 H)`), so a new hue keeps the same gray — the tokens
were rewritten (verified: `oklch(0.922 0 0)` → `oklch(0.922 0 206)`) but
the palette looked identical. The same helper also would have been a
no-op on any hex value (set via the color pickers) and could mangle the
alpha of `oklch(L C H / A)` strings.

**Fix:** dropped `buildRandomHue`; `randomize()` now builds a full random
palette via the existing `tintedPreset('random', 'Random <hue>', hue)`
(exported from `lib/theme/presets.ts`): surfaces get a faint hue cast
(chroma 0.012–0.014), primary/ring get real chroma, destructive stays
red. Verified in the browser: click changes `--primary` to e.g.
`oklch(0.75 0.14 315)` — clearly visible.

**Lesson:** re-huing only works on chromatic palettes; any "randomize"
that mutates token strings must also inject chroma (or build from
scratch).
