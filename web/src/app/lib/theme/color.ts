/**
 * Minimal oklch → sRGB hex conversion so `<input type="color">` pickers can
 * display (and round-trip) the oklch token values. Values are opaque.
 */

const OKLCH_RE = /^oklch\(\s*([\d.]+)[ %]*\s+([\d.]+)\s+([\d.]+)\s*\)$/;

/** Returns a `#rrggbb` string for `oklch(l c h)` input, or the input itself if it is already hex. */
export function toHex(color: string): string {
  if (color.startsWith('#')) {
    return color.slice(0, 7);
  }
  const m = OKLCH_RE.exec(color);
  if (!m) {
    return '#000000';
  }
  const L = Number(m[1]);
  const C = Number(m[2]);
  const H = (Number(m[3]) * Math.PI) / 180;

  // oklch → oklab
  const a = C * Math.cos(H);
  const b = C * Math.sin(H);

  // oklab → LMS → linear sRGB (Björn Ottosson's matrices)
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ ** 3;
  const mm = m_ ** 3;
  const s = s_ ** 3;

  let r = 4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * s;
  let g = -1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * s;
  let bb = -0.0041960863 * l - 0.7034186147 * mm + 1.707614701 * s;

  r = gamma(r);
  g = gamma(g);
  bb = gamma(bb);

  const hex = (v: number) =>
    Math.round(v * 255)
      .toString(16)
      .padStart(2, '0');

  return `#${hex(r)}${hex(g)}${hex(bb)}`;
}

function gamma(c: number): number {
  const v = Math.min(Math.max(c, 0), 1);
  return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
}
