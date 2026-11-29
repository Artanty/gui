import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import {
  AuiSize,
  AudioControlEvent,
  ContinuousParameterDef,
  DisplayMode,
  InteractionDirection,
  InteractionMode,
  ScaleName,
  ValueLabelMode,
} from '../core/types';
import { ValueFormatter } from '../core/format';
import {
  clamp01,
  normalizedToReal,
  realToNormalized,
  snapToStep,
} from '../core/parameters';
import {
  ContinuousInteractionController,
  DEFAULT_SENSITIVITY,
  KeyboardIntent,
} from '../core/interaction';
import { cn } from '../utils';

/**
 * Continuous linear control, vertical (default) or horizontal. Variants:
 * `abstract` (strip + cursor), `trackless` (cursor only), `trackfull`
 * (solid track + fill), `stripless` (fill only).
 */
@Component({
  selector: 'aui-slider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': 'hostClass()',
    '[attr.role]': '"slider"',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.aria-valuemin]': 'effMin()',
    '[attr.aria-valuemax]': 'effMax()',
    '[attr.aria-valuenow]': 'renderValue()',
    '[attr.aria-orientation]': 'orientation()',
    '[attr.aria-disabled]': 'disabled()',
    '[attr.tabindex]': 'disabled() ? null : 0',
    '(pointerdown)': 'interaction.onPointerDown($event)',
    '(pointermove)': 'interaction.onPointerMove($event)',
    '(pointerup)': 'interaction.onPointerUp($event)',
    '(pointercancel)': 'interaction.onPointerUp($event)',
    '(wheel)': 'interaction.onWheel($event)',
    '(keydown)': 'interaction.onKeydown($event)',
    '(dblclick)': 'reset()',
  },
  template: `
    @if (orientation() === 'vertical') {
      <svg viewBox="0 0 100 200" class="block h-auto w-full">
        @if (variant() !== 'trackless') {
          <rect
            [attr.x]="stripX()" y="10" [attr.width]="stripW()" height="180" rx="4"
            [attr.fill]="color()" [attr.fill-opacity]="variant() === 'trackfull' ? 1 : 0.18"
          />
        }
        @if (variant() !== 'stripless') {
          <rect
            [attr.x]="fillX()" [attr.y]="fillY()" [attr.width]="fillW()" [attr.height]="fillH()"
            [attr.fill]="color()" [attr.rx]="fillW() / 2"
          />
        }
        <rect
          [attr.x]="cursorX()" [attr.y]="cursorY()"
          width="26" height="14" rx="5"
          [attr.fill]="color()" stroke="var(--aui-text-color)" stroke-width="1"
        />
      </svg>
    } @else {
      <svg viewBox="0 0 200 100" class="block h-auto w-full">
        @if (variant() !== 'trackless') {
          <rect
            x="10" [attr.y]="stripX()" width="180" [attr.height]="stripW()" rx="4"
            [attr.fill]="color()" [attr.fill-opacity]="variant() === 'trackfull' ? 1 : 0.18"
          />
        }
        @if (variant() !== 'stripless') {
          <rect
            [attr.x]="hFillX()" [attr.y]="hFillY()" [attr.width]="hFillW()" [attr.height]="hFillH()"
            [attr.fill]="color()" [attr.rx]="hFillH() / 2"
          />
        }
        <rect
          [attr.x]="hCursorX()" [attr.y]="hCursorY()"
          width="14" height="26" rx="5"
          [attr.fill]="color()" stroke="var(--aui-text-color)" stroke-width="1"
        />
      </svg>
    }
    @if (labelText()) {
      <div class="aui-label">{{ labelText() }}</div>
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      flex-direction: column;
      outline: none;
    }
    :host(.aui-size-xsmall) svg.vertical { }
    :host {
      cursor: var(--aui-cursor, default);
    }
    :host:focus-visible svg {
      filter: var(--aui-highlight-filter);
    }
    /* Vertical: 2:1 (narrow tall); horizontal: 1:2 (wide short). */
    :host svg:first-of-type {
      width: calc(var(--aui-unit) * var(--aui-mult, 1.5));
    }
    .aui-label {
      margin-top: 0.25rem;
      text-align: center;
      font-size: 10px;
      line-height: 1.2;
      color: var(--aui-text-color);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    svg {
      transition: filter var(--aui-highlight-transition) linear;
    }
  `,
})
export class AuiSlider {
  readonly value = model(0.5);
  readonly controlChange = output<AudioControlEvent<number>>();

  // --- configuration: ad-hoc mode ---
  readonly min = input(0);
  readonly max = input(1);
  readonly step = input<number | undefined>(undefined);
  readonly scale = input<ScaleName>('linear');
  readonly bipolar = input(false);
  readonly defaultValue = input<number | undefined>(undefined);
  readonly parameter = input<ContinuousParameterDef | undefined>(undefined);

  // --- visual config ---
  readonly label = input('');
  readonly orientation = input<'vertical' | 'horizontal'>('vertical');
  readonly variant = input<'abstract' | 'trackless' | 'trackfull' | 'stripless'>('abstract');
  /** Normalized 0..1 → strip thickness. */
  readonly thickness = input(0.4);
  readonly size = input<AuiSize>('normal');
  readonly displayMode = input<DisplayMode>('scaleToFit');
  readonly color = input('var(--aui-primary-color)');
  readonly valueAsLabel = input<ValueLabelMode>('labelOnly');
  readonly valueFormatter = input<ValueFormatter | undefined>(undefined);
  readonly disabled = input(false);

  readonly interactionMode = input<InteractionMode>('both');
  readonly interactionDirection = input<InteractionDirection>('both');
  readonly interactionSensitivity = input(DEFAULT_SENSITIVITY);

  protected readonly hostClass = computed(() =>
    cn('aui-control', `aui-size-${this.size()}`, this.disabled() && 'opacity-50'),
  );

  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly internal = signal<number | null>(null);
  protected readonly renderValue = computed(() => this.internal() ?? this.value());

  protected readonly effMin = computed(() => this.parameter()?.min ?? this.min());
  protected readonly effMax = computed(() => this.parameter()?.max ?? this.max());
  protected readonly effStep = computed(() => this.parameter()?.step ?? this.step());
  protected readonly effScale = computed(() => this.parameter()?.scale ?? this.scale());
  protected readonly effBipolar = computed(() => this.parameter()?.bipolar ?? this.bipolar());
  private readonly effDefault = computed(
    () => this.parameter()?.defaultValue ?? this.defaultValue() ?? this.value(),
  );

  protected readonly normalized = computed(() =>
    realToNormalized(this.renderValue(), this.effMin(), this.effMax(), this.effScale()),
  );

  protected readonly ariaLabel = computed(
    () => this.label() || this.parameter()?.label || 'audio control',
  );

  protected readonly labelText = computed(() => {
    const mode = this.valueAsLabel();
    const label = this.label() || this.parameter()?.label || '';
    if (mode === 'valueOnly') return this.formattedValue();
    if (mode === 'interactive') return `${label} · ${this.formattedValue()}`;
    return label;
  });

  private readonly formatted = signal('');
  protected readonly formattedValue = computed(() => {
    const custom = this.valueFormatter();
    if (custom) return custom(this.renderValue());
    const unit = this.parameter()?.unit;
    const v = this.renderValue();
    const rounded = Math.abs(v) >= 100 ? Math.round(v) : Number(v.toFixed(2));
    return unit ? `${rounded} ${unit}` : `${rounded}`;
  });

  // Vertical geometry: viewBox 100×200.
  protected readonly stripW = computed(() => Math.max(8, this.thickness() * 40));
  protected readonly stripX = computed(() => 50 - this.stripW() / 2);
  protected readonly fillW = computed(() => this.stripW());
  protected readonly fillX = computed(() => this.stripX());
  protected readonly fillH = computed(() => {
    const n = this.normalized();
    return (this.effBipolar() ? Math.abs(n - 0.5) * 2 : n) * 180;
  });
  protected readonly fillY = computed(() => {
    const n = this.normalized();
    if (this.effBipolar()) return n >= 0.5 ? 100 - this.fillH() : 100;
    return 190 - this.fillH();
  });
  protected readonly cursorY = computed(() => 10 + (1 - this.normalized()) * (180 - 14));
  protected readonly cursorX = computed(() => 50 - 13);

  // Horizontal geometry: viewBox 200×100.
  protected readonly hFillH = computed(() => this.stripW());
  protected readonly hFillY = computed(() => 50 - this.stripW() / 2);
  protected readonly hFillW = computed(() => {
    const n = this.normalized();
    return (this.effBipolar() ? Math.abs(n - 0.5) * 2 : n) * 180;
  });
  protected readonly hFillX = computed(() => {
    const n = this.normalized();
    if (this.effBipolar()) return n >= 0.5 ? 100 - this.hFillW() : 100;
    return 10;
  });
  protected readonly hCursorX = computed(() => 10 + this.normalized() * (180 - 14));
  protected readonly hCursorY = computed(() => 50 - 13);

  constructor() {
    effect(() => {
      const v = this.value();
      if (v !== this.lastEmitted) this.internal.set(null);
    });
    const host = this.elementRef.nativeElement;
    this.interaction = new ContinuousInteractionController(host, () => ({
      mode: this.interactionMode(),
      direction: this.interactionDirection(),
      sensitivity: this.interactionSensitivity(),
      disabled: this.disabled(),
      getNormalized: () => this.normalized(),
      onNormalizedChange: (n) => this.applyNormalized(n),
      onKeyboard: (intent) => this.applyKeyboard(intent),
      onReset: () => this.reset(),
    }));
  }

  private interaction!: ContinuousInteractionController;
  private lastEmitted: number | null = null;

  private applyNormalized(n: number): void {
    const real = snapToStep(
      normalizedToReal(n, this.effMin(), this.effMax(), this.effScale()),
      this.effMin(),
      this.effMax(),
      this.effStep(),
    );
    this.emitValue(real);
  }

  private applyKeyboard(intent: KeyboardIntent): void {
    const n = this.normalized();
    switch (intent) {
      case 'inc':
        this.applyNormalized(clamp01(n + 0.02));
        break;
      case 'dec':
        this.applyNormalized(clamp01(n - 0.02));
        break;
      case 'home':
        this.emitValue(this.effMin());
        break;
      case 'end':
        this.emitValue(this.effMax());
        break;
    }
  }

  protected reset(): void {
    if (this.disabled()) return;
    this.emitValue(this.effDefault());
  }

  private emitValue(real: number): void {
    this.lastEmitted = real;
    this.internal.set(real);
    this.value.set(real);
    const n = realToNormalized(real, this.effMin(), this.effMax(), this.effScale());
    this.controlChange.emit({ value: real, normalizedValue: n, midiValue: Math.round(n * 127) });
  }
}
