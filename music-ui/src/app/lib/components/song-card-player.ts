import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Track } from '../models';
import { MuiIcon } from './icons';
import { MuiCoverArt } from './cover-art';

/** Card-based player: large artwork with an overlay play button and a bottom progress bar. */
@Component({
  selector: 'mui-song-card-player',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MuiIcon, MuiCoverArt],
  template: `
    <div class="group w-full max-w-xs overflow-hidden rounded-xl border bg-card shadow-sm transition-shadow hover:shadow-lg">
      <div class="relative aspect-square">
        <mui-cover-art [seed]="track().title" [size]="320" [rounded]="false" [fill]="true" class="block" />
        <button
          type="button"
          class="absolute bottom-3 right-3 flex size-11 translate-y-1 items-center justify-center rounded-full bg-primary text-primary-foreground opacity-0 shadow-lg transition-all group-hover:translate-y-0 group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100"
          [attr.aria-label]="isPlaying() ? 'Pause ' + track().title : 'Play ' + track().title"
          (click)="playPause.emit()"
        >
          <mui-icon [name]="isPlaying() ? 'pause' : 'play'" [size]="20" />
        </button>
      </div>
      <div class="p-4">
        <h3 class="truncate text-sm font-semibold">{{ track().title }}</h3>
        <p class="truncate text-xs text-muted-foreground">{{ track().artist }} • {{ track().album }}</p>
        <input
          type="range"
          class="mui-range mt-3 w-full"
          min="0"
          [max]="track().duration"
          step="0.1"
          [value]="position()"
          [style.--mui-fill]="fillPct()"
          aria-label="Playback position"
          (input)="onSeek($event)"
        />
        <div class="flex justify-between text-[11px] tabular-nums text-muted-foreground">
          <span>{{ elapsed() }}</span>
          <span>{{ total() }}</span>
        </div>
      </div>
    </div>
  `,
})
export class MuiSongCardPlayer {
  readonly track = input.required<Track>();
  readonly isPlaying = input(false);
  readonly position = input(0);

  readonly playPause = output<void>();
  readonly seek = output<number>();

  protected readonly total = computed(() => {
    const s = Math.floor(this.track().duration);
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  });
  protected readonly elapsed = computed(() => {
    const s = Math.floor(this.position());
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  });
  protected readonly fillPct = computed(
    () => `${Math.min(100, (this.position() / (this.track().duration || 1)) * 100)}%`,
  );

  protected onSeek(event: Event): void {
    this.seek.emit(Number((event.target as HTMLInputElement).value));
  }
}
