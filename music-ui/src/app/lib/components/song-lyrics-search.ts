import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { MuiIcon } from './icons';

export interface LyricHit {
  trackId: string;
  title: string;
  artist: string;
  line: string;
}

/** Lyrics search with match highlighting. */
@Component({
  selector: 'mui-song-lyrics-search',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MuiIcon],
  template: `
    <div class="w-full max-w-md rounded-xl border bg-card shadow-sm">
      <div class="flex items-center gap-2.5 border-b border-border px-4 py-3">
        <mui-icon name="search" [size]="16" class="text-muted-foreground" />
        <input
          type="search"
          class="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          placeholder="Search song lyrics..."
          [value]="query()"
          aria-label="Search lyrics"
          (input)="onInput($event)"
        />
      </div>
      <ul class="max-h-72 divide-y divide-border overflow-y-auto">
        @for (hit of results(); track hit.trackId + hit.line) {
          <li>
            <button
              type="button"
              class="w-full px-4 py-3 text-left transition-colors hover:bg-accent"
              (click)="hitSelect.emit(hit)"
            >
              <div class="text-sm" [innerHTML]="highlight(hit.line)"></div>
              <div class="mt-1 text-xs text-muted-foreground">
                {{ hit.title }} — {{ hit.artist }}
              </div>
            </button>
          </li>
        } @empty {
          <li class="px-4 py-6 text-center text-sm text-muted-foreground">
            @if (query().trim()) {
              No lyric lines match "{{ query() }}"
            } @else {
              Search by a few words from any song
            }
          </li>
        }
      </ul>
    </div>
  `,
})
export class MuiSongLyricsSearch {
  readonly index = input.required<LyricHit[]>();
  readonly query = model('');

  readonly hitSelect = output<LyricHit>();

  protected readonly results = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return [];
    return this.index().filter((hit) => hit.line.toLowerCase().includes(q));
  });

  /**
   * Escapes the line, then wraps the matched fragment in a <mark>. innerHTML
   * receives only escaped text plus our own markup.
   */
  protected highlight(line: string): string {
    const q = this.query().trim();
    const escaped = line
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    if (!q) return escaped;
    const idx = escaped.toLowerCase().indexOf(q.toLowerCase());
    if (idx === -1) return escaped;
    return (
      escaped.slice(0, idx) +
      '<mark class="rounded bg-primary/20 px-0.5 text-primary">' +
      escaped.slice(idx, idx + q.length) +
      '</mark>' +
      escaped.slice(idx + q.length)
    );
  }

  protected onInput(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }
}
