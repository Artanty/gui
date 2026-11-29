import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlayerService } from '../lib/player.service';
import {
  GENRES,
  RECENT_SEARCHES,
  TRACKS,
  TRENDING_VIDEOS,
} from '../lib/data/mock-data';
import { VbSectionHeader } from '../lib/components/section-header';
import { VbTrackRow } from '../lib/components/track-row';
import { VbGenreTile } from '../lib/components/genre-tile';
import { VbCover } from '../lib/components/cover-art';
import { VbIcon } from '../lib/components/icons';

/** Search: browse state vs focused state, like the original's toggle. */
@Component({
  selector: 'vb-search',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, VbSectionHeader, VbTrackRow, VbGenreTile, VbCover, VbIcon],
  template: `
    <div class="min-h-full bg-[#111111] pb-28">
      <div class="sticky top-0 z-20 bg-[#111111]/90 px-5 pt-3 pb-2 backdrop-blur-xl">
        <h1 class="mb-3 text-[26px] font-extrabold">Search</h1>
        <div class="flex items-center gap-2 rounded-lg bg-surface-3 px-3 py-2.5">
          <vb-icon name="search" [size]="18" class="text-text-muted" />
          <input
            type="search"
            class="w-full bg-transparent text-sm outline-none placeholder:text-text-muted"
            placeholder="Songs, artists, albums..."
            [value]="query()"
            aria-label="Search"
            (input)="onQuery($event)"
          />
          @if (query()) {
            <button type="button" aria-label="Clear search" (click)="query.set('')">
              <vb-icon name="close" [size]="16" class="text-text-muted" />
            </button>
          }
        </div>
      </div>

      @if (query()) {
        <div class="px-5 pt-2">
          <div class="mb-3 text-xs font-semibold uppercase tracking-wider text-text-muted">Recently searched</div>
          <div class="mb-4 flex flex-wrap gap-2">
            @for (recent of RECENT_SEARCHES; track recent) {
              <button
                type="button"
                class="rounded-full bg-surface-3 px-3 py-1.5 text-xs text-text-muted"
                (click)="query.set(recent)"
              >
                {{ recent }}
              </button>
            }
          </div>
          <div class="rounded-xl bg-surface-2 p-2">
            @for (track of results(); track track.id) {
              <vb-track-row [track]="track" />
            }
            @if (results().length === 0) {
              <p class="px-3 py-6 text-center text-sm text-text-muted">No results for "{{ query() }}"</p>
            }
          </div>
        </div>
      } @else {
        <vb-section-header [title]="'Trending music videos'" />
        <div class="vb-scroll-x flex gap-3 overflow-x-auto px-5">
          @for (video of TRENDING_VIDEOS; track video.id) {
            <div class="vb-snap w-52 shrink-0">
              <div class="relative overflow-hidden rounded-lg">
                <div class="aspect-video">
                  <vb-cover [seed]="video.seed" [size]="210" [rounded]="false" [fill]="true" />
                </div>
                <span class="absolute right-2 bottom-2 rounded bg-black/70 px-1.5 py-0.5 text-[10px] font-semibold">
                  {{ video.duration }}
                </span>
              </div>
              <div class="mt-2 line-clamp-1 text-sm font-medium">{{ video.title }}</div>
              <div class="line-clamp-1 text-[11px] text-text-muted">{{ video.artist }}</div>
            </div>
          }
        </div>

        <vb-section-header [title]="'Explore more'" />
        <div class="vb-scroll-x flex gap-3 overflow-x-auto px-5">
          @for (video of TRENDING_VIDEOS.slice(1); track video.id) {
            <a [routerLink]="['/shorts', video.id]" class="vb-snap w-32 shrink-0">
              <div class="relative overflow-hidden rounded-lg">
                <div class="aspect-[2/3]">
                  <vb-cover [seed]="video.seed" [size]="160" [rounded]="false" [fill]="true" />
                </div>
                <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-2">
                  <div class="line-clamp-2 text-[11px] font-semibold leading-tight">{{ video.title }}</div>
                </div>
              </div>
            </a>
          }
        </div>

        <vb-section-header [title]="'Browse categories'" />
        <div class="grid grid-cols-2 gap-3 px-5">
          @for (genre of GENRES; track genre.id) {
            <vb-genre-tile [genre]="genre" />
          }
        </div>
      }
    </div>
  `,
})
export class VbSearch {
  protected readonly p = inject(PlayerService);
  protected readonly TRENDING_VIDEOS = TRENDING_VIDEOS;
  protected readonly RECENT_SEARCHES = RECENT_SEARCHES;
  protected readonly GENRES = GENRES;
  protected readonly query = signal('');

  protected readonly results = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return TRACKS.slice(0, 8);
    return TRACKS.filter((t) =>
      [t.title, t.artist, t.album].some((h) => h.toLowerCase().includes(q)),
    );
  });

  protected onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }
}
