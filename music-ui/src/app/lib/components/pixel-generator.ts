import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  computed,
  input,
  model,
  signal,
} from '@angular/core';
import { MuiIcon } from './icons';

const DEFAULT_PALETTE = [
  'oklch(0.96 0.01 285)', // empty / background
  'oklch(0.45 0.22 285)',
  'oklch(0.6 0.2 330)',
  'oklch(0.62 0.2 45)',
  'oklch(0.58 0.18 155)',
  'oklch(0.55 0.18 200)',
  'oklch(0.92 0.05 285)',
  'oklch(0.25 0.05 285)',
];

/**
 * Pixel-art avatar generator for artists: paint cells, mirror horizontally,
 * randomize, clear and export a PNG. Two-way bind `grid` (palette index per
 * cell, 0 = empty).
 */
@Component({
  selector: 'mui-pixel-generator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MuiIcon],
  template: `
    <div class="w-full max-w-sm rounded-xl border bg-card p-5 shadow-sm">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-semibold">Pixel Avatar</h3>
        <div class="flex gap-1">
          @for (color of palette(); track $index; let i = $index) {
            @if (i > 0) {
              <button
                type="button"
                class="size-5 rounded-md border transition-transform"
                [class.scale-125]="currentColor() === i"
                [class.border-ring]="currentColor() === i"
                [style.background]="color"
                [attr.aria-label]="'Select color ' + i"
                (click)="currentColor.set(i)"
              ></button>
            }
          }
        </div>
      </div>

      <div
        class="mx-auto mt-4 grid aspect-square touch-none select-none rounded-lg border border-border p-1.5"
        [style.background]="palette()[0]"
        [style.grid-template-columns]="'repeat(' + gridSize() + ', 1fr)'"
        role="application"
        aria-label="Pixel art canvas"
      >
        @for (cell of grid(); track $index) {
          <div
            class="cursor-crosshair"
            [style.background]="cell === 0 ? 'transparent' : palette()[cell]"
            [style.border-radius]="cell === 0 ? '0' : '2px'"
            (pointerdown)="onDown($index)"
            (pointerenter)="onEnter($index)"
          ></div>
        }
      </div>

      <div class="mt-4 flex items-center justify-center gap-2">
        <button type="button" class="tool-btn" (click)="randomize()">
          <mui-icon name="shuffle" [size]="14" /> Randomize
        </button>
        <button type="button" class="tool-btn" (click)="clear()">
          <mui-icon name="close" [size]="14" /> Clear
        </button>
        <button
          type="button"
          class="tool-btn"
          [class.text-primary]="mirror()"
          [attr.aria-pressed]="mirror()"
          (click)="mirror.set(!mirror())"
        >
          ⇋ Mirror
        </button>
        <button type="button" class="tool-btn" (click)="download()">
          <mui-icon name="download" [size]="14" /> PNG
        </button>
      </div>
    </div>
  `,
  styles: `
    .tool-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      border-radius: 9999px;
      border: 1px solid var(--border);
      padding: 0.3125rem 0.75rem;
      font-size: 0.6875rem;
      font-weight: 500;
      color: var(--muted-foreground);
      transition: all 0.15s ease;
    }
    .tool-btn:hover {
      color: var(--foreground);
      border-color: var(--ring);
    }
  `,
})
export class MuiPixelGenerator {
  readonly gridSize = input(12);
  readonly palette = input<string[]>(DEFAULT_PALETTE);
  /** Palette index per cell; 0 = empty. Two-way bindable. */
  readonly grid = model<number[]>([]);
  readonly mirror = signal(true);

  protected readonly currentColor = signal(1);
  private painting = false;

  constructor() {
    if (!this.grid().length) this.grid.set(new Array(this.gridSize() * this.gridSize()).fill(0));
  }

  @HostListener('pointerup')
  onGlobalUp(): void {
    this.painting = false;
  }

  protected onDown(index: number): void {
    this.painting = true;
    this.paint(index);
  }

  protected onEnter(index: number): void {
    if (this.painting) this.paint(index);
  }

  private paint(index: number): void {
    const size = this.gridSize();
    const row = Math.floor(index / size);
    const col = index % size;
    const color = this.currentColor();
    const targets = this.mirror()
      ? [index, row * size + (size - 1 - col)]
      : [index];
    this.grid.update((grid) => {
      const next = [...grid];
      for (const t of targets) next[t] = color;
      return next;
    });
  }

  protected randomize(): void {
    const size = this.gridSize();
    const cells = size * size;
    const next = new Array<number>(cells).fill(0);
    // Symmetric blob: fill half the columns from a seeded pattern.
    for (let row = 0; row < size; row++) {
      for (let col = 0; col <= Math.floor(size / 2); col++) {
        const on = Math.random() < 0.42;
        const color = 1 + Math.floor(Math.random() * (this.palette().length - 1));
        const value = on ? color : 0;
        next[row * size + col] = value;
        next[row * size + (size - 1 - col)] = value;
      }
    }
    this.grid.set(next);
  }

  protected clear(): void {
    this.grid.set(new Array(this.gridSize() * this.gridSize()).fill(0));
  }

  protected download(): void {
    const size = this.gridSize();
    const cell = 24;
    const canvas = document.createElement('canvas');
    canvas.width = size * cell;
    canvas.height = size * cell;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    this.grid().forEach((value, index) => {
      if (value === 0) return;
      const row = Math.floor(index / size);
      const col = index % size;
      // oklch() is not supported by canvas fillStyle in all browsers; use a
      // mid-gray mapping via CSS color resolution instead.
      ctx.fillStyle = resolveCssColor(this.palette()[value]);
      ctx.fillRect(col * cell, row * cell, cell, cell);
    });
    const link = document.createElement('a');
    link.download = 'artist-avatar.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  }
}

/** Resolve a modern CSS color string to something canvas accepts. */
function resolveCssColor(color: string): string {
  const probe = document.createElement('canvas').getContext('2d');
  if (!probe) return '#000000';
  probe.fillStyle = '#000000';
  try {
    probe.fillStyle = color;
  } catch {
    /* keep black */
  }
  return probe.fillStyle as string;
}
