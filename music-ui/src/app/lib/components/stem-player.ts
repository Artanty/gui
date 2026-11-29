import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { Stem, Track } from '../models';
import { MuiIcon } from './icons';
import { MuiCoverArt } from './cover-art';
import { formatTime } from '../utils';

/**
 * Multi-stem player (drums/bass/vocals/synths...) with per-stem gain and
 * mute. Two-way bind `stems` so the parent can persist mixer state.
 */
@Component({
  selector: 'mui-stem-player',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MuiIcon, MuiCoverArt],
  template: `
    <div class="w-full max-w-sm rounded-xl border bg-card p-5 shadow-sm">
      <div class="flex items-center gap-3">
        <mui-cover-art [seed]="track().title" [size]="56" />
        <div class="min-w-0 flex-1">
          <h3 class="truncate text-base font-bold">{{ track().title }}</h3>
          <p class="truncate text-xs text-muted-foreground">{{ track().artist }}</p>
        </div>
        <button
          type="button"
          class="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105 active:scale-95"
          [attr.aria-label]="isPlaying() ? 'Pause' : 'Play'"
          (click)="playPause.emit()"
        >
          <mui-icon [name]="isPlaying() ? 'pause' : 'play'" [size]="18" />
        </button>
      </div>

      <div class="mt-3 flex items-center gap-2">
        <span class="text-[11px] tabular-nums text-muted-foreground">{{ elapsed() }}</span>
        <input
          type="range"
          class="mui-range h-1.5 flex-1"
          min="0"
          [max]="track().duration"
          step="0.1"
          [value]="position()"
          [style.--mui-fill]="fillPct()"
          aria-label="Playback position"
          (input)="onSeek($event)"
        />
        <span class="text-[11px] tabular-nums text-muted-foreground">{{ total() }}</span>
      </div>

      <h4 class="mt-5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Individual Stems
      </h4>
      <div class="mt-2 space-y-2.5">
        @for (stem of stems(); track stem.id) {
          <div class="flex items-center gap-2.5">
            <button
              type="button"
              class="m-btn"
              [class.text-primary]="!stem.muted"
              [attr.aria-label]="stem.muted ? 'Unmute ' + stem.label : 'Mute ' + stem.label"
              (click)="toggleStem(stem)"
            >
              <mui-icon [name]="stem.muted ? 'mute' : 'volume'" [size]="16" />
            </button>
            <span class="w-14 truncate text-xs font-medium">{{ stem.label }}</span>
            <input
              type="range"
              class="mui-range h-1.5 flex-1"
              min="0"
              max="1"
              step="0.01"
              [value]="stem.gain"
              [style.--mui-fill]="gainPct(stem)"
              [attr.aria-label]="stem.label + ' gain'"
              (input)="setGain(stem, $event)"
            />
            <span class="w-9 text-right text-[11px] tabular-nums text-muted-foreground">
              {{ Math.round(stem.gain * 100) }}%
            </span>
          </div>
        }
      </div>
    </div>
  `,
  styles: `
    .m-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 1.75rem;
      height: 1.75rem;
      border-radius: 9999px;
      color: var(--muted-foreground);
      transition: background-color 0.15s ease, color 0.15s ease;
    }
    .m-btn:hover {
      background: var(--accent);
    }
  `,
})
export class MuiStemPlayer {
  readonly track = input.required<Track>();
  readonly stems = model.required<Stem[]>();
  readonly isPlaying = input(false);
  readonly position = input(0);

  readonly playPause = output<void>();
  readonly seek = output<number>();

  protected readonly Math = Math;
  protected readonly total = computed(() => formatTime(this.track().duration));
  protected readonly elapsed = computed(() => formatTime(this.position()));
  protected readonly fillPct = computed(
    () => `${Math.min(100, (this.position() / (this.track().duration || 1)) * 100)}%`,
  );

  protected gainPct(stem: Stem): string {
    return `${Math.round(stem.gain * 100)}%`;
  }

  protected setGain(stem: Stem, event: Event): void {
    const gain = Number((event.target as HTMLInputElement).value);
    this.stems.update((list) => list.map((s) => (s.id === stem.id ? { ...s, gain } : s)));
  }

  protected toggleStem(stem: Stem): void {
    this.stems.update((list) =>
      list.map((s) => (s.id === stem.id ? { ...s, muted: !s.muted } : s)),
    );
  }

  protected onSeek(event: Event): void {
    this.seek.emit(Number((event.target as HTMLInputElement).value));
  }
}
