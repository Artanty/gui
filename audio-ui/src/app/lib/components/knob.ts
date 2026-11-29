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
import { AuiValueRing } from '../primitives/svg-primitives';
import { cn } from '../utils';

/**
 * Rotary continuous control. Supports ad-hoc configuration
 * (`min`/`max`/`step`/…) or a {@link ContinuousParameterDef} via
 * `parameter`, drag/wheel/keyboard interaction, theming through
 * `--aui-primary-color`, and label modes.
 *
 * `[(value)]` for simple two-way binding; `(controlChange)` for the rich
 * {@link AudioControlEvent}.
 */
@Component({
  selector: 'aui-knob',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AuiValueRing],
  host: {
    '[class]': 'hostClass()',
    '[attr.role]': '"slider"',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.aria-valuemin]': 'effMin()',
    '[attr.aria-valuemax]': 'effMax()',
    '[attr.aria-valuenow]': 'renderValue()',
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
    <svg viewBox="0 0 100 100" class="block h-auto w-full overflow-visible">
      @if (variant() !== 'simplest') {
        <aui-value-ring
          [normalizedValue]="normalized()"
          [openness]="openness()"
          [rotation]="effRotation()"
          [bipolar]="effBipolar()"
          [fgColor]="color()"
          [thickness]="thickness() * 14 + 3"
        />
      }
      <g [attr.transform]="'rotate(' + pointerAngle() + ' 50 50)'">
        <line
          x1="50" y1="50" x2="50" [attr.y2]="50 - capRadius() + 6"
          [attr.stroke]="color()" stroke-width="4" stroke-linecap="round"
        />
      </g>
      <circle
        cx="50" cy="50" [attr.r]="capRadius()"
        [attr.fill]="color()" fill-opacity="0.12"
        [attr.stroke]="color()" stroke-width="1.5"
      />
      @if (variant() === 'iconCap') {
        <foreignObject x="30" y="30" width="40" height="40">
          <div class="flex h-full w-full items-center justify-center text-[24px]" [style.color]="color()">
            <ng-content />
          </div>
        </foreignObject>
      }
    </svg>
    @if (labelText()) {
      <div class="aui-label">{{ labelText() }}</div>
    }
  `,
  styles: `
    :host {
      display: inline-block;
      width: calc(var(--aui-unit) * var(--aui-mult, 1.5));
      outline: none;
      cursor: var(--aui-cursor, default);
    }
    :host:focus-visible svg {
      filter: var(--aui-highlight-filter);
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
export class AuiKnob {
  /** Current real value; two-way bindable. */
  readonly value = model(0.5);
  /** Rich event payload (value + normalized + midi quantization). */
  readonly controlChange = output<AudioControlEvent<number>>();

  // --- configuration: ad-hoc mode ---
  readonly min = input(0);
  readonly max = input(1);
  readonly step = input<number | undefined>(undefined);
  readonly scale = input<ScaleName>('linear');
  readonly bipolar = input(false);
  readonly defaultValue = input<number | undefined>(undefined);
  /** Overrides the ad-hoc configuration when provided. */
  readonly parameter = input<ContinuousParameterDef | undefined>(undefined);

  // --- visual config ---
  readonly label = input('');
  readonly variant = input<'abstract' | 'simplest' | 'plainCap' | 'iconCap'>('abstract');
  /** Normalized 0..1 → arc thickness 3..17. */
  readonly thickness = input(0.5);
  /** Degrees of travel (90 = 3/4 turn of information around the cap). */
  readonly openness = input(90);
  /** Extra rotation offset applied to the whole arc. */
  readonly rotation = input(0);
  readonly size = input<AuiSize>('normal');
  readonly displayMode = input<DisplayMode>('scaleToFit');
  readonly color = input('var(--aui-primary-color)');
  readonly valueAsLabel = input<ValueLabelMode>('labelOnly');
  readonly valueFormatter = input<ValueFormatter | undefined>(undefined);
  readonly disabled = input(false);

  // --- interaction config ---
  readonly interactionMode = input<InteractionMode>('both');
  readonly interactionDirection = input<InteractionDirection>('circular');
  readonly interactionSensitivity = input(DEFAULT_SENSITIVITY);

  protected readonly hostClass = computed(() =>
    cn('aui-control', `aui-size-${this.size()}`, this.disabled() && 'opacity-50'),
  );
  protected readonly effRotation = computed(() => 90 + this.rotation());

  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Uncontrolled render mirror so the control responds without a parent update. */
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

  protected readonly pointerAngle = computed(() =>
    AuiValueRing.angleAt(this.normalized(), this.openness(), this.effRotation()),
  );

  protected readonly capRadius = computed(() => 34 - this.thickness() * 6);

  protected readonly labelText = computed(() => {
    const mode = this.valueAsLabel();
    const label = this.label() || this.parameter()?.label || '';
    const formatted = this.formattedValue();
    if (mode === 'valueOnly') return formatted;
    if (mode === 'interactive') return formatted ? `${label} · ${formatted}` : label;
    return label;
  });

  protected readonly ariaLabel = computed(
    () => this.label() || this.parameter()?.label || 'audio control',
  );

  private readonly formatted = signal('');
  protected readonly formattedValue = computed(() => {
    const custom = this.valueFormatter();
    if (custom) return custom(this.renderValue());
    const unit = this.parameter()?.unit;
    const v = this.renderValue();
    const rounded = Math.abs(v) >= 100 ? Math.round(v) : Number(v.toFixed(2));
    return unit ? `${rounded} ${unit}` : `${rounded}`;
  });

  constructor() {
    // Clear the uncontrolled mirror when the parent drives a different value.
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
    const coarse = this.effStep() ? undefined : 0.02; // keyboard nudge
    switch (intent) {
      case 'inc':
        this.applyNormalized(clamp01(n + (coarse ?? 0.02)));
        break;
      case 'dec':
        this.applyNormalized(clamp01(n - (coarse ?? 0.02)));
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
    this.controlChange.emit({
      value: real,
      normalizedValue: realToNormalized(real, this.effMin(), this.effMax(), this.effScale()),
      midiValue: Math.round(realToNormalized(real, this.effMin(), this.effMax(), this.effScale()) * 127),
    });
  }
}
