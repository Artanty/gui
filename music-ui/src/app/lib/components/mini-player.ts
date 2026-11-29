import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Track } from '../models';
import { MuiIcon } from './icons';
import { MuiCoverArt } from './cover-art';
import { formatTime } from '../utils';

/** Compact horizontal player bar for minimal interfaces. */
@Component({
  selector: 'mui-mini-player',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MuiIcon, MuiCoverArt],
  template: `
    <div class="w-full max-w-md rounded-xl border bg-card p-3 shadow-sm">
      <div class="flex items-center gap-3">
        <mui-cover-art [seed]="track().title" [size]="40" />
        <div class="min-w-0 flex-1">
          <h3 class="truncate text-sm font-semibold">{{ track().title }}</h3>
          <p class="truncate text-xs text-muted-foreground">{{ track().artist }}</p>
        </div>
        <button type="button" class="m-btn" aria-label="Previous track" (click)="prev.emit()">
          <mui-icon name="prev" [size]="16" />
        </button>
        <button
          type="button"
          class="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105 active:scale-95"
          [attr.aria-label]="isPlaying() ? 'Pause' : 'Play'"
          (click)="playPause.emit()"
        >
          <mui-icon [name]="isPlaying() ? 'pause' : 'play'" [size]="16" />
        </button>
        <button type="button" class="m-btn" aria-label="Next track" (click)="next.emit()">
          <mui-icon name="next" [size]="16" />
        </button>
      </div>
      <div class="mt-2.5 flex items-center gap-2">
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
export class MuiMiniPlayer {
  readonly track = input.required<Track>();
  readonly isPlaying = input(false);
  readonly position = input(0);

  readonly playPause = output<void>();
  readonly prev = output<void>();
  readonly next = output<void>();
  readonly seek = output<number>();

  protected readonly total = computed(() => formatTime(this.track().duration));
  protected readonly elapsed = computed(() => formatTime(this.position()));
  protected readonly fillPct = computed(
    () => `${Math.min(100, (this.position() / (this.track().duration || 1)) * 100)}%`,
  );

  protected onSeek(event: Event): void {
    this.seek.emit(Number((event.target as HTMLInputElement).value));
  }
}
