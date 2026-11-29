import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { PlayerService } from '../lib/player.service';
import { PLAYLISTS, TRACKS, tracksOf } from '../lib/data/mock-data';
import { VbDetailHeader } from '../lib/components/detail-header';
import { VbTrackRow } from '../lib/components/track-row';
import { VbCover } from '../lib/components/cover-art';
import { VbIcon } from '../lib/components/icons';
import { formatTotal } from '../lib/utils';

/** Playlist detail: hero, owner row, stats, shuffle + big green play, tracks. */
@Component({
  selector: 'vb-playlist-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [VbDetailHeader, VbTrackRow, VbCover, VbIcon],
  template: `
    <div class="vb-screen min-h-full bg-[#111111]">
      <vb-detail-header [title]="playlist()?.title ?? ''" [showTitle]="true" />

      <!-- Hero -->
      <div class="flex flex-col items-center bg-gradient-to-b from-[#2a2a35] to-[#141414] px-6 pb-6 pt-2">
        <div class="aspect-square w-60 overflow-hidden rounded-lg shadow-2xl">
          <vb-cover [seed]="playlist()?.title ?? ''" [size]="240" [rounded]="false" [fill]="true" />
        </div>
        <h1 class="mt-4 text-center text-xl font-extrabold">{{ playlist()?.title }}</h1>
        <p class="mt-1 text-center text-xs leading-relaxed text-text-muted">{{ playlist()?.description }}</p>
        <div class="mt-3 flex items-center gap-2">
          <vb-cover [seed]="playlist()?.owner ?? ''" [size]="22" [rounded]="false" />
          <span class="text-xs font-semibold">{{ playlist()?.owner }}</span>
          <span class="text-xs text-text-muted">• {{ playlist()?.followers }} followers</span>
        </div>
        <div class="mt-1 text-xs text-text-muted">
          {{ tracklist().length }} tracks • {{ formatTotal(runtime()) }}
        </div>

        <div class="mt-3 flex items-center gap-4 text-text-muted">
          <vb-icon name="add" [size]="20" />
          <vb-icon name="download" [size]="20" />
          <vb-icon name="more-h" [size]="20" />
        </div>

        <div class="mt-4 flex w-full items-center gap-3">
          <button
            type="button"
            class="p-2.5"
            aria-label="Shuffle"
            (click)="shuffleAll()"
          >
            <vb-icon name="shuffle" [size]="22" class="text-accent-bright" />
          </button>
          <button
            type="button"
            class="ml-auto flex size-14 items-center justify-center rounded-full bg-accent-bright text-black shadow-xl transition-transform active:scale-95"
            aria-label="Play playlist"
            (click)="playAll()"
          >
            <vb-icon name="play-sharp" [size]="24" />
          </button>
        </div>
      </div>

      <!-- Tracklist -->
      <div class="px-5 pt-2 pb-6">
        @for (track of tracklist(); track track.id; let i = $index) {
          <vb-track-row [track]="track" [index]="i" [showIndex]="true" />
        }
      </div>

      <!-- You might also like -->
      <div class="pb-28">
        <div class="mb-3 px-5 text-[19px] font-bold">You might also like</div>
        <div class="grid grid-cols-3 gap-3 px-5">
          @for (track of suggestions(); track track.id) {
            <a class="block">
              <div class="aspect-square overflow-hidden rounded-md">
                <vb-cover [seed]="track.album" [size]="120" [rounded]="false" [fill]="true" />
              </div>
              <div class="mt-1.5 line-clamp-1 text-[11px] font-medium">{{ track.title }}</div>
              <div class="line-clamp-1 text-[10px] text-text-muted">{{ track.artist }}</div>
            </a>
          }
        </div>
      </div>
    </div>
  `,
})
export class VbPlaylistScreen {
  readonly id = input.required<string>();

  protected readonly p = inject(PlayerService);
  protected readonly formatTotal = formatTotal;

  protected readonly playlist = computed(() => PLAYLISTS.find((pl) => pl.id === this.id()));
  protected readonly tracklist = computed(() => tracksOf(this.playlist()?.trackIds ?? []));
  protected readonly runtime = computed(() =>
    this.tracklist().reduce((sum, t) => sum + t.duration, 0),
  );
  protected readonly suggestions = computed(() => TRACKS.slice(8, 14));

  protected playAll(): void {
    const tracks = this.tracklist();
    if (tracks.length) this.p.play(tracks[0], tracks);
  }

  protected shuffleAll(): void {
    const tracks = this.tracklist();
    if (!tracks.length) return;
    const start = Math.floor(Math.random() * tracks.length);
    this.p.shuffle.set(true);
    this.p.play(tracks[start], tracks);
  }
}
