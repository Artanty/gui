import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlayerService } from '../lib/player.service';
import { ALBUMS, PLAYLISTS, TRACKS, tracksOf } from '../lib/data/mock-data';
import { VbSectionHeader } from '../lib/components/section-header';
import { VbPlaylistCard } from '../lib/components/playlist-card';
import { VbTrackRow } from '../lib/components/track-row';
import { VbCover } from '../lib/components/cover-art';
import { VbIcon } from '../lib/components/icons';
import { Track } from '../lib/models';

/** Home: trending hero, two browse carousels, paged "Hot Hits" list. */
@Component({
  selector: 'vb-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, VbSectionHeader, VbPlaylistCard, VbTrackRow, VbCover, VbIcon],
  template: `
    <div class="bg-gradient-to-br from-[#1a1a2e] via-[#141414] to-[#111111] pb-28 pt-2">
      <h1 class="px-5 pb-4 pt-3 text-[26px] font-extrabold">Home</h1>

      <!-- Trending hero (#1) -->
      @if (heroAlbum(); as hero) {
        <div class="px-5">
          <a
            [routerLink]="['/artist', hero.artistId]"
            class="relative block overflow-hidden rounded-xl"
          >
            <div class="aspect-[1.7/1]">
              <vb-cover [seed]="hero.title" [size]="420" [rounded]="false" [fill]="true" />
            </div>
            <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"></div>
            <div class="absolute inset-x-0 bottom-0 p-4">
              <div class="text-xs font-bold tracking-widest text-white/80"># 1</div>
              <div class="mt-1 text-2xl font-extrabold">{{ hero.title }}</div>
              <div class="text-sm text-white/75">{{ hero.artist }}</div>
              <button
                type="button"
                class="mt-3 flex items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-black"
                (click)="$event.preventDefault(); playHero()"
              >
                <vb-icon name="play" [size]="16" /> Listen Now
              </button>
            </div>
          </a>
        </div>
      }

      <!-- Made for you carousel -->
      <vb-section-header [title]="'Made for you'" />
      <div class="vb-scroll-x flex gap-3 overflow-x-auto px-5">
        @for (playlist of topPlaylists; track playlist.id) {
          <vb-playlist-card [playlist]="playlist" />
        }
      </div>

      <!-- New releases carousel -->
      <vb-section-header [title]="'New releases'" />
      <div class="vb-scroll-x flex gap-3 overflow-x-auto px-5">
        @for (album of newReleases; track album.id) {
          <a
            [routerLink]="['/album', album.id]"
            class="vb-snap block w-40 shrink-0 overflow-hidden rounded-lg bg-surface-3 p-2.5"
          >
            <div class="aspect-square overflow-hidden rounded-md">
              <vb-cover [seed]="album.title" [size]="150" [rounded]="false" [fill]="true" />
            </div>
            <div class="mt-2 line-clamp-1 text-sm font-semibold">{{ album.title }}</div>
            <div class="line-clamp-1 text-[11px] text-text-muted">{{ album.artist }}</div>
          </a>
        }
      </div>

      <!-- Hot hits: chunked paging carousel of rows -->
      <vb-section-header [title]="'Hot Hits'" />
      <div class="vb-scroll-x flex overflow-x-auto px-5">
        @for (page of hotHitsPages(); track $index) {
          <div class="vb-snap min-w-full shrink-0 pr-1">
            <div class="rounded-xl bg-surface-2 p-2">
              @for (track of page; track track.id; let i = $index) {
                <vb-track-row
                  [track]="track"
                  [index]="i"
                  [showIndex]="true"
                  [accent]="rowColor(i)"
                />
              }
            </div>
          </div>
        }
      </div>
      <div class="mt-2.5 flex justify-center gap-1.5">
        @for (page of hotHitsPages(); track $index) {
          <span class="size-1.5 rounded-full" [class.bg-white]="page === hotHitsPages()[0]" [class.bg-white/30]="page !== hotHitsPages()[0]"></span>
        }
      </div>
    </div>
  `,
})
export class VbHome {
  protected readonly p = inject(PlayerService);

  protected readonly topPlaylists = PLAYLISTS.slice(0, 5);
  protected readonly newReleases = ALBUMS.slice(2);
  protected readonly hotHits = TRACKS.slice(0, 8);

  protected readonly heroAlbum = computed(() => ALBUMS[0]);
  protected readonly heroTrack = computed(() => tracksOf(this.heroAlbum().trackIds)[0]);

  protected readonly hotHitsPages = computed(() => {
    const pages: Track[][] = [];
    for (let i = 0; i < this.hotHits.length; i += 4) {
      pages.push(this.hotHits.slice(i, i + 4));
    }
    return pages;
  });

  protected rowColor(index: number): string | undefined {
    const palette = ['#e8115b', '#ba5d07', '#477d95', '#1db954', '#8d67ab', '#7358ff'];
    return index < 4 ? undefined : palette[index % palette.length];
  }

  protected playHero(): void {
    const track = this.heroTrack();
    if (track) {
      this.p.play(track, tracksOf(this.heroAlbum().trackIds));
    }
  }
}
