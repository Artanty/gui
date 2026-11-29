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
  DiscreteOption,
  DiscreteParameterDef,
  InteractionDirection,
  InteractionMode,
  ScaleName,
} from '../core/types';
import {
  clamp01,
  normalizedToReal,
  optionIndex,
  realToNormalized,
  snapToStep,
} from '../core/parameters';
import {
  ContinuousInteractionController,
  DEFAULT_SENSITIVITY,
  KeyboardIntent,
} from '../core/interaction';
import { rotaryTransform } from '../primitives/svg-primitives';
import { cn } from '../utils';

/**
 * Single-image rotary continuous control: the image rotates around its
 * center across `openness` degrees (bipolar centers the sweep).
 */
@Component({
  selector: 'aui-image-knob',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  host: {
    '[class]': 'hostClass()',
    '[attr.role]': '"slider"',
    '[attr.aria-label]': 'label() || "audio control"',
    '[attr.aria-valuemin]': 'effMin()',
    '[attr.aria-valuemax]': 'effMax()',
    '[attr.aria-valuenow]': 'renderValue()',
    '[attr.tabindex]': '0',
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
      <g [attr.transform]="rotaryTransform(normalized(), openness(), sweepRotation())">
        <image
          [attr.href]="imageHref()"
          x="4" y="4" width="92" height="92"
          preserveAspectRatio="xMidYMid meet"
        />
      </g>
    </svg>
    @if (label()) {
      <div class="aui-label">{{ label() }}</div>
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      flex-direction: column;
      width: calc(var(--aui-unit) * var(--aui-mult, 1.5));
      outline: none;
      cursor: var(--aui-cursor, default);
    }
    :host:focus-visible {
      filter: var(--aui-highlight-filter);
    }
    .aui-label {
      margin-top: 0.25rem;
      text-align: center;
      font-size: 10px;
      color: var(--aui-text-color);
    }
  `,
})
export class AuiImageKnob {
  readonly value = model(0.5);
  readonly controlChange = output<AudioControlEvent<number>>();

  readonly imageHref = input.required<string>();
  readonly min = input(0);
  readonly max = input(1);
  readonly step = input<number | undefined>(undefined);
  readonly scale = input<ScaleName>('linear');
  readonly bipolar = input(false);
  readonly openness = input(270);
  readonly rotation = input(0);
  readonly parameter = input<ContinuousParameterDef | undefined>(undefined);
  readonly label = input('');
  readonly size = input<AuiSize>('normal');
  readonly interactionMode = input<InteractionMode>('both');
  readonly interactionDirection = input<InteractionDirection>('circular');
  readonly interactionSensitivity = input(DEFAULT_SENSITIVITY);

  protected readonly hostClass = computed(() => cn('aui-control', `aui-size-${this.size()}`));
  protected readonly rotaryTransform = rotaryTransform;

  /** Bipolar sweeps start at the center instead of the arc start. */
  protected readonly sweepRotation = computed(() => 90 + this.rotation());

  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly internal = signal<number | null>(null);
  protected readonly renderValue = computed(() => this.internal() ?? this.value());

  protected readonly effMin = computed(() => this.parameter()?.min ?? this.min());
  protected readonly effMax = computed(() => this.parameter()?.max ?? this.max());
  protected readonly effStep = computed(() => this.parameter()?.step ?? this.step());
  protected readonly effScale = computed(() => this.parameter()?.scale ?? this.scale());
  private readonly effBipolar = computed(() => this.parameter()?.bipolar ?? this.bipolar());

  protected readonly normalized = computed(() => {
    const n = realToNormalized(this.renderValue(), this.effMin(), this.effMax(), this.effScale());
    // Map unipolar travel onto the bipolar sweep so the image centers at rest.
    if (this.effBipolar()) return n;
    return n;
  });

  protected readonly ariaLabel = computed(() => this.label() || this.parameter()?.label || 'audio control');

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
      disabled: false,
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
      case 'inc': this.applyNormalized(clamp01(n + 0.02)); break;
      case 'dec': this.applyNormalized(clamp01(n - 0.02)); break;
      case 'home': this.emitValue(this.effMin()); break;
      case 'end': this.emitValue(this.effMax()); break;
    }
  }

  protected reset(): void {
    this.emitValue(this.parameter()?.defaultValue ?? this.value());
  }

  private emitValue(real: number): void {
    this.lastEmitted = real;
    this.internal.set(real);
    this.value.set(real);
    const n = realToNormalized(real, this.effMin(), this.effMax(), this.effScale());
    this.controlChange.emit({ value: real, normalizedValue: n, midiValue: Math.round(n * 127) });
  }
}

/** Discrete rotary switch over a single rotating image. */
@Component({
  selector: 'aui-image-rotary-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  host: {
    '[class]': 'hostClass()',
    '[attr.role]': '"button"',
    '[attr.aria-label]': 'label()',
    '[attr.tabindex]': '0',
    '(click)': 'cycle()',
    '(keydown)': 'onKeydown($event)',
  },
  template: `
    <svg viewBox="0 0 100 100" class="block h-auto w-full overflow-visible">
      <g [attr.transform]="rotaryTransform(normalized(), openness(), 90 + rotation())">
        <image
          [attr.href]="imageHref()"
          x="4" y="4" width="92" height="92"
          preserveAspectRatio="xMidYMid meet"
        />
      </g>
    </svg>
    @if (label()) {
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
    .aui-label {
      margin-top: 0.25rem;
      text-align: center;
      font-size: 10px;
      color: var(--aui-text-color);
    }
  `,
})
export class AuiImageRotarySwitch {
  readonly value = model<string | number | undefined>(undefined);
  readonly controlChange = output<AudioControlEvent<string | number>>();

  readonly imageHref = input.required<string>();
  readonly options = input.required<readonly DiscreteOption[]>();
  readonly parameter = input<DiscreteParameterDef | undefined>(undefined);
  readonly openness = input(270);
  readonly rotation = input(0);
  readonly label = input('');
  readonly size = input<AuiSize>('normal');

  protected readonly hostClass = computed(() => cn('aui-control', `aui-size-${this.size()}`));
  protected readonly rotaryTransform = rotaryTransform;

  private readonly effOptions = computed(() => this.parameter()?.options ?? this.options());
  private readonly internal = signal<string | number | null>(null);
  private lastEmitted: string | number | null = null;

  protected readonly currentValue = computed(() => {
    const v = this.internal() ?? this.value();
    if (v !== undefined && v !== null) return v;
    return this.effOptions()[0]?.value;
  });

  protected readonly currentIndex = computed(() =>
    optionIndex(this.effOptions(), this.currentValue()!),
  );

  protected readonly normalized = computed(() => {
    const count = this.effOptions().length;
    return count <= 1 ? 0 : this.currentIndex() / (count - 1);
  });

  constructor() {
    effect(() => {
      const v = this.value();
      if (v !== undefined && v !== null && v !== this.lastEmitted) this.internal.set(null);
    });
  }

  protected cycle(): void {
    const count = this.effOptions().length;
    this.emitIndex((this.currentIndex() + 1) % count);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const count = this.effOptions().length;
    switch (event.key) {
      case ' ':
      case 'Enter':
        event.preventDefault();
        this.cycle();
        break;
      case 'ArrowUp':
      case 'ArrowRight':
        event.preventDefault();
        this.emitIndex(Math.min(count - 1, this.currentIndex() + 1));
        break;
      case 'ArrowDown':
      case 'ArrowLeft':
        event.preventDefault();
        this.emitIndex(Math.max(0, this.currentIndex() - 1));
        break;
    }
  }

  private emitIndex(index: number): void {
    const option = this.effOptions()[index];
    if (!option) return;
    this.lastEmitted = option.value;
    this.internal.set(option.value);
    this.value.set(option.value);
    this.controlChange.emit({
      value: option.value,
      normalizedValue: index / Math.max(1, this.effOptions().length - 1),
    });
  }
}

/** Two-image boolean control: immediate image swap. */
@Component({
  selector: 'aui-image-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [],
  host: {
    '[class]': 'hostClass()',
    '[attr.role]': '"button"',
    '[attr.aria-label]': 'label()',
    '[attr.aria-pressed]': 'renderValue()',
    '[attr.tabindex]': '0',
    '(pointerdown)': 'onPointerDown()',
    '(pointerup)': 'onPointerUp()',
    '(pointercancel)': 'onPointerUp()',
    '(keydown)': 'onKeydown($event)',
    '(keyup)': 'onKeyUp($event)',
    '(click)': 'onClick()',
  },
  template: `
    <svg viewBox="0 0 100 100" class="block h-auto w-full overflow-visible">
      @if (renderValue()) {
        <image
          [attr.href]="imageHrefTrue()"
          x="2" y="2" width="96" height="96"
          preserveAspectRatio="xMidYMid meet"
        />
      } @else {
        <image
          [attr.href]="imageHrefFalse()"
          x="2" y="2" width="96" height="96"
          preserveAspectRatio="xMidYMid meet"
        />
      }
    </svg>
    @if (label()) {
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
    .aui-label {
      margin-top: 0.25rem;
      text-align: center;
      font-size: 10px;
      color: var(--aui-text-color);
    }
  `,
})
export class AuiImageSwitch {
  readonly value = model(false);
  readonly controlChange = output<AudioControlEvent<boolean>>();

  readonly imageHrefFalse = input.required<string>();
  readonly imageHrefTrue = input.required<string>();
  readonly latch = input(true);
  readonly label = input('');
  readonly size = input<AuiSize>('normal');

  protected readonly hostClass = computed(() => cn('aui-control', `aui-size-${this.size()}`));

  private readonly internal = signal<boolean | null>(null);
  protected readonly renderValue = computed(() => this.internal() ?? this.value());
  private lastEmitted: boolean | null = null;

  constructor() {
    effect(() => {
      const v = this.value();
      if (v !== this.lastEmitted) this.internal.set(null);
    });
  }

  protected onPointerDown(): void {
    if (!this.latch()) this.emitValue(true);
  }

  protected onPointerUp(): void {
    if (!this.latch()) this.emitValue(false);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (!this.latch()) this.emitValue(true);
    }
  }

  protected onKeyUp(event: KeyboardEvent): void {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      if (!this.latch()) this.emitValue(false);
    }
  }

  protected onClick(): void {
    if (this.latch()) this.emitValue(!this.renderValue());
  }

  private emitValue(real: boolean): void {
    this.lastEmitted = real;
    this.internal.set(real);
    this.value.set(real);
    this.controlChange.emit({ value: real, normalizedValue: real ? 1 : 0 });
  }
}
