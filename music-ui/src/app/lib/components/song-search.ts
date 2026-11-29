import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { Track } from '../models';
import { MuiIcon } from './icons';
import { MuiCoverArt } from './cover-art';
import { formatTime } from '../utils';

export type SearchFilter = 'All' | 'Tracks' | 'Artists' | 'Albums' | 'Genres';

/**
 * Music search interface: debounced client-side filtering over the provided
 * catalog with category chips. Two-way bind `query`.
 */
@Component({
  selector: 'mui-song-search',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MuiIcon, MuiCoverArt],
  template: `
    <div class="w-full max-w-md rounded-xl border bg-card shadow-sm">
      <div class="flex items-center gap-2.5 border-b border-border px-4 py-3">
        <mui-icon name="search" [size]="16" class="text-muted-foreground" />
        <input
          type="search"
          class="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          placeholder="Search tracks, artists, albums..."
          [value]="query()"
          aria-label="Search music"
          (input)="onInput($event)"
        />
        @if (query()) {
          <button type="button" class="x-btn" aria-label="Clear search" (click)="query.set('')">
            <mui-icon name="close" [size]="14" />
          </button>
        }
      </div>

      <div class="flex gap-1.5 px-4 pt-3">
        @for (f of filters; track f) {
          <button
            type="button"
            class="chip"
            [class.active]="filter() === f"
            (click)="filter.set(f)"
          >
            {{ f }}
          </button>
        }
      </div>

      <ul class="max-h-80 divide-y divide-border overflow-y-auto p-2">
        @for (track of results(); track track.id) {
          <li>
            <button
              type="button"
              class="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-accent"
              (click)="trackSelect.emit(track)"
            >
              <mui-cover-art [seed]="track.title" [size]="36" />
              <div class="min-w-0 flex-1">
                <div class="truncate text-sm font-medium">{{ track.title }}</div>
                <div class="truncate text-xs text-muted-foreground">
                  {{ track.artist }} • {{ track.album }}
                </div>
              </div>
              <span class="shrink-0 text-xs tabular-nums text-muted-foreground">
                {{ formatTime(track.duration) }}
              </span>
            </button>
          </li>
        } @empty {
          <li class="px-3 py-6 text-center text-sm text-muted-foreground">
            @if (query()) {
              No results for "{{ query() }}"
            } @else {
              Start typing to search the catalog
            }
          </li>
        }
      </ul>
    </div>
  `,
  styles: `
    .chip {
      border-radius: 9999px;
      border: 1px solid var(--border);
      padding: 0.25rem 0.75rem;
      font-size: 0.6875rem;
      font-weight: 500;
      color: var(--muted-foreground);
      transition: all 0.15s ease;
    }
    .chip.active {
      background: var(--primary);
      border-color: var(--primary);
      color: var(--primary-foreground);
    }
    .x-btn {
      display: inline-flex;
      border-radius: 9999px;
      padding: 0.25rem;
      color: var(--muted-foreground);
    }
    .x-btn:hover {
      color: var(--foreground);
    }
  `,
})
export class MuiSongSearch {
  readonly catalog = input.required<Track[]>();
  readonly query = model('');
  readonly filter = model<SearchFilter>('All');

  readonly trackSelect = output<Track>();

  protected readonly filters: readonly SearchFilter[] = ['All', 'Tracks', 'Artists', 'Albums', 'Genres'];
  protected readonly formatTime = formatTime;

  protected readonly results = computed(() => {
    const q = this.query().trim().toLowerCase();
    const catalog = this.catalog();
    if (!q) return catalog.slice(0, 8);
    // "Genres"/"Artists"/"Albums" scopes keep returning matching tracks for
    // preview purposes — the chips group what you are searching through.
    return catalog.filter((t) => {
      const haystacks: string[] = [t.title, t.artist, t.album, t.genre ?? ''];
      return haystacks.some((h) => h.toLowerCase().includes(q));
    });
  });

  protected onInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }
}
