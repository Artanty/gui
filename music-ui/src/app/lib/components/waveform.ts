import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { ThemeService } from '../theme.service';
import { cn, hashString, seededRandom } from '../utils';

/**
 * Audio waveform display with click-to-seek. Peaks are generated from
 * `seed` (stable per track) unless an explicit `peaks` array is provided.
 */
@Component({
  selector: 'mui-waveform',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <canvas
      #canvas
      class="w-full cursor-pointer rounded-lg"
      [style.height.px]="height()"
      [class]="customClass()"
      [attr.aria-label]="'Waveform seek bar'"
      role="slider"
      [attr.aria-valuemin]="0"
      [attr.aria-valuemax]="1"
      [attr.aria-valuenow]="progress().toFixed(2)"
      (click)="onClick($event)"
    ></canvas>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }
  `,
})
export class MuiWaveform {
  /** Explicit peaks (0..1 each); generated from `seed` when omitted. */
  readonly peaks = input<number[] | undefined>(undefined);
  readonly seed = input('waveform');
  /** Playback position as 0..1. */
  readonly progress = input(0);
  readonly height = input(64);
  readonly barCount = input(96);
  readonly customClass = input('');

  /** Emits the clicked position as 0..1. */
  readonly seek = output<number>();

  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly theme = inject(ThemeService, { optional: true });
  private readonly destroyRef = inject(DestroyRef);
  private resizeObserver: ResizeObserver | null = null;

  protected readonly cn = cn;

  private readonly generated = computed(() => {
    const rand = seededRandom(hashString(this.seed()) + 13);
    const bars: number[] = [];
    let level = 0.4;
    for (let i = 0; i < this.barCount(); i++) {
      level += (rand() - 0.5) * 0.35;
      // Gentle phrase envelope so the waveform breathes like real music.
      const phrase = 0.55 + 0.45 * Math.abs(Math.sin((i / this.barCount()) * Math.PI * 3));
      level = Math.min(0.95, Math.max(0.12, level));
      bars.push(level * phrase);
    }
    return bars;
  });

  private readonly peaksView = computed(() => this.peaks() ?? this.generated());

  constructor() {
    afterNextRender(() => {
      // Redraw when the element resizes (grid layout settles late).
      this.resizeObserver = new ResizeObserver(() => this.draw());
      this.resizeObserver.observe(this.canvasRef().nativeElement);
      this.draw();
    });
    // Redraw when progress, theme, or peaks change (signal-driven, zoneless-safe).
    effect(() => {
      this.progress();
      this.peaksView();
      this.height();
      this.theme?.mode();
      this.draw();
    });
    this.destroyRef.onDestroy(() => this.resizeObserver?.disconnect());
  }

  private draw(): void {
    if (!this.canvasRef()) return; // view not initialized yet
    const canvas = this.canvasRef().nativeElement;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const styles = getComputedStyle(document.documentElement);
    const played = styles.getPropertyValue('--primary').trim() || '#6200EA';
    const unplayed = styles.getPropertyValue('--muted-foreground').trim() || '#a1a1aa';

    const peaks = this.peaksView();
    const gap = 2 * dpr;
    const bw = (w - gap * (peaks.length - 1)) / peaks.length;
    const cut = this.progress() * peaks.length;
    ctx.lineCap = 'round';
    peaks.forEach((p, i) => {
      const bh = Math.max(2 * dpr, p * (h - 6 * dpr));
      const x = i * (bw + gap);
      const y = (h - bh) / 2;
      ctx.fillStyle = i < cut ? played : unplayed;
      ctx.globalAlpha = i < cut ? 1 : 0.45;
      ctx.beginPath();
      ctx.roundRect(x, y, bw, bh, bw / 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
  }

  protected onClick(event: MouseEvent): void {
    const rect = this.canvasRef().nativeElement.getBoundingClientRect();
    const fraction = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    this.seek.emit(fraction);
  }
}
