import { ContinuousParameterDef } from './types';

export type ValueFormatter = (value: number, param?: ContinuousParameterDef) => string;

/** Append the parameter unit with a thin space: "440 Hz". */
export const withUnit =
  (unit?: string): ValueFormatter =>
  (value) =>
    unit ? `${value} ${unit}` : `${value}`;

/** Fixed decimal precision: withPrecision(2)(1.2345) -> "1.23". */
export const withPrecision =
  (precision: number): ValueFormatter =>
  (value) =>
    value.toFixed(precision);

export const percentageFormatter: ValueFormatter = (value) =>
  `${Math.round(value * 100)}%`;

export const frequencyFormatter: ValueFormatter = (value) =>
  value >= 1000 ? `${(value / 1000).toFixed(value % 1000 === 0 ? 0 : 1)} kHz` : `${Math.round(value)} Hz`;

export const decibelFormatter: ValueFormatter = (value) =>
  `${value > 0 ? '+' : ''}${Number.isInteger(value) ? value : value.toFixed(1)} dB`;

/** Bipolar controls read like "+3 / -5" around the center. */
export const bipolarFormatter =
  (center: number, inner: ValueFormatter): ValueFormatter =>
  (value) => {
    const delta = value - center;
    return `${delta >= 0 ? '+' : ''}${inner(delta)}`;
  };

export function combineFormatters(...formatters: ValueFormatter[]): ValueFormatter {
  return (value, param) => formatters.map((f) => f(value, param)).join(' ');
}
