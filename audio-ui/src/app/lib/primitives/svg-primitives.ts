import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { clamp01 } from '../core/parameters';

/** Annular sector path (SVG), degrees, 0° = +x, y-down, clockwise. */
export function arcSectorPath(
  cx: number,
  cy: number,
  r1: number,
  r2: number,
  a1deg: number,
  a2deg: number,
): string {
  const a1 = a1deg * (Math.PI / 180);
  const a2 = a2deg * (Math.PI / 180);
  const x1 = cx + Math.cos(a1) * r2;
  const y1 = cy + Math.sin(a1) * r2;
  const x2 = cx + Math.cos(a2) * r2;
  const y2 = cy + Math.sin(a2) * r2;
  const x3 = cx + Math.cos(a2) * r1;
  const y3 = cy + Math.sin(a2) * r1;
  const x4 = cx + Math.cos(a1) * r1;
  const y4 = cy + Math.sin(a1) * r1;
  const large = a2deg - a1deg > 180 ? 1 : 0;
  return [
    `M ${x1} ${y1}`,
    `A ${r2} ${r2} 0 ${large} 1 ${x2} ${y2}`,
    `L ${x3} ${y3}`,
    `A ${r1} ${r1} 0 ${large} 0 ${x4} ${y4}`,
    'Z',
  ].join(' ');
}

/** Stroke arc path between two angles at one radius. */
export function arcPath(cx: number, cy: number, r: number, a1deg: number, a2deg: number): string {
  const a1 = a1deg * (Math.PI / 180);
  const a2 = a2deg * (Math.PI / 180);
  const x1 = cx + Math.cos(a1) * r;
  const y1 = cy + Math.sin(a1) * r;
  const x2 = cx + Math.cos(a2) * r;
  const y2 = cy + Math.sin(a2) * r;
  const large = Math.abs(a2deg - a1deg) > 180 ? 1 : 0;
  const sweep = a2deg > a1deg ? 1 : 0;
  return `M ${x1} ${y1} A ${r} ${r} 0 ${large} ${sweep} ${x2} ${y2}`;
}

export function polarPoint(cx: number, cy: number, r: number, adeg: number): [number, number] {
  const a = adeg * (Math.PI / 180);
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
}

/**
 * Background + value arc pair used by rotary controls. Bipolar values
 * render from the center of the arc instead of its start.
 */
@Component({
  selector: 'aui-value-ring',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg:path [attr.d]="bgPath()" fill="none" [attr.stroke]="bgStroke()" [attr.stroke-width]="thickness()" [attr.stroke-linecap]="linecap()" />
    <svg:path [attr.d]="valuePath()" fill="none" [attr.stroke]="fgStroke()" [attr.stroke-width]="thickness()" [attr.stroke-linecap]="linecap()" />
  `,
})
export class AuiValueRing {
  readonly cx = input(50);
  readonly cy = input(50);
  readonly radius = input(38);
  readonly thickness = input(7);
  /** Degrees of total travel. */
  readonly openness = input(90);
  /** Rotation offset for the arc's midpoint (90 = top). */
  readonly rotation = input(90);
  /** 0..1 */
  readonly normalizedValue = input.required<number>();
  readonly bipolar = input(false);
  /** CSS color strings or var() references. */
  readonly fgColor = input('var(--aui-primary-color)');
  readonly bgColor = input('var(--aui-primary-color)');
  readonly bgOpacity = input(0.2);
  readonly roundness = input(1);

  /** Angle (SVG degrees, y-down) of a normalized position on the arc.
   * Value grows clockwise; n=0 sits at the arc's start (bottom-left when
   * rotation = 90). */
  static angleAt(normalized: number, openness: number, rotation: number): number {
    const clamped = clamp01(normalized);
    return rotation + openness / 2 - clamped * openness;
  }

  protected readonly linecap = computed(() => (this.roundness() >= 0.5 ? 'round' : 'butt'));

  protected readonly bgPath = computed(() => {
    const rotation = this.rotation();
    const start = rotation + this.openness() / 2;
    return arcPath(this.cx(), this.cy(), this.radius(), start, start - this.openness());
  });

  protected readonly valuePath = computed(() => {
    const openness = this.openness();
    const rotation = this.rotation();
    const n = clamp01(this.normalizedValue());
    if (n <= 0.001) return '';
    if (this.bipolar()) {
      const centerA = rotation;
      const a = AuiValueRing.angleAt(n, openness, rotation);
      return arcPath(this.cx(), this.cy(), this.radius(), Math.min(centerA, a), Math.max(centerA, a));
    }
    const a0 = rotation + openness / 2;
    const a1 = AuiValueRing.angleAt(n, openness, rotation);
    return arcPath(this.cx(), this.cy(), this.radius(), a0, a1);
  });

  protected readonly fgStroke = computed(() => this.fgColor());
  protected readonly bgStroke = computed(() => {
    const color = this.bgColor();
    return this.bgOpacity() >= 1 ? color : `color-mix(in srgb, ${color} ${Math.round(this.bgOpacity() * 100)}%, transparent)`;
  });
}

/**
 * Vertical fill strip (value indicator for sliders). Unipolar fills from
 * the bottom; bipolar fills from the center outward.
 */
@Component({
  selector: 'aui-value-strip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg:rect [attr.x]="bgX()" [attr.y]="bgY()" [attr.width]="w()" [attr.height]="bgH()" [attr.fill]="bgFill()" rx="3" />
    @if (fgH() > 0) {
      <svg:rect [attr.x]="fgX()" [attr.y]="fgY()" [attr.width]="w()" [attr.height]="fgH()" [attr.fill]="fgColor()" rx="3" />
    }
  `,
})
export class AuiValueStrip {
  readonly x = input(0);
  readonly y = input(0);
  readonly width = input(100);
  readonly height = input(100);
  readonly normalizedValue = input.required<number>();
  readonly bipolar = input(false);
  readonly fgColor = input('var(--aui-primary-color)');
  readonly bgOpacity = input(0.18);

  protected readonly w = computed(() => this.width());
  protected readonly bgX = computed(() => this.x());
  protected readonly bgY = computed(() => this.y());
  protected readonly bgH = computed(() => this.height());
  protected readonly bgFill = computed(() => `color-mix(in srgb, ${this.fgColor()} ${Math.round(this.bgOpacity() * 100)}%, transparent)`);
  protected readonly fgX = computed(() => this.x());

  protected readonly fgH = computed(() => {
    const n = clamp01(this.normalizedValue());
    return (this.bipolar() ? Math.abs(n - 0.5) * 2 : n) * this.height();
  });

  protected readonly fgY = computed(() => {
    const n = clamp01(this.normalizedValue());
    const h = this.height();
    if (this.bipolar()) {
      return n >= 0.5 ? this.y() + h / 2 - ((n - 0.5) * 2 * h) / 2 : this.y() + h / 2;
    }
    return this.y() + h - n * h;
  });
}

/** Sliding cursor rectangle for sliders (optionally image-backed). */
@Component({
  selector: 'aui-linear-cursor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (imageHref()) {
      <svg:image
        [attr.href]="imageHref()"
        [attr.x]="x()" [attr.y]="cursorY()"
        [attr.width]="width()" [attr.height]="height()"
        preserveAspectRatio="none"
      />
    } @else {
      <svg:rect
        [attr.x]="x()" [attr.y]="cursorY()"
        [attr.width]="width()" [attr.height]="height()"
        [attr.fill]="color()" [attr.rx]="roundness() * width() / 2"
        [attr.stroke]="'var(--aui-text-color)'" [attr.stroke-width]="strokeWidth()"
      />
    }
  `,
})
export class AuiLinearCursor {
  readonly x = input(0);
  readonly y = input(0);
  /** Travel length along the strip (vertical). */
  readonly length = input(100);
  readonly width = input(10);
  readonly height = input(14);
  /** 0..1 position along `length`. */
  readonly normalizedValue = input.required<number>();
  readonly color = input('var(--aui-primary-color)');
  readonly roundness = input(0.3);
  readonly strokeWidth = input(0);
  readonly imageHref = input('');
  readonly aspectRatio = input(0);

  protected readonly cursorY = computed(() => {
    const n = clamp01(this.normalizedValue());
    return this.y() + (1 - n) * (this.length() - this.height());
  });
}

/** Ring of tick marks (single-path optimization). */
@Component({
  selector: 'aui-tick-ring',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg:path [attr.d]="d()" fill="none" [attr.stroke]="color()" [attr.stroke-width]="thickness()" [attr.stroke-linecap]="linecap" />
  `,
})
export class AuiTickRing {
  readonly cx = input(50);
  readonly cy = input(50);
  readonly radius = input(42);
  readonly thickness = input(2);
  readonly count = input.required<number>();
  readonly openness = input(360);
  readonly rotation = input(90);
  readonly color = input('var(--aui-primary-color)');

  protected readonly linecap = 'round';

  protected readonly d = computed(() => {
    const n = Math.max(2, this.count());
    const start = this.rotation() - this.openness() / 2;
    let path = '';
    for (let i = 0; i < n; i++) {
      const a = (start + (i / (n - 1)) * this.openness()) * (Math.PI / 180);
      const [x1, y1] = polarPoint(this.cx(), this.cy(), this.radius() - 4, a * (180 / Math.PI));
      const [x2, y2] = polarPoint(this.cx(), this.cy(), this.radius() + 4, a * (180 / Math.PI));
      path += `M ${x1.toFixed(2)} ${y1.toFixed(2)} L ${x2.toFixed(2)} ${y2.toFixed(2)} `;
    }
    return path;
  });
}

/**
 * Radial/rotary image helpers. NOTE: these are exported as pure geometry
 * helpers rather than components — an Angular component host inside an
 * <svg> subtree lands in the SVG namespace, where custom elements swallow
 * their content. Inline the svg:g / svg:image markup shown in
 * `image-controls.ts` instead.
 */
export function rotaryTransform(
  normalized: number,
  openness: number,
  rotation: number,
  cx = 50,
  cy = 50,
): string {
  const n = clamp01(normalized);
  const angle = rotation + openness / 2 - n * openness;
  return `rotate(${angle} ${cx} ${cy})`;
}

/**
 * Film-strip sprite viewer: shows one frame of a vertical/horizontal
 * sprite sheet inside an `fw × fh` viewBox by shifting a nested image.
 */
@Component({
  selector: 'aui-filmstrip-image',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg [attr.viewBox]="viewBox()" preserveAspectRatio="none" class="w-full h-full block">
      <image
        [attr.href]="imageHref()"
        [attr.x]="imgX()"
        [attr.y]="imgY()"
        [attr.width]="imgW()"
        [attr.height]="imgH()"
        preserveAspectRatio="none"
      />
    </svg>
  `,
  styles: `
    :host {
      display: block;
    }
  `,
})
export class AuiFilmstripImage {
  readonly frameWidth = input.required<number>();
  readonly frameHeight = input.required<number>();
  readonly frameCount = input.required<number>();
  readonly imageHref = input.required<string>();
  readonly orientation = input<'vertical' | 'horizontal'>('vertical');
  readonly frameRotation = input(0);
  /** Invert the mapping (frame 0 = value 1). */
  readonly invertValue = input(false);
  /** 0..1 → frame. */
  readonly normalizedValue = input.required<number>();

  protected readonly frameIndex = computed(() => {
    const n = clamp01(this.normalizedValue());
    const v = this.invertValue() ? 1 - n : n;
    return Math.max(0, Math.min(this.frameCount() - 1, Math.round(v * (this.frameCount() - 1))));
  });

  protected readonly viewBox = computed(() => `0 0 ${this.frameWidth()} ${this.frameHeight()}`);
  protected readonly imgX = computed(() =>
    this.orientation() === 'horizontal' ? -this.frameIndex() * this.frameWidth() : 0,
  );
  protected readonly imgY = computed(() =>
    this.orientation() === 'vertical' ? -this.frameIndex() * this.frameHeight() : 0,
  );
  protected readonly imgW = computed(() =>
    this.orientation() === 'horizontal' ? this.frameWidth() * this.frameCount() : this.frameWidth(),
  );
  protected readonly imgH = computed(() =>
    this.orientation() === 'vertical' ? this.frameHeight() * this.frameCount() : this.frameHeight(),
  );
}

/** Stroke-dash reveal path (progress-style indicator). */
@Component({
  selector: 'aui-revealing-path',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg:path [attr.d]="d()" fill="none" [attr.stroke]="stroke()" [attr.stroke-width]="strokeWidth()" />
  `,
})
export class AuiRevealingPath {
  readonly d = input.required<string>();
  readonly normalizedValue = input.required<number>();
  readonly stroke = input('var(--aui-primary-color)');
  readonly strokeWidth = input(3);
  readonly resolution = input(100);
}
