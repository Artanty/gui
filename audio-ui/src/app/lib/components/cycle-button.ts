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
import {
  AuiSize,
  AudioControlEvent,
  DiscreteOption,
  DiscreteParameterDef,
  ValueLabelMode,
} from '../core/types';
import { optionIndex } from '../core/parameters';
import { AuiTickRing } from '../primitives/svg-primitives';
import { cn } from '../utils';

/**
 * Discrete rotary selector: click / Space / Enter cycle forward (wrap),
 * arrow keys step without wrap. Visuals: value arc segment + ring of
 * ticks, one per option.
 */
@Component({
  selector: 'aui-cycle-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AuiTickRing],
  host: {
    '[class]': 'hostClass()',
    '[attr.role]': '"button"',
    '[attr.aria-label]': 'ariaLabel()',
    '[attr.aria-disabled]': 'disabled()',
    '[attr.tabindex]': 'disabled() ? null : 0',
    '(click)': 'cycle()',
    '(keydown)': 'onKeydown($event)',
  },
  template: `
    <svg viewBox="0 0 100 100" class="block h-auto w-full overflow-visible">
      <aui-tick-ring
        [count]="options().length"
        [openness]="openness()"
        [rotation]="effRotation()"
        [radius]="40"
        [color]="color()"
      />
      <path [attr.d]="valueTick()" fill="none" [attr.stroke]="color()" stroke-width="5" stroke-linecap="round" />
      <circle
        cx="50" cy="50" r="28"
        [attr.fill]="color()" fill-opacity="0.12"
        [attr.stroke]="color()" stroke-width="1.5"
      />
      <text
        x="50" y="50" text-anchor="middle" dominant-baseline="central"
        [attr.fill]="'var(--aui-text-color)'"
        class="pointer-events-none text-[12px] font-semibold"
      >{{ currentLabel() }}</text>
    </svg>
    @if (labelText()) {
      <div class="aui-label">{{ labelText() }}</div>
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
    :host:focus-visible svg {
      filter: var(--aui-highlight-filter);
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
export class AuiCycleButton {
  readonly value = model<string | number | undefined>(undefined);
  readonly controlChange = output<AudioControlEvent<string | number>>();

  readonly options = input.required<readonly DiscreteOption[]>();
  readonly label = input('');
  readonly parameter = input<DiscreteParameterDef | undefined>(undefined);
  readonly openness = input(90);
  readonly rotation = input(0);
  readonly size = input<AuiSize>('normal');
  readonly valueAsLabel = input<ValueLabelMode>('labelOnly');
  readonly color = input('var(--aui-primary-color)');
  readonly disabled = input(false);

  protected readonly hostClass = computed(() =>
    cn('aui-control', `aui-size-${this.size()}`, this.disabled() && 'opacity-50'),
  );
  protected readonly effRotation = computed(() => 90 + this.rotation());
  protected readonly ariaLabel = computed(() => this.label() || this.parameter()?.label || 'cycle button');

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

  protected readonly currentLabel = computed(() => {
    const option = this.effOptions()[this.currentIndex()];
    return option?.label ?? String(option?.value ?? '');
  });

  protected readonly labelText = computed(() => {
    if (this.valueAsLabel() === 'valueOnly') return this.currentLabel();
    const label = this.label() || this.parameter()?.label || '';
    if (this.valueAsLabel() === 'interactive') return `${label} · ${this.currentLabel()}`;
    return label;
  });

  /** Highlight tick for the current option (maps value arc position). */
  protected readonly valueTick = computed(() => {
    const n = this.effOptions().length <= 1
      ? 0
      : this.currentIndex() / (this.effOptions().length - 1);
    const angle = 90 + this.openness() / 2 - n * this.openness();
    const a = (angle * Math.PI) / 180;
    const r1 = 34;
    const r2 = 46;
    const x1 = 50 + Math.cos(a) * r1;
    const y1 = 50 + Math.sin(a) * r1;
    const x2 = 50 + Math.cos(a) * r2;
    const y2 = 50 + Math.sin(a) * r2;
    return `M ${x1.toFixed(2)} ${y1.toFixed(2)} L ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  });

  constructor() {
    effect(() => {
      const v = this.value();
      if (v !== undefined && v !== null && v !== this.lastEmitted) this.internal.set(null);
    });
  }

  /** Forward with wrap-around (click / Space / Enter). */
  protected cycle(): void {
    if (this.disabled()) return;
    const count = this.effOptions().length;
    this.emitIndex((this.currentIndex() + 1) % count);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (this.disabled()) return;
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
    const normalized = this.effOptions().length <= 1
      ? 0
      : index / (this.effOptions().length - 1);
    this.controlChange.emit({
      value: option.value,
      normalizedValue: normalized,
      midiValue: option.midiValue ?? Math.round(normalized * 127),
    });
  }
}
