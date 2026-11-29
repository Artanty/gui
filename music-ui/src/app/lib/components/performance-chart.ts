import { ChangeDetectionStrategy, Component, computed, input, model, viewChild } from '@angular/core';
import { ChartPoint } from '../models';

/**
 * Hand-rolled SVG performance chart (no chart library dependency) with
 * line/area and bar renderings, y-grid and hover-free axis labels.
 */
@Component({
  selector: 'mui-performance-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="w-full max-w-lg rounded-xl border bg-card p-5 shadow-sm">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-semibold">{{ title() }}</h3>
        <div class="flex gap-1 rounded-lg bg-muted p-0.5">
          <button
            type="button"
            class="seg"
            [class.active]="type() === 'area'"
            (click)="type.set('area')"
          >
            Line
          </button>
          <button
            type="button"
            class="seg"
            [class.active]="type() === 'bar'"
            (click)="type.set('bar')"
          >
            Bars
          </button>
        </div>
      </div>

      <svg [attr.viewBox]="'0 0 ' + W + ' ' + H" class="mt-4 w-full" role="img" [attr.aria-label]="title()">
        <defs>
          <linearGradient id="mui-area-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.35" />
            <stop offset="100%" stop-color="var(--primary)" stop-opacity="0" />
          </linearGradient>
        </defs>

        @for (g of gridLines(); track g.y) {
          <line x1="44" [attr.x2]="W - 12" [attr.y1]="g.y" [attr.y2]="g.y"
            stroke="var(--border)" stroke-width="1" />
          <text [attr.x]="40" [attr.y]="g.y + 3" text-anchor="end" class="fill-muted-foreground text-[9px]">
            {{ g.label }}
          </text>
        }

        @if (type() === 'area') {
          <path [attr.d]="areaPath()" fill="url(#mui-area-grad)" />
          <path [attr.d]="linePath()" fill="none" stroke="var(--primary)" stroke-width="2.5" stroke-linecap="round" />
          @for (p of pointsXY(); track p.i) {
            <circle
              [attr.cx]="p.x" [attr.cy]="p.y" r="3.5"
              fill="var(--card)" stroke="var(--primary)" stroke-width="2"
            >
              <title>{{ p.label }}: {{ points()[p.i].value }}</title>
            </circle>
          }
        } @else {
          @for (p of barsXY(); track p.i) {
            <rect
              [attr.x]="p.x" [attr.y]="p.y" [attr.width]="p.w" [attr.height]="p.h" rx="4"
              fill="var(--primary)" fill-opacity="0.85"
            >
              <title>{{ p.label }}: {{ points()[p.i].value }}</title>
            </rect>
          }
        }

        @for (p of xLabels(); track p.x) {
          <text [attr.x]="p.x" [attr.y]="H - 2" text-anchor="middle" class="fill-muted-foreground text-[9px]">
            {{ p.label }}
          </text>
        }
      </svg>
    </div>
  `,
  styles: `
    .seg {
      border-radius: 0.375rem;
      padding: 0.25rem 0.625rem;
      font-size: 0.6875rem;
      font-weight: 500;
      color: var(--muted-foreground);
      transition: all 0.15s ease;
    }
    .seg.active {
      background: var(--card);
      color: var(--foreground);
      box-shadow: 0 1px 2px oklch(0 0 0 / 0.12);
    }
  `,
})
export class MuiPerformanceChart {
  readonly points = input.required<ChartPoint[]>();
  readonly title = input('Performance');
  /** "area" = line + gradient fill, "bar" = vertical bars. */
  readonly type = model<'area' | 'bar'>('area');

  protected readonly W = 460;
  protected readonly H = 200;
  protected readonly PAD_L = 44;
  protected readonly PAD_T = 12;
  protected readonly PAD_B = 22;

  private readonly maxValue = computed(() => Math.max(...this.points().map((p) => p.value), 1));
  private readonly yMax = computed(() => {
    const raw = this.maxValue();
    const pow = Math.pow(10, Math.floor(Math.log10(raw)));
    return Math.ceil(raw / pow) * pow;
  });

  protected readonly gridLines = computed(() => {
    const yMax = this.yMax();
    const lines: { y: number; label: string }[] = [];
    const innerH = this.H - this.PAD_T - this.PAD_B;
    for (let i = 0; i <= 4; i++) {
      const value = (yMax / 4) * i;
      lines.push({
        y: this.H - this.PAD_B - (innerH * i) / 4,
        label: value >= 1000 ? `${value / 1000}k` : String(Math.round(value)),
      });
    }
    return lines;
  });

  private readonly plotW = computed(() => this.W - this.PAD_L - 12);

  protected readonly pointsXY = computed(() => {
    const pts = this.points();
    const yMax = this.yMax();
    const innerH = this.H - this.PAD_T - this.PAD_B;
    const w = this.plotW();
    return pts.map((p, i) => ({
      i,
      label: p.label,
      x: this.PAD_L + (i / Math.max(1, pts.length - 1)) * w,
      y: this.H - this.PAD_B - (p.value / yMax) * innerH,
    }));
  });

  protected readonly linePath = computed(() => {
    const pts = this.pointsXY();
    if (!pts.length) return '';
    return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  });

  protected readonly areaPath = computed(() => {
    const pts = this.pointsXY();
    if (!pts.length) return '';
    const line = this.linePath();
    const baseY = this.H - this.PAD_B;
    return `${line} L ${pts[pts.length - 1].x} ${baseY} L ${pts[0].x} ${baseY} Z`;
  });

  protected readonly barsXY = computed(() => {
    const pts = this.points();
    const yMax = this.yMax();
    const innerH = this.H - this.PAD_T - this.PAD_B;
    const w = this.plotW();
    const slot = w / pts.length;
    const bw = Math.min(28, slot * 0.6);
    return pts.map((p, i) => {
      const bh = Math.max(2, (p.value / yMax) * innerH);
      return {
        i,
        label: p.label,
        x: this.PAD_L + i * slot + (slot - bw) / 2,
        y: this.H - this.PAD_B - bh,
        w: bw,
        h: bh,
      };
    });
  });

  protected readonly xLabels = computed(() => {
    const pts = this.points();
    const step = Math.ceil(pts.length / 12);
    return this.pointsXY().filter((_, i) => i % step === 0).map((p) => ({ x: p.x, label: p.label }));
  });
}
