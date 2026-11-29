import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlayerService } from '../lib/player.service';
import { ALBUMS, tracksOf } from '../lib/data/mock-data';
import { VbDetailHeader } from '../lib/components/detail-header';
import { VbTrackRow } from '../lib/components/track-row';
import { VbCover } from '../lib/components/cover-art';
import { VbIcon } from '../lib/components/icons';
import { formatTotal } from '../lib/utils';

const ROW_COLORS = ['#e8115b', '#ba5d07', '#477d95', '#1db954', '#8d67ab', '#7358ff', '#cfcfcf'];

/** Album detail: collapsible hero, meta row, Play/Shuffle, tracklist, footer. */
@Component({
  selector: 'vb-album-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, VbDetailHeader, VbTrackRow, VbCover, VbIcon],
  template: `
    <div class="vb-screen min-h-full bg-[#111111]">
      <vb-detail-header [title]="album()?.title ?? ''" [showTitle]="scrolled()" />

      <!-- Hero -->
      <div class="flex flex-col items-center bg-gradient-to-b from-[#2a2a35] to-[#141414] px-6 pb-6 pt-2">
        <div class="w-64 overflow-hidden rounded-lg border border-[#2e2e2e] shadow-2xl">
          <div class="aspect-square">
            <vb-cover [seed]="album()!.title" [size]="260" [rounded]="false" [fill]="true" />
          </div>
        </div>
        <h1 class="mt-4 text-center text-xl font-extrabold">{{ album()?.title }}</h1>
        <a [routerLink]="['/artist', album()?.artistId]" class="mt-1 flex items-center gap-2 text-sm font-semibold">
          <vb-cover [seed]="album()?.artist ?? ''" [size]="24" [rounded]="false" />
          {{ album()?.artist }}
        </a>
        <div class="mt-2 flex items-center gap-1.5 text-xs text-text-muted">
          <vb-icon name="flame" [size]="13" class="text-accent-bright" />
          {{ album()?.year }} • {{ tracklist().length }} tracks • {{ formatTotal(runtime()) }}
        </div>
        <div class="mt-4 flex w-full gap-3">
          <button
            type="button"
            class="flex flex-1 items-center justify-center gap-2 rounded-full bg-accent-bright py-3 text-sm font-bold text-black transition-transform active:scale-98"
            (click)="playAll()"
          >
            <vb-icon name="play-sharp" [size]="15" /> Play
          </button>
          <button
            type="button"
            class="flex flex-1 items-center justify-center gap-2 rounded-full border border-[#3a3a3a] py-3 text-sm font-bold"
            (click)="shuffleAll()"
          >
            <vb-icon name="shuffle" [size]="15" /> Shuffle
          </button>
        </div>
        <p class="mt-4 text-center text-xs leading-relaxed text-text-muted">{{ album()?.description }}</p>
      </div>

      <!-- Tracklist -->
      <div class="px-5 pt-2">
        @for (track of tracklist(); track track.id; let i = $index) {
          <vb-track-row [track]="track" [index]="i" [showIndex]="true" [accent]="rowColors[i % rowColors.length]" />
        }
        <p class="py-5 text-center text-[10px] text-text-dim">{{ album()?.copyright }}</p>
      </div>

      <!-- More by artist -->
      @if (moreByArtist().length) {
        <div class="pb-28">
          <div class="mb-3 px-5 text-[19px] font-bold">More by {{ album()?.artist }}</div>
          <div class="vb-scroll-x flex gap-3 overflow-x-auto px-5">
            @for (album of moreByArtist(); track album.id) {
              <a [routerLink]="['/album', album.id]" class="vb-snap w-40 shrink-0">
                <div class="aspect-square overflow-hidden rounded-lg">
                  <vb-cover [seed]="album.title" [size]="160" [rounded]="false" [fill]="true" />
                </div>
                <div class="mt-2 line-clamp-1 text-sm font-semibold">{{ album.title }}</div>
                <div class="text-[11px] text-text-muted">{{ album.year }}</div>
              </a>
            }
          </div>
        </div>
      } @else {
        <div class="pb-28"></div>
      }
    </div>
  `,
})
export class VbAlbumScreen {
  /** Route param (input binding via withComponentInputBinding). */
  readonly id = input.required<string>();

  protected readonly p = inject(PlayerService);
  protected readonly rowColors = ROW_COLORS;
  protected readonly formatTotal = formatTotal;
  protected readonly scrolled = signal(false);

  protected readonly album = computed(() => ALBUMS.find((a) => a.id === this.id()));
  protected readonly tracklist = computed(() => tracksOf(this.album()?.trackIds ?? []));
  protected readonly runtime = computed(() =>
    this.tracklist().reduce((sum, t) => sum + t.duration, 0),
  );
  protected readonly moreByArtist = computed(() =>
    ALBUMS.filter((a) => a.artistId === this.album()?.artistId && a.id !== this.album()?.id),
  );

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
