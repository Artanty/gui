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
import { AuiFilmstripImage } from '../primitives/svg-primitives';
import { cn } from '../utils';

/** Shared glue for frame-based controls: value ⇄ normalized ⇄ frame index. */
@Component({
  selector: 'aui-filmstrip-continuous',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AuiFilmstripImage],
  host: {
    '[class]': 'hostClass()',
    '[style.--aui-frame-ratio]': 'frameRatio()',
    '[attr.role]': '"slider"',
    '[attr.aria-label]': 'ariaLabel()',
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
    <aui-filmstrip-image
      class="block"
      [frameWidth]="frameWidth()"
      [frameHeight]="frameHeight()"
      [frameCount]="frameCount()"
      [imageHref]="imageHref()"
      [orientation]="orientation()"
      [invertValue]="invertValue()"
      [normalizedValue]="normalized()"
    />
    @if (label()) {
      <div class="aui-label">{{ label() }}</div>
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      flex-direction: column;
      width: calc(var(--aui-unit) * var(--aui-mult, 1.5) * var(--aui-frame-ratio, 1));
      height: calc(var(--aui-unit) * var(--aui-mult, 1.5));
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
export class AuiFilmstripContinuous {
  readonly value = model(0.5);
  readonly controlChange = output<AudioControlEvent<number>>();

  readonly frameWidth = input.required<number>();
  readonly frameHeight = input.required<number>();
  readonly frameCount = input.required<number>();
  readonly imageHref = input.required<string>();
  readonly orientation = input<'vertical' | 'horizontal'>('vertical');
  readonly invertValue = input(false);

  readonly min = input(0);
  readonly max = input(1);
  readonly step = input<number | undefined>(undefined);
  readonly scale = input<ScaleName>('linear');
  readonly bipolar = input(false);
  readonly parameter = input<ContinuousParameterDef | undefined>(undefined);
  readonly label = input('');
  readonly size = input<AuiSize>('normal');
  readonly interactionMode = input<InteractionMode>('both');
  readonly interactionDirection = input<InteractionDirection>('both');
  readonly interactionSensitivity = input(DEFAULT_SENSITIVITY);

  protected readonly hostClass = computed(() =>
    cn('aui-control', `aui-size-${this.size()}`),
  );

  /** Width/height ratio derived from the frame so sprites aren't distorted. */
  protected readonly frameRatio = computed(() =>
    this.orientation() === 'vertical'
      ? this.frameWidth() / this.frameHeight()
      : this.frameHeight() / this.frameWidth(),
  );

  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly internal = signal<number | null>(null);
  protected readonly renderValue = computed(() => this.internal() ?? this.value());

  protected readonly effMin = computed(() => this.parameter()?.min ?? this.min());
  protected readonly effMax = computed(() => this.parameter()?.max ?? this.max());
  protected readonly effStep = computed(() => this.parameter()?.step ?? this.step());
  protected readonly effScale = computed(() => this.parameter()?.scale ?? this.scale());

  protected readonly normalized = computed(() =>
    realToNormalized(this.renderValue(), this.effMin(), this.effMax(), this.effScale()),
  );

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

/** Discrete film-strip: one frame per option. */
@Component({
  selector: 'aui-filmstrip-discrete',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AuiFilmstripImage],
  host: {
    '[class]': 'hostClass()',
    '[style.width]': 'frameBox().w',
    '[style.height]': 'frameBox().h',
    '[attr.role]': '"button"',
    '[attr.aria-label]': 'label()',
    '[attr.tabindex]': '0',
    '(click)': 'cycle()',
    '(keydown)': 'onKeydown($event)',
  },
  template: `
    <aui-filmstrip-image
      class="block"
      [frameWidth]="frameWidth()"
      [frameHeight]="frameHeight()"
      [frameCount]="frames()"
      [imageHref]="imageHref()"
      [orientation]="orientation()"
      [normalizedValue]="normalized()"
    />
    @if (label()) {
      <div class="aui-label">{{ label() }}</div>
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      flex-direction: column;
      outline: none;
      cursor: pointer;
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
export class AuiFilmstripDiscrete {
  readonly value = model<string | number | undefined>(undefined);
  readonly controlChange = output<AudioControlEvent<string | number>>();

  readonly frameWidth = input.required<number>();
  readonly frameHeight = input.required<number>();
  readonly imageHref = input.required<string>();
  readonly orientation = input<'vertical' | 'horizontal'>('vertical');
  /** Defaults to frameCount when omitted. */
  readonly frameCount = input<number | undefined>(undefined);
  readonly options = input.required<readonly DiscreteOption[]>();
  readonly parameter = input<DiscreteParameterDef | undefined>(undefined);
  readonly label = input('');
  readonly size = input<AuiSize>('normal');

  protected readonly hostClass = computed(() => cn('aui-control', `aui-size-${this.size()}`));

  /** One-frame aspect ratio sizing for the host box. */
  protected readonly frameBox = computed(() => {
    const base = `calc(var(--aui-unit) * var(--aui-mult, 1.5))`;
    const vertical = this.orientation() === 'vertical';
    const ratio = vertical
      ? this.frameWidth() / this.frameHeight()
      : this.frameHeight() / this.frameWidth();
    return { w: vertical ? `calc(${base} * ${ratio})` : base, h: vertical ? base : `calc(${base} * ${ratio})` };
  });

  private readonly effOptions = computed(() => this.parameter()?.options ?? this.options());
  private readonly frames = computed(() => this.frameCount() ?? this.effOptions().length);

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
    const count = this.frames();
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
    this.controlChange.emit({ value: option.value, normalizedValue: index / Math.max(1, this.effOptions().length - 1) });
  }
}

/** Two-frame boolean film-strip (latch or momentary). */
@Component({
  selector: 'aui-filmstrip-boolean',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AuiFilmstripImage],
  host: {
    '[class]': 'hostClass()',
    '[style.width]': 'frameBox().w',
    '[style.height]': 'frameBox().h',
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
    <aui-filmstrip-image
      class="block"
      [frameWidth]="frameWidth()"
      [frameHeight]="frameHeight()"
      [frameCount]="2"
      [imageHref]="imageHref()"
      [orientation]="orientation()"
      [invertValue]="invertValue()"
      [normalizedValue]="renderValue() ? 1 : 0"
    />
    @if (label()) {
      <div class="aui-label">{{ label() }}</div>
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      flex-direction: column;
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
export class AuiFilmstripBoolean {
  readonly value = model(false);
  readonly controlChange = output<AudioControlEvent<boolean>>();

  readonly frameWidth = input.required<number>();
  readonly frameHeight = input.required<number>();
  readonly imageHref = input.required<string>();
  readonly orientation = input<'vertical' | 'horizontal'>('vertical');
  readonly invertValue = input(false);
  readonly latch = input(true);
  readonly label = input('');
  readonly size = input<AuiSize>('normal');

  protected readonly hostClass = computed(() => cn('aui-control', `aui-size-${this.size()}`));

  /** One-frame aspect ratio sizing for the host box. */
  protected readonly frameBox = computed(() => {
    const base = `calc(var(--aui-unit) * var(--aui-mult, 1.5))`;
    const vertical = this.orientation() === 'vertical';
    const ratio = vertical
      ? this.frameWidth() / this.frameHeight()
      : this.frameHeight() / this.frameWidth();
    return { w: vertical ? `calc(${base} * ${ratio})` : base, h: vertical ? base : `calc(${base} * ${ratio})` };
  });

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
