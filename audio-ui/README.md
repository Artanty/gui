# audio-ui

Clean-room Angular 22 rewrite of the documented behavior of
**@cutoff/audio-ui** (cutoff.audio-style vector/raster controls for audio
software UIs). The upstream library is GPL-3.0/commercial dual-licensed, so
this port implements behavior from its public documentation only — no
upstream source was copied. Published as its own workspace here.

## Stack

Angular 22 standalone + signals (zoneless), Tailwind v4 (showcase chrome
only — the library itself is framework-agnostic SVG + CSS custom
properties). Port 4212.

## Run

```bash
cd audio-ui
npm install
npm start        # http://localhost:4212
npm run build
```

## Library (`src/app/lib/`, barrel: `lib/aui.ts`)

- **core/** — parameter model (continuous/discrete/boolean defs +
  factories), normalized↔real↔midi conversion with linear/log/exp scales,
  formatters (`withUnit`, `withPrecision`, `percentageFormatter`,
  `frequencyFormatter`, `decibelFormatter`, `bipolarFormatter`,
  `combineFormatters`), note utils, and the drag/wheel/keyboard
  interaction controller (pointer-capture based).
- **primitives/** — `AuiValueRing`, `AuiValueStrip`, `AuiLinearCursor`,
  `AuiTickRing`, `AuiRadialImage`, `AuiRotaryImage`,
  `AuiFilmstripImage`, `AuiRevealingPath` (all SVG).
- **components/** — vector: `AuiKnob` (abstract/simplest/plainCap/iconCap),
  `AuiSlider` (v/h, abstract/trackless/trackfull/stripless), `AuiButton`
  (latch/momentary), `AuiCycleButton`, `AuiKeys` (glissando, multi-touch);
  raster: `AuiFilmstripContinuous`, `AuiFilmstripDiscrete`,
  `AuiFilmstripBoolean`, `AuiImageKnob`, `AuiImageRotarySwitch`,
  `AuiImageSwitch`.

## API notes

- All controls: `[(value)]` two-way binding **plus** a rich
  `(controlChange)` `AudioControlEvent` (`value`, `normalizedValue`,
  `midiValue`) — the model output and the event output both fire.
- Configure ad-hoc (`min`/`max`/`step`/`scale`/`bipolar`/`unit` via
  `parameter`) — a `parameter` def overrides ad-hoc inputs.
- Sizes: `xsmall|small|normal|large|xlarge` via CSS multiplier classes;
  theming through `--aui-unit`, `--aui-primary-color`,
  `--aui-roundness-base`; `.dark` ancestor class flips nearblack/nearwhite.
- Interaction: drag (pointer capture, works outside the control), wheel
  (non-passive, page scroll preserved when mode excludes wheel — wheel is
  `preventDefault`-ed over the control), keyboard (arrows/Home/End/Esc
  reset, Space/Enter for buttons), double-click resets to
  `defaultValue`.

## Divergences from upstream (deliberate)

- Rich event is called `controlChange` (model `valueChange` already exists).
- Value arcs grow clockwise in SVG coordinates; upstream documents CCW.
- `AuiCycleButton` renders ticks + current-option label instead of the
  upstream per-option `OptionView` content projection.
