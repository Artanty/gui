import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Album, Track } from '../models';
import { MuiIcon } from './icons';
import { MuiCoverArt } from './cover-art';
import { formatTime } from '../utils';

/** Detailed album view: cover, year/label meta and a numbered tracklist. */
@Component({
  selector: 'mui-album-details',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MuiIcon, MuiCoverArt],
  template: `
    <div class="w-full max-w-md rounded-xl border bg-card shadow-sm">
      <div class="flex items-center gap-4 border-b border-border p-5">
        <mui-cover-art [seed]="album().title" [size]="88" />
        <div class="min-w-0 flex-1">
          <h3 class="truncate text-lg font-bold">{{ album().title }}</h3>
          <p class="text-sm text-muted-foreground">{{ album().artist }}</p>
          <p class="mt-0.5 text-xs text-muted-foreground/80">
            {{ album().year }} • {{ label() }} • {{ totalDuration() }}
          </p>
          <button
            type="button"
            class="mt-2 flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition-transform hover:scale-105"
            (click)="playAlbum.emit()"
          >
            <mui-icon name="play" [size]="13" /> Play album
          </button>
        </div>
      </div>

      <ol class="divide-y divide-border">
        @for (track of tracks(); track track.id; let i = $index) {
          <li>
            <button
              type="button"
              class="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-accent"
              (click)="trackPlay.emit(track)"
            >
              <span class="w-5 text-sm tabular-nums text-muted-foreground">{{ i + 1 }}</span>
              <div class="min-w-0 flex-1">
                <div class="truncate text-sm font-medium">{{ track.title }}</div>
              </div>
              @if (track.bpm) {
                <span class="hidden text-[11px] text-muted-foreground/70 sm:block">
                  {{ track.bpm }} BPM
                </span>
              }
              <span class="text-xs tabular-nums text-muted-foreground">
                {{ formatTime(track.duration) }}
              </span>
            </button>
          </li>
        }
      </ol>
    </div>
  `,
})
export class MuiAlbumDetails {
  readonly album = input.required<Album>();
  readonly tracks = input.required<Track[]>();
  readonly label = input('MusicUI Records');

  readonly trackPlay = output<Track>();
  readonly playAlbum = output<void>();

  protected readonly formatTime = formatTime;
  protected readonly totalDuration = computed(() => {
    const total = this.tracks().reduce((sum, t) => sum + t.duration, 0);
    const m = Math.floor(total / 60);
    const s = Math.round(total % 60);
    return `${m} min ${s} sec`;
  });
}
