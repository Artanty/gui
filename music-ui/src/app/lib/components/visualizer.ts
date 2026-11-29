import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  effect,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { cn, seededRandom } from '../utils';

export type VisualizerMode = 'bar' | 'circle' | 'wave';

const DEFAULT_PALETTE = ['#6200EA', '#00C853', '#FF3D00'];

/**
 * Real-time audio visualizer on a canvas. Feed a Web Audio `AnalyserNode`
 * for live data, or leave it unset to render an organic synthetic spectrum
 * (deterministic per seed, so it looks alive but stable).
 */
@Component({
  selector: 'mui-visualizer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <canvas
      #canvas
      class="w-full rounded-xl border bg-card"
      [style.height.px]="height()"
      [attr.aria-label]="'Audio visualizer, ' + mode() + ' mode'"
      role="img"
    ></canvas>
  `,
  styles: `
    :host {
      display: block;
      width: 100%;
    }
  `,
})
export class MuiVisualizer {
  readonly mode = input<VisualizerMode>('bar');
  /** Whether to animate (usually bound to isPlaying). */
  readonly isActive = input(true);
  readonly height = input(200);
  readonly colorPalette = input<string[]>(DEFAULT_PALETTE);
  /** Optional live source: a Web Audio AnalyserNode. */
  readonly analyser = input<AnalyserNode | null>(null);
  readonly seed = input('visualizer');
  readonly customClass = input('');

  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly destroyRef = inject(DestroyRef);
  private raf = 0;
  private frame = 0;
  private data: Uint8Array<ArrayBuffer> | null = null;

  constructor() {
    afterNextRender(() => {
      this.resizeCanvas();
      this.startLoop();
    });
    this.destroyRef.onDestroy(() => cancelAnimationFrame(this.raf));
    effect(() => {
      // Restart cleanly when toggled; redraw one static frame when paused.
      if (this.isActive()) this.startLoop();
      else this.drawOnce();
    });
  }

  private resizeCanvas(): void {
    const canvas = this.canvasRef().nativeElement;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
  }

  private startLoop(): void {
    cancelAnimationFrame(this.raf);
    const loop = () => {
      this.draw();
      this.frame++;
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  private drawOnce(): void {
    cancelAnimationFrame(this.raf);
    this.draw();
  }

  private draw(): void {
    const canvas = this.canvasRef().nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const { width: w, height: h } = canvas;
    ctx.clearRect(0, 0, w, h);
    const palette = this.colorPalette().length ? this.colorPalette() : DEFAULT_PALETTE;
    const analyser = this.analyser();
    const bands = analyser ? Math.min(64, analyser.frequencyBinCount) : 48;
    const values = this.sampleValues(analyser, bands);

    ctx.globalAlpha = this.isActive() ? 1 : 0.45;
    if (this.mode() === 'bar') this.drawBars(ctx, w, h, values, palette);
    else if (this.mode() === 'circle') this.drawCircle(ctx, w, h, values, palette);
    else this.drawWave(ctx, w, h, values, palette);
    ctx.globalAlpha = 1;
  }

  private sampleValues(analyser: AnalyserNode | null, bands: number): number[] {
    if (analyser) {
      if (!this.data || this.data.length !== analyser.frequencyBinCount) {
        this.data = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
      }
      analyser.getByteFrequencyData(this.data);
      const out: number[] = [];
      const step = Math.floor(this.data.length / bands) || 1;
      for (let i = 0; i < bands; i++) out.push(this.data[i * step] / 255);
      return out;
    }
    // Synthetic spectrum: layered sines + seeded jitter, breathing over time.
    const rand = seededRandom(this.seed().length + 7);
    const offsets = Array.from({ length: bands }, () => rand() * Math.PI * 2);
    const t = this.frame * 0.035;
    return offsets.map((phase, i) => {
      const base =
        0.25 +
        0.28 * Math.abs(Math.sin(t * 0.9 + phase)) +
        0.2 * Math.abs(Math.sin(t * 2.1 + i * 0.35));
      const decay = 1 - (i / bands) * 0.55;
      return Math.max(0.04, Math.min(1, base * decay));
    });
  }

  private drawBars(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    values: number[],
    palette: string[],
  ): void {
    const gap = 3;
    const bw = (w - gap * (values.length - 1)) / values.length;
    values.forEach((v, i) => {
      const bh = Math.max(2, v * (h - 16));
      ctx.fillStyle = palette[Math.floor((i / values.length) * palette.length)];
      ctx.beginPath();
      ctx.roundRect(i * (bw + gap), h - 8 - bh, bw, bh, 3);
      ctx.fill();
    });
  }

  private drawCircle(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    values: number[],
    palette: string[],
  ): void {
    const cx = w / 2;
    const cy = h / 2;
    const inner = Math.min(w, h) * 0.18;
    const maxLen = Math.min(w, h) * 0.3;
    values.forEach((v, i) => {
      const angle = (i / values.length) * Math.PI * 2 - Math.PI / 2;
      const len = inner + v * maxLen;
      ctx.strokeStyle = palette[Math.floor((i / values.length) * palette.length)];
      ctx.lineWidth = Math.max(2, (Math.min(w, h) * 0.6) / values.length - 2);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
      ctx.lineTo(cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
      ctx.stroke();
    });
  }

  private drawWave(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    values: number[],
    palette: string[],
  ): void {
    const gradient = ctx.createLinearGradient(0, 0, w, 0);
    palette.forEach((c, i) => gradient.addColorStop(i / Math.max(1, palette.length - 1), c));
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const mid = h / 2;
    values.forEach((v, i) => {
      const x = (i / (values.length - 1)) * w;
      const y = mid + Math.sin(i * 0.55 + this.frame * 0.08) * v * (h * 0.38);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
  }
}
