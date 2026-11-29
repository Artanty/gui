import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlayerService } from '../lib/player.service';
import { ALBUMS, ARTISTS, TRACKS } from '../lib/data/mock-data';
import { VbDetailHeader } from '../lib/components/detail-header';
import { VbTrackRow } from '../lib/components/track-row';
import { VbCover } from '../lib/components/cover-art';
import { VbIcon } from '../lib/components/icons';

/** Artist detail: tall hero, pick card, top songs, discography, about, related. */
@Component({
  selector: 'vb-artist-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, VbDetailHeader, VbTrackRow, VbCover, VbIcon],
  template: `
    <div class="vb-screen min-h-full bg-[#111111]">
      <vb-detail-header [title]="artist()?.name ?? ''" [showTitle]="scrolled()" />

      <!-- Tall hero -->
      <div class="relative bg-gradient-to-b from-[#2a2a35] to-[#141414]">
        <div class="h-72 overflow-hidden">
          <vb-cover [seed]="artist()?.name ?? ''" [size]="400" [rounded]="false" [fill]="true" />
        </div>
        <div class="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-black/20"></div>
        <h1 class="absolute bottom-5 left-6 text-3xl font-extrabold drop-shadow-lg">{{ artist()?.name }}</h1>
        <div class="absolute right-5 top-4 flex gap-4 text-white/90">
          <vb-icon name="heart-outline" [size]="22" />
          <vb-icon name="more-h" [size]="22" />
        </div>
      </div>

      <div class="px-5 pb-4 pt-5">
        <!-- Artist's pick -->
        @if (pick(); as pickTrack) {
          <div class="mb-6 rounded-xl bg-surface-2 p-3">
            <div class="mb-2 text-[11px] font-bold uppercase tracking-wider text-text-muted">Artist's pick</div>
            <div class="flex items-center gap-3">
              <button type="button" class="shrink-0" (click)="p.togglePlay(pickTrack, topSongs())" [attr.aria-label]="'Play ' + pickTrack.title">
                <vb-cover [seed]="pickTrack.album" [size]="52" />
              </button>
              <div class="min-w-0 flex-1">
                <div class="truncate text-sm font-semibold">{{ pickTrack.title }}</div>
                <div class="text-xs text-text-muted">{{ pickTrack.plays }} plays</div>
              </div>
              <vb-icon name="chevron-forward" [size]="16" class="text-[#7a7a7a]" />
            </div>
          </div>
        }

        <!-- Top songs -->
        <div class="mb-2 text-[19px] font-bold">Top songs</div>
        <div class="rounded-xl bg-surface-2 p-2">
          @for (track of topSongs(); track track.id; let i = $index) {
            <vb-track-row [track]="track" [index]="i" [showIndex]="true" />
          }
        </div>

        <!-- Discography -->
        <div class="mb-3 mt-6 text-[19px] font-bold">Discography</div>
        <div class="vb-scroll-x flex gap-3 overflow-x-auto">
          @for (album of albums(); track album.id) {
            <a [routerLink]="['/album', album.id]" class="vb-snap w-44 shrink-0">
              <div class="aspect-square overflow-hidden rounded-lg">
                <vb-cover [seed]="album.title" [size]="175" [rounded]="false" [fill]="true" />
              </div>
              <div class="mt-2 line-clamp-1 text-sm font-semibold">{{ album.title }}</div>
              <div class="text-[11px] text-text-muted">{{ album.year }} • {{ album.type }}</div>
            </a>
          }
        </div>

        <!-- About -->
        <div class="mb-3 mt-6 text-[19px] font-bold">About</div>
        <div class="rounded-xl bg-surface-2 p-4">
          <div class="text-2xl font-extrabold">{{ listenersLabel() }}</div>
          <div class="text-xs text-text-muted">monthly listeners</div>
          <p class="mt-3 text-sm leading-relaxed text-white/80">{{ artist()?.bio }}</p>
          <div class="mt-3">
            <div class="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-text-muted">Top cities</div>
            <div class="flex flex-wrap gap-2">
              @for (city of artist()?.cities ?? []; track city) {
                <span class="rounded-full bg-white/10 px-2.5 py-1 text-xs">{{ city }}</span>
              }
            </div>
          </div>
        </div>

        <!-- People also like -->
        <div class="mb-3 mt-6 text-[19px] font-bold">People also like</div>
        <div class="vb-scroll-x flex gap-4 overflow-x-auto pb-24">
          @for (related of related(); track related.id) {
            <a class="vb-snap w-28 shrink-0 text-center">
              <div class="mx-auto size-28 overflow-hidden rounded-full">
                <vb-cover [seed]="related.name" [size]="112" [rounded]="false" [fill]="true" />
              </div>
              <div class="mt-2 line-clamp-2 text-xs font-semibold leading-tight">{{ related.name }}</div>
            </a>
          }
        </div>
      </div>
    </div>
  `,
})
export class VbArtistScreen {
  readonly id = input.required<string>();

  protected readonly p = inject(PlayerService);
  protected readonly scrolled = signal(false);

  protected readonly artist = computed(() => ARTISTS.find((a) => a.id === this.id()));
  protected readonly topSongs = computed(() =>
    TRACKS.filter((t) => t.artistId === this.id()).slice(0, 5),
  );
  protected readonly pick = computed(() => this.topSongs()[0]);
  protected readonly albums = computed(() => ALBUMS.filter((a) => a.artistId === this.id()));
  protected readonly related = computed(() =>
    (this.artist()?.relatedIds ?? [])
      .map((rid) => ARTISTS.find((a) => a.id === rid))
      .filter((a): a is NonNullable<typeof a> => Boolean(a)),
  );

  protected readonly listenersLabel = computed(() => {
    const n = this.artist()?.monthlyListeners ?? 0;
    return n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : `${Math.round(n / 1000)}K`;
  });
}
