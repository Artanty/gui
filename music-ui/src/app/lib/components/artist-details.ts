import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Artist, Track } from '../models';
import { MuiIcon } from './icons';
import { MuiCoverArt } from './cover-art';
import { formatTime } from '../utils';

/** Detailed artist view: avatar, stats, genres, bio and top tracks. */
@Component({
  selector: 'mui-artist-details',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MuiCoverArt],
  template: `
    <div class="w-full max-w-md rounded-xl border bg-card shadow-sm">
      <div class="relative h-28">
        <mui-cover-art [seed]="artist().name" [size]="600" [rounded]="false" [fill]="true" />
        <div class="absolute -bottom-8 left-5">
          <div class="rounded-full border-4 border-card">
            <mui-cover-art [seed]="artist().name" [size]="72" [rounded]="false" />
          </div>
        </div>
      </div>

      <div class="px-5 pb-5 pt-11">
        <h3 class="text-lg font-bold">{{ artist().name }}</h3>
        <p class="text-xs text-muted-foreground">
          {{ listenersLabel() }} monthly listeners
        </p>
        <div class="mt-2 flex flex-wrap gap-1.5">
          @for (genre of artist().genres; track genre) {
            <span class="rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-medium text-accent-foreground">
              {{ genre }}
            </span>
          }
        </div>
        <p class="mt-3 text-sm leading-relaxed text-muted-foreground">{{ artist().bio }}</p>

        @if (tracks().length) {
          <h4 class="mt-5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Popular
          </h4>
          <ul class="mt-2 space-y-1">
            @for (track of topTracks(); track track.id; let i = $index) {
              <li>
                <button
                  type="button"
                  class="flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-accent"
                  (click)="trackPlay.emit(track)"
                >
                  <span class="w-4 text-sm tabular-nums text-muted-foreground">{{ i + 1 }}</span>
                  <mui-cover-art [seed]="track.title" [size]="32" />
                  <span class="min-w-0 flex-1 truncate text-sm font-medium">{{ track.title }}</span>
                  <span class="text-xs tabular-nums text-muted-foreground">
                    {{ formatTime(track.duration) }}
                  </span>
                </button>
              </li>
            }
          </ul>
        }
      </div>
    </div>
  `,
})
export class MuiArtistDetails {
  readonly artist = input.required<Artist>();
  readonly tracks = input<Track[]>([]);

  readonly trackPlay = output<Track>();

  protected readonly formatTime = formatTime;
  protected readonly listenersLabel = computed(() => {
    const n = this.artist().monthlyListeners;
    return n >= 1_000_000
      ? `${(n / 1_000_000).toFixed(1)}M`
      : `${Math.round(n / 1000)}K`;
  });
  protected readonly topTracks = computed(() => this.tracks().slice(0, 5));
}
