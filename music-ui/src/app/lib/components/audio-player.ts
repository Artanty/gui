import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RepeatMode, Track } from '../models';
import { MuiIcon } from './icons';
import { MuiCoverArt } from './cover-art';
import { formatTime } from '../utils';

/**
 * Full-featured audio player card: artwork, meta (BPM/key), transport
 * controls and a seekable progress bar. State is controlled by the parent
 * (usually via PlayerService) — the component only emits intents.
 *
 * ```html
 * <mui-audio-player [track]="track" [isPlaying]="p.isPlaying()"
 *   (playPause)="p.toggle()" (seek)="p.seek($event)" />
 * ```
 */
@Component({
  selector: 'mui-audio-player',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MuiIcon, MuiCoverArt],
  template: `
    <div class="w-full max-w-sm rounded-xl border bg-card p-5 shadow-sm">
      <div class="flex items-center justify-between">
        <span class="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Now Playing
        </span>
        <span class="text-xs tabular-nums text-muted-foreground">{{ total() }}</span>
      </div>

      <div class="mt-4 aspect-square overflow-hidden rounded-xl">
        <mui-cover-art [seed]="track().title" [size]="192" [rounded]="false" [fill]="true" />
      </div>

      <h2 class="mt-4 truncate text-xl font-bold">{{ track().title }}</h2>
      <p class="truncate text-sm text-muted-foreground">{{ track().artist }}</p>
      @if (showMeta() && (track().bpm || track().key)) {
        <div class="mt-1 text-xs text-muted-foreground">
          {{ track().bpm ? track().bpm + ' BPM' : '' }}{{ track().bpm && track().key ? ' • ' : '' }}{{ track().key ? 'Key: ' + track().key : '' }}
        </div>
      }

      <input
        type="range"
        class="mui-range mt-4 w-full"
        min="0"
        [max]="track().duration"
        step="0.1"
        [value]="position()"
        [attr.aria-valuetext]="elapsed()"
        [style.--mui-fill]="fillPct()"
        aria-label="Playback position"
        (input)="onSeek($event)"
      />
      <div class="flex justify-between text-xs tabular-nums text-muted-foreground">
        <span>{{ elapsed() }}</span>
        <span>-{{ remaining() }}</span>
      </div>

      <div class="mt-3 flex items-center justify-center gap-1.5">
        <button
          type="button"
          class="round-btn"
          [class.text-primary]="shuffle()"
          [attr.aria-pressed]="shuffle()"
          aria-label="Shuffle"
          (click)="shuffleToggle.emit()"
        >
          <mui-icon name="shuffle" [size]="17" />
        </button>
        <button type="button" class="round-btn" aria-label="Previous track" (click)="prev.emit()">
          <mui-icon name="prev" [size]="20" />
        </button>
        <button
          type="button"
          class="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md transition-transform hover:scale-105 active:scale-95"
          [attr.aria-label]="isPlaying() ? 'Pause' : 'Play'"
          (click)="playPause.emit()"
        >
          <mui-icon [name]="isPlaying() ? 'pause' : 'play'" [size]="22" />
        </button>
        <button type="button" class="round-btn" aria-label="Next track" (click)="next.emit()">
          <mui-icon name="next" [size]="20" />
        </button>
        <button
          type="button"
          class="round-btn"
          [class.text-primary]="repeat() !== 'off'"
          [attr.aria-label]="'Repeat: ' + repeat()"
          (click)="repeatCycle.emit()"
        >
          <mui-icon [name]="repeat() === 'one' ? 'repeat-one' : 'repeat'" [size]="17" />
        </button>
      </div>
    </div>
  `,
  styles: `
    .round-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 2.25rem;
      height: 2.25rem;
      border-radius: 9999px;
      color: var(--muted-foreground);
      transition: background-color 0.15s ease, color 0.15s ease;
    }
    .round-btn:hover {
      background: var(--accent);
      color: var(--foreground);
    }
  `,
})
export class MuiAudioPlayer {
  readonly track = input.required<Track>();
  readonly isPlaying = input(false);
  readonly position = input(0);
  readonly shuffle = input(false);
  readonly repeat = input<RepeatMode>('off');
  readonly showMeta = input(true);

  readonly playPause = output<void>();
  readonly prev = output<void>();
  readonly next = output<void>();
  /** Emits the requested position in seconds. */
  readonly seek = output<number>();
  readonly shuffleToggle = output<void>();
  readonly repeatCycle = output<void>();

  protected readonly total = computed(() => formatTime(this.track().duration));
  protected readonly elapsed = computed(() => formatTime(this.position()));
  protected readonly remaining = computed(() =>
    formatTime(Math.max(0, this.track().duration - this.position())),
  );
  protected readonly fillPct = computed(() => `${this.pct()}%`);

  private pct(): number {
    const d = this.track().duration || 1;
    return Math.min(100, (this.position() / d) * 100);
  }

  protected onSeek(event: Event): void {
    this.seek.emit(Number((event.target as HTMLInputElement).value));
  }
}
