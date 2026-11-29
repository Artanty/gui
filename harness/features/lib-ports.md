# lib-ports — music-ui / audio-ui / vibe workspaces (2026-11-29)

Three clean-room Angular rewrites of external music-UI libraries, added
as siblings of `web-new` (same scaffold: Angular 22 standalone zoneless +
Tailwind v4 + `@angular/build` + vitest + prettier). All build clean;
all verified in the in-app browser. Uncommitted as of 2026-11-29.

| Workspace | Port | Rewrites | Upstream license |
|---|---|---|---|
| `music-ui` | 4211 | MusicUI (ui.musiclabelos.com, React/Tailwind/Radix) | none — no code copied |
| `audio-ui` | 4212 | @cutoff/audio-ui (React audio controls) | GPL-3.0 dual — behavior-only rewrite |
| `vibe` | 4213 | rit3zh/Vibe (React Native music app UI) | none — design-only rebuild |

Clean-room rule: for all three, upstream code/fonts/images were NOT
copied — implemented from documented behavior / observed visuals. Covers
are deterministic CSS gradients (`hashString(seed)` → gradient + initials)
so the workspaces carry zero binary assets.

## music-ui (`src/app/lib/music-ui.ts` barrel)
27 components: MuiAudioPlayer / MiniPlayer / SongCardPlayer /
VolumeControl / StemPlayer; MuiVisualizer (bar/circle/wave canvas, optional
Web Audio AnalyserNode) / Waveform (click-to-seek) / Equalizer (10-band) /
TheoryVisualizer (circle of fifths); Playlist / AlbumGrid / MediaCard /
ReleaseCalendar; PerformanceChart (hand-rolled SVG); SongSearch /
SongLyricsSearch; Song/Artist/AlbumDetails, SongLyrics (time-synced),
CrudUiShowcase; ChatInterface / ChatBubble / CrudConfirmation /
PresenceBadge; PixelGenerator / MashupCreator.
- Playback components are CONTROLLED (track/isPlaying/position in;
  playPause/seek/... out). `PlayerService` (providedIn root, 250ms ticker,
  queue/shuffle/repeat) wires the showcase; swap for a real engine.
- Theme: `--primary/--background/...` tokens, light/dark via `.dark` +
  ThemeService, persisted `music-ui-theme`.

## audio-ui (`src/app/lib/aui.ts` barrel)
- `core/`: types + parameter factories (createContinuous/Discrete/
  BooleanParameter), normalized↔real↔midi conversion (linear/log/exp),
  formatters (withUnit, withPrecision, percentage, frequency, decibel,
  bipolar, combine), note utils, `ContinuousInteractionController`
  (pointer-capture drag + preventDefault wheel + keyboard intents).
- `primitives/svg-primitives.ts`: ValueRing, ValueStrip, LinearCursor,
  TickRing, FilmstripImage (nested-svg sprite scrubbing), RevealingPath,
  arc geometry helpers + `rotaryTransform()`. NOTE: do NOT put component
  selectors inside an `<svg>` subtree (see gotchas).
- Components (all `[(value)]` model + rich `(controlChange)` event):
  AuiKnob (abstract/simplest/plainCap/iconCap), AuiSlider (vertical/
  horizontal; abstract/trackless/trackfull/stripless), AuiButton
  (latch/momentary), AuiCycleButton, AuiKeys (25-key default, glissando,
  multi-touch), AuiFilmstripContinuous/Discrete/Boolean, AuiImageKnob,
  AuiImageRotarySwitch, AuiImageSwitch (image markup inlined).
- Theming: `--aui-unit` + `.aui-size-{xsmall..xlarge}` multipliers,
  `--aui-primary-color`, `--aui-roundness-base`; `.dark` class flips
  nearblack/nearwhite.

## vibe (`src/app/`)
- Shell `app.ts/app.html`: phone frame (max-w 430px, full-bleed mobile),
  chrome (mini player + bottom nav) only on TAB_ROUTES and when the
  sheet is closed; sheet overlay `z-30`.
- Screens: Home (hero + carousels + paged Hot Hits), Search (browse vs
  focused), Library, Album/Artist/Playlist (hero headers via
  VbDetailHeader + Location.back()), Shorts (vertical snap feed, autoplay
  mock), Settings (toggle rows).
- `PlayerService`: 250ms ticker, queue/shuffle/repeat, `sheetOpen`.
- Routes use `withComponentInputBinding()` → screens get `:id` via
  `input.required<string>()`.

## Gotchas (learned here, apply to future workspaces)
1. **Tailwind v4 needs `.postcssrc.json`** (`{"plugins":
   {"@tailwindcss/postcss": {}}}`) in the workspace root — web-new has it
   (hidden file); forgetting it yields CSS with the theme layer but NO
   utilities (silent, build succeeds).
2. **Angular 22 `viewChild()` returns ElementRef**, not the element —
   `.nativeElement` required. A throw inside `afterNextRender`/effects
   silently aborts the render pass: every component AFTER the thrower
   renders as an empty shell (static template, unapplied bindings, no
   console error on later CD passes). Debug via console.error hook +
   forcing CD.
3. **Component hosts inside `<svg>` land in the SVG namespace** and
   don't render their content — inline `svg:g`/`svg:image` markup in the
   parent instead.
4. **`router.url` is not reactive** in zoneless apps — subscribe to
   Router `NavigationEnd` into a signal.
5. http-server (static dist preview) has no SPA fallback — deep links
   404. Use `npm start` (ng dev server) when testing routes.
