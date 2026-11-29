import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { AuiSize, AudioControlEvent, BooleanParameterDef } from '../core/types';
import { cn } from '../utils';

/**
 * Boolean control: `latch` (toggle on click) or momentary (held while
 * pressed). Keyboard: Space/Enter press-and-hold semantics.
 */
@Component({
  selector: 'aui-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
    '[attr.role]': '"button"',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.aria-pressed]': 'renderValue()',
    '[attr.aria-disabled]': 'disabled()',
    '[attr.tabindex]': 'disabled() ? null : 0',
    '(pointerdown)': 'onPointerDown($event)',
    '(pointerup)': 'onPointerUp($event)',
    '(pointercancel)': 'onPointerUp($event)',
    '(keydown)': 'onKeyDown($event)',
    '(keyup)': 'onKeyUp($event)',
    '(click)': 'onClick()',
  },
  template: `
    <svg viewBox="0 0 100 100" class="block h-auto w-full overflow-visible">
      <rect
        x="8" y="8" width="84" height="84" [attr.rx]="rectRadius()"
        [attr.fill]="renderValue() ? color() : 'transparent'"
        [attr.fill-opacity]="renderValue() ? 0.9 : 0.12"
        [attr.stroke]="color()" stroke-width="2"
        [attr.stroke-dasharray]="latch() ? 'none' : '6 4'"
        class="body"
      />
      @if (label() && showInlineLabel()) {
        <text
          x="50" y="50" text-anchor="middle" dominant-baseline="central"
          [attr.fill]="renderValue() ? 'white' : 'var(--aui-text-color)'"
          class="pointer-events-none text-[13px] font-semibold"
        >{{ label() }}</text>
      }
    </svg>
    @if (label() && !showInlineLabel()) {
      <div class="aui-label">{{ label() }}</div>
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      flex-direction: column;
      width: calc(var(--aui-unit) * var(--aui-mult, 1.5));
      outline: none;
      cursor: pointer;
    }
    :host:focus-visible .body {
      filter: var(--aui-highlight-filter);
    }
    .body {
      transition: fill-opacity var(--aui-highlight-transition) linear, filter var(--aui-highlight-transition) linear;
    }
    .aui-label {
      margin-top: 0.25rem;
      text-align: center;
      font-size: 10px;
      color: var(--aui-text-color);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  `,
})
export class AuiButton {
  readonly value = model(false);
  readonly controlChange = output<AudioControlEvent<boolean>>();

  /** true = toggle on click; false = momentary. */
  readonly latch = input(true);
  readonly label = input('');
  readonly size = input<AuiSize>('normal');
  /** 0..1 — 0 = sharp rect, 1 = circle. */
  readonly roundness = input(0.3);
  readonly color = input('var(--aui-primary-color)');
  readonly parameter = input<BooleanParameterDef | undefined>(undefined);
  readonly disabled = input(false);

  protected readonly hostClass = computed(() =>
    cn('aui-control', `aui-size-${this.size()}`, this.disabled() && 'opacity-50'),
  );
  protected readonly ariaLabel = computed(() => this.label() || this.parameter()?.label || 'audio button');
  protected readonly rectRadius = computed(() => this.roundness() * 42);
  /** Short labels (≤ 4 chars) render inside the body. */
  protected readonly showInlineLabel = computed(() => this.label().length <= 4);

  private readonly internal = signal<boolean | null>(null);
  protected readonly renderValue = computed(() => this.internal() ?? this.value());
  private lastEmitted: boolean | null = null;

  constructor() {
    effect(() => {
      const v = this.value();
      if (v !== this.lastEmitted) this.internal.set(null);
    });
  }

  protected onPointerDown(event: PointerEvent): void {
    if (this.disabled()) return;
    if (this.latch()) return;
    this.emitValue(true);
    try {
      (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    } catch {
      /* ignore */
    }
  }

  protected onPointerUp(event: PointerEvent): void {
    if (this.latch()) return;
    this.emitValue(false);
    try {
      (event.currentTarget as HTMLElement).releasePointerCapture(event.pointerId);
    } catch {
      /* ignore */
    }
  }

  protected onKeyDown(event: KeyboardEvent): void {
    if (this.disabled()) return;
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (!this.latch()) this.emitValue(true);
    }
  }

  protected onKeyUp(event: KeyboardEvent): void {
    if (this.disabled()) return;
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (!this.latch()) this.emitValue(false);
    }
  }

  /** Latch mode toggles on click (pointerup without drag). */
  protected onClick(): void {
    if (this.disabled() || !this.latch()) return;
    this.emitValue(!this.renderValue());
  }

  private emitValue(real: boolean): void {
    this.lastEmitted = real;
    this.internal.set(real);
    this.value.set(real);
    this.controlChange.emit({ value: real, normalizedValue: real ? 1 : 0, midiValue: real ? 127 : 0 });
  }
}
