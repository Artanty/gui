import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Track } from '../models';
import { MuiIcon } from './icons';
import { MuiCoverArt } from './cover-art';
import { formatTime } from '../utils';

/**
 * Playlist management: header with aggregate stats, numbered track rows
 * with per-row play, shuffle and add-track actions.
 */
@Component({
  selector: 'mui-playlist',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MuiIcon, MuiCoverArt],
  template: `
    <div class="w-full max-w-md overflow-hidden rounded-xl border bg-card shadow-sm">
      @if (showHeader()) {
        <div class="flex items-center gap-4 border-b border-border p-5">
          <mui-cover-art [seed]="title()" [size]="72" />
          <div class="min-w-0 flex-1">
            <h3 class="truncate text-lg font-bold">{{ title() }}</h3>
            <p class="text-xs text-muted-foreground">
              {{ tracks().length }} tracks • {{ totalDuration() }}
            </p>
          </div>
          <button type="button" class="h-btn" aria-label="Shuffle playlist" (click)="shuffle.emit()">
            <mui-icon name="shuffle" [size]="16" />
          </button>
        </div>
      }

      <ul class="divide-y divide-border">
        @for (track of tracks(); track track.id; let i = $index) {
          <li
            class="group flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-accent"
            [class.bg-accent]="track.id === selectedTrackId()"
          >
            <button
              type="button"
              class="w-6 shrink-0 text-center text-sm tabular-nums text-muted-foreground transition-opacity"
              [attr.aria-label]="
                isCurrent(track) && playing() ? 'Pause ' + track.title : 'Play ' + track.title
              "
              (click)="trackPlay.emit(track)"
            >
              @if (isCurrent(track) && playing()) {
                <mui-icon name="pause" [size]="14" />
              } @else {
                <span class="group-hover:hidden">{{ i + 1 }}</span>
                <mui-icon name="play" [size]="13" class="hidden group-hover:inline-flex" />
              }
            </button>
            <mui-cover-art [seed]="track.title" [size]="36" />
            <button
              type="button"
              class="min-w-0 flex-1 text-left"
              (click)="trackSelect.emit(track)"
            >
              <div class="truncate text-sm font-medium" [class.text-primary]="isCurrent(track)">
                {{ track.title }}
              </div>
              <div class="truncate text-xs text-muted-foreground">{{ track.artist }}</div>
            </button>
            <span class="shrink-0 text-xs tabular-nums text-muted-foreground">
              {{ formatTime(track.duration) }}
            </span>
            <button
              type="button"
              class="h-btn opacity-0 group-hover:opacity-100"
              aria-label="Add track"
              (click)="addTrack.emit(track)"
            >
              <mui-icon name="plus" [size]="15" />
            </button>
          </li>
        }
      </ul>

      <div class="flex justify-center border-t border-border p-3">
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-full border border-border px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-ring hover:text-foreground"
          (click)="addTrack.emit()"
        >
          <mui-icon name="plus" [size]="13" /> Add track
        </button>
      </div>
    </div>
  `,
  styles: `
    .h-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 2rem;
      height: 2rem;
      border-radius: 9999px;
      color: var(--muted-foreground);
      transition: background-color 0.15s ease, color 0.15s ease;
    }
    .h-btn:hover {
      background: var(--accent);
      color: var(--foreground);
    }
  `,
})
export class MuiPlaylist {
  readonly tracks = input.required<Track[]>();
  readonly selectedTrackId = input<string | null>(null);
  /** Id of the track the player is currently on (drives the pause glyph). */
  readonly playingTrackId = input<string | null>(null);
  readonly playing = input(false);
  readonly title = input('Playlist');
  readonly showHeader = input(true);

  readonly trackSelect = output<Track>();
  readonly trackPlay = output<Track>();
  readonly shuffle = output<void>();
  /** Fired from the "+ Add track" footer or a row's plus button. */
  readonly addTrack = output<Track | void>();

  protected readonly formatTime = formatTime;
  protected readonly totalDuration = computed(() => {
    const total = this.tracks().reduce((sum, t) => sum + t.duration, 0);
    const h = Math.floor(total / 3600);
    const m = Math.round((total % 3600) / 60);
    return h > 0 ? `${h} hr ${m} min` : `${m} min`;
  });

  protected isCurrent(track: Track): boolean {
    return track.id === this.playingTrackId() || track.id === this.selectedTrackId();
  }
}
