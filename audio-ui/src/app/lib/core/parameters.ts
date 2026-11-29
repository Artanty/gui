import { ContinuousParameterDef, DiscreteOption, ScaleName } from './types';

export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));

/** Map a real value to normalized travel (0..1) honoring the scale curve. */
export function realToNormalized(value: number, min: number, max: number, scale: ScaleName = 'linear'): number {
  if (scale === 'log') {
    const lo = Math.log(min);
    const hi = Math.log(max);
    return clamp01((Math.log(Math.max(min, value)) - lo) / (hi - lo));
  }
  if (scale === 'exp') {
    // Power curve: fine control near the bottom of the range.
    const linear = (value - min) / (max - min);
    return clamp01(Math.pow(Math.max(0, linear), 1 / 3));
  }
  return clamp01((value - min) / (max - min || 1));
}

/** Inverse of {@link realToNormalized}. */
export function normalizedToReal(
  normalized: number,
  min: number,
  max: number,
  scale: ScaleName = 'linear',
): number {
  const n = clamp01(normalized);
  if (scale === 'log') {
    return Math.exp(Math.log(min) + n * (Math.log(max) - Math.log(min)));
  }
  if (scale === 'exp') {
    return min + (max - min) * Math.pow(n, 3);
  }
  return min + (max - min) * n;
}

/** Snap a real value to the step grid anchored at `min`. */
export function snapToStep(value: number, min: number, max: number, step?: number): number {
  if (!step || step <= 0) return Math.min(max, Math.max(min, value));
  const snapped = min + Math.round((value - min) / step) * step;
  return Math.min(max, Math.max(min, snapped));
}

/** Quantize normalized travel to a number of steps (e.g. discrete options). */
export function snapNormalized(normalized: number, steps: number): number {
  if (steps <= 1) return 0;
  const i = Math.round(clamp01(normalized) * (steps - 1));
  return i / (steps - 1);
}

export function optionIndex(options: readonly DiscreteOption[], value: string | number): number {
  const index = options.findIndex((o) => o.value === value);
  return index === -1 ? 0 : index;
}

/** Center of a bipolar range (midpoint in normalized travel). */
export function calculateCenterValue(min: number, max: number, scale: ScaleName = 'linear'): number {
  return realToNormalized((min + max) / 2, min, max, scale);
}
