/** Shared types for the AudioUI Angular library (clean-room port of the
 * documented @cutoff/audio-ui behavior — no upstream code). */

/** Payload emitted on every value change. `value` is the real domain value. */
export interface AudioControlEvent<T> {
  value: T;
  /** 0..1 travel position for continuous values; option index for discrete. */
  normalizedValue?: number;
  /** Quantized MIDI-domain value when a resolution applies. */
  midiValue?: number;
}

export type InteractionMode = 'drag' | 'wheel' | 'both';
export type InteractionDirection = 'vertical' | 'horizontal' | 'circular' | 'both';
export type AuiSize = 'xsmall' | 'small' | 'normal' | 'large' | 'xlarge';
export type DisplayMode = 'scaleToFit' | 'fill';
export type ValueLabelMode = 'labelOnly' | 'valueOnly' | 'interactive';
export type ScaleName = 'linear' | 'log' | 'exp';

export interface DiscreteOption {
  value: string | number;
  label?: string;
  /** Explicit MIDI mapping for `custom` mapping strategy. */
  midiValue?: number;
}

export interface ContinuousParameterDef {
  paramId: string;
  label: string;
  min: number;
  max: number;
  unit?: string;
  /** Curve used to map normalized travel onto the real range. */
  scale?: ScaleName;
  /** Step grid in real-value domain. */
  step?: number;
  /** Visual centering; independent of the range endpoints. */
  bipolar?: boolean;
  defaultValue: number;
}

export interface DiscreteParameterDef {
  paramId: string;
  label: string;
  options: DiscreteOption[];
  defaultValue: string | number;
}

export interface BooleanParameterDef {
  paramId: string;
  label: string;
  /** true = toggle on click; false = momentary (held while pressed). */
  latch?: boolean;
  defaultValue: boolean;
}

export function createContinuousParameter(def: ContinuousParameterDef): ContinuousParameterDef {
  if (def.max <= def.min) throw new Error(`[audio-ui] ${def.paramId}: max must be > min`);
  if (def.defaultValue < def.min || def.defaultValue > def.max) {
    throw new Error(`[audio-ui] ${def.paramId}: defaultValue outside range`);
  }
  if (def.scale === 'log' && def.min <= 0) {
    throw new Error(`[audio-ui] ${def.paramId}: log scale requires min > 0`);
  }
  return def;
}

export function createDiscreteParameter(def: DiscreteParameterDef): DiscreteParameterDef {
  if (!def.options.length) throw new Error(`[audio-ui] ${def.paramId}: options must not be empty`);
  return def;
}

export function createBooleanParameter(def: BooleanParameterDef): BooleanParameterDef {
  return def;
}
