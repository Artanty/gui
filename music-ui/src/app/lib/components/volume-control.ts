import { ChangeDetectionStrategy, Component, computed, model } from '@angular/core';
import { MuiIcon } from './icons';

/**
 * Volume control with mute toggle. Two-way bind the value (0..1) and
 * `muted` with `[(value)]` / `[(muted)]`.
 */
@Component({
  selector: 'mui-volume-control',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MuiIcon],
  template: `
    <div class="flex w-full max-w-xs items-center gap-2.5 rounded-xl border bg-card px-3.5 py-2.5 shadow-sm">
      <button
        type="button"
        class="m-btn"
        [attr.aria-label]="effectiveMuted() ? 'Unmute' : 'Mute'"
        (click)="muted.set(!muted())"
      >
        <mui-icon [name]="iconName()" [size]="18" />
      </button>
      <input
        type="range"
        class="mui-range h-1.5 flex-1"
        min="0"
        max="1"
        step="0.01"
        [value]="effectiveValue()"
        [style.--mui-fill]="fillPct()"
        aria-label="Volume"
        (input)="onInput($event)"
      />
      <span class="w-9 text-right text-[11px] tabular-nums text-muted-foreground">{{ display() }}%</span>
    </div>
  `,
  styles: `
    .m-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 2rem;
      height: 2rem;
      border-radius: 9999px;
      color: var(--muted-foreground);
      transition: background-color 0.15s ease, color 0.15s ease;
    }
    .m-btn:hover {
      background: var(--accent);
      color: var(--foreground);
    }
  `,
})
export class MuiVolumeControl {
  /** 0..1, two-way bindable. */
  readonly value = model(0.8);
  readonly muted = model(false);

  protected readonly effectiveMuted = computed(() => this.muted() || this.value() === 0);
  protected readonly effectiveValue = computed(() => (this.effectiveMuted() ? 0 : this.value()));
  protected readonly iconName = computed(() => {
    const v = this.effectiveValue();
    if (this.effectiveMuted()) return 'mute' as const;
    if (v < 0.35) return 'volume-low' as const;
    return 'volume' as const;
  });
  protected readonly fillPct = computed(() => `${Math.round(this.effectiveValue() * 100)}%`);
  protected readonly display = computed(() => Math.round(this.effectiveValue() * 100));

  protected onInput(event: Event): void {
    this.value.set(Number((event.target as HTMLInputElement).value));
    this.muted.set(false);
  }
}
