import { ChangeDetectionStrategy, Component, computed, model, output } from '@angular/core';
import { MuiIcon } from './icons';

const BAND_LABELS = ['31', '62', '125', '250', '500', '1k', '2k', '4k', '8k', '16k'] as const;

type PresetName = 'Flat' | 'Bass Boost' | 'Vocal' | 'Treble' | 'Electronic';

const PRESETS: Record<PresetName, number[]> = {
  Flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  'Bass Boost': [8, 7, 5, 2, 0, 0, 0, 0, 1, 2],
  Vocal: [-2, -1, 0, 2, 4, 4, 3, 1, 0, -1],
  Treble: [0, 0, 0, 0, 1, 2, 4, 6, 7, 8],
  Electronic: [6, 5, 2, 0, -2, 2, 1, 2, 5, 6],
};

/**
 * 10-band graphic equalizer (dB -12..+12) with presets, auto-equalize and
 * save-preset hooks. Two-way bind `gains` (array of 10 dB values).
 */
@Component({
  selector: 'mui-equalizer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MuiIcon],
  template: `
    <div class="w-full max-w-md rounded-xl border bg-card p-5 shadow-sm">
      <div class="flex items-center justify-between">
        <h3 class="text-sm font-semibold">Equalizer</h3>
        <span class="text-xs text-muted-foreground">±12 dB</span>
      </div>

      <div class="mt-4 flex justify-between gap-1.5">
        @for (band of bands; track band.label; let i = $index) {
          <div class="flex flex-1 flex-col items-center gap-1.5">
            <span class="text-[10px] tabular-nums text-muted-foreground">
              {{ gains()[i] > 0 ? '+' : '' }}{{ gains()[i] }}
            </span>
            <input
              type="range"
              class="mui-range vertical"
              min="-12"
              max="12"
              step="1"
              [value]="gains()[i]"
              [style.background]="fillStyle(i)"
              [attr.aria-label]="band.label + ' Hz gain'"
              (input)="setGain(i, $event)"
            />
            <span class="text-[10px] text-muted-foreground">{{ band.label }}</span>
          </div>
        }
      </div>

      <div class="mt-5 flex flex-wrap items-center gap-2">
        @for (name of presetNames; track name) {
          <button
            type="button"
            class="chip"
            [class.active]="activePreset() === name"
            (click)="applyPreset(name)"
          >
            {{ name }}
          </button>
        }
        <button type="button" class="chip ml-auto" (click)="autoEqualize.emit()">
          <mui-icon name="shuffle" [size]="13" /> Auto-Equalize
        </button>
        <button type="button" class="chip" (click)="savePreset.emit(gains())">
          Save Preset
        </button>
      </div>
    </div>
  `,
  styles: `
    .chip {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      border-radius: 9999px;
      border: 1px solid var(--border);
      background: var(--card);
      color: var(--muted-foreground);
      padding: 0.3125rem 0.75rem;
      font-size: 0.75rem;
      font-weight: 500;
      transition: all 0.15s ease;
    }
    .chip:hover {
      color: var(--foreground);
      border-color: var(--ring);
    }
    .chip.active {
      background: var(--primary);
      border-color: var(--primary);
      color: var(--primary-foreground);
    }
    input.vertical::-webkit-slider-thumb {
      width: 12px;
      height: 12px;
    }
    input.vertical::-moz-range-thumb {
      width: 12px;
      height: 12px;
    }
  `,
})
export class MuiEqualizer {
  /** 10 dB values (-12..+12), two-way bindable. */
  readonly gains = model<number[]>(PRESETS.Flat);
  readonly preset = model<string>('Flat');

  readonly autoEqualize = output<void>();
  /** Emits the current gains when the user saves. */
  readonly savePreset = output<number[]>();

  protected readonly bands = BAND_LABELS.map((label) => ({ label }));
  protected readonly presetNames: readonly PresetName[] = Object.keys(PRESETS) as PresetName[];
  protected readonly activePreset = computed(() => this.preset());

  protected fillStyle(index: number): string {
    // Map -12..12 to 0..100% from the bottom of the vertical track.
    const pct = ((this.gains()[index] + 12) / 24) * 100;
    return `linear-gradient(to top, var(--primary) ${pct}%, var(--muted) ${pct}%)`;
  }

  protected setGain(index: number, event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    this.gains.update((gains) => gains.map((g, i) => (i === index ? value : g)));
    this.preset.set('Custom');
  }

  protected applyPreset(name: PresetName): void {
    this.gains.set([...PRESETS[name]]);
    this.preset.set(name);
  }
}
