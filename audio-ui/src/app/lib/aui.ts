/**
 * AudioUI for Angular — clean-room Angular 22 port of the documented
 * @cutoff/audio-ui behavior (vector/raster controls for audio software).
 *
 * Theming: CSS custom properties (`--aui-unit`, `--aui-primary-color`,
 * `--aui-roundness-base`, …); dark mode via a `.dark` ancestor class.
 * Controls are two-way bindable (`[(value)]`) and additionally emit the
 * rich `(controlChange)` AudioControlEvent.
 */
export * from './core/types';
export * from './core/parameters';
export * from './core/format';
export * from './core/notes';
export * from './core/interaction';
export * from './primitives/svg-primitives';
export * from './components/knob';
export * from './components/slider';
export * from './components/button';
export * from './components/cycle-button';
export * from './components/keys';
export * from './components/filmstrips';
export * from './components/image-controls';
