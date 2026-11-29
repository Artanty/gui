import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TRACKS } from '../lib/data/mock-data';
import { VbCover } from '../lib/components/cover-art';
import { VbIcon } from '../lib/components/icons';

type LibraryRow = {
  icon: 'albums' | 'musical-notes' | 'videocam' | 'grid' | 'download' | 'star';
  label: string;
  note: string;
};

/** Library: category rows (iOS-settings style list) + Recently Added grid. */
@Component({
  selector: 'vb-library',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, VbCover, VbIcon],
  template: `
    <div class="min-h-full bg-gradient-to-b from-[#191922] via-[#141414] to-[#111111] pb-28">
      <h1 class="px-5 pb-3 pt-3 text-[26px] font-extrabold">Library</h1>

      <div class="mx-5 overflow-hidden rounded-xl bg-surface-3">
        @for (row of rows; track row.label; let last = $last) {
          <button
            type="button"
            class="flex w-full items-center gap-3.5 px-4 py-3.5 text-left transition-colors hover:bg-white/5"
            [class.border-b]="!last"
            [class.border-white/5]="!last"
          >
            <span class="flex size-8 items-center justify-center rounded-md bg-white/10 text-white">
              <vb-icon [name]="row.icon" [size]="18" />
            </span>
            <span class="flex-1 text-sm font-semibold">{{ row.label }}</span>
            <span class="text-[11px] text-text-dim">{{ row.note }}</span>
            <vb-icon name="chevron-forward" [size]="16" class="text-[#7a7a7a]" />
          </button>
        }
      </div>

      <div class="mb-3 mt-6 flex items-center justify-between px-5">
        <h2 class="text-[19px] font-bold">Recently added</h2>
        <span class="text-xs text-text-muted">{{ recent.length }} items</span>
      </div>
      <div class="grid grid-cols-2 gap-x-4 gap-y-4 px-5">
        @for (track of recent; track track.id) {
          <a [routerLink]="['/album', track.albumId]" class="block">
            <div class="aspect-square overflow-hidden rounded-lg">
              <vb-cover [seed]="track.album" [size]="170" [rounded]="false" [fill]="true" />
            </div>
            <div class="mt-2 line-clamp-1 text-sm font-semibold">{{ track.album }}</div>
            <div class="line-clamp-1 text-[11px] text-text-muted">{{ track.artist }}</div>
          </a>
        }
      </div>
    </div>
  `,
})
export class VbLibrary {
  protected readonly recent = TRACKS.slice(4, 8);
  protected readonly rows: LibraryRow[] = [
    { icon: 'musical-notes', label: 'Playlists', note: '12' },
    { icon: 'albums', label: 'Albums', note: '5' },
    { icon: 'musical-notes', label: 'Songs', note: '14' },
    { icon: 'videocam', label: 'Music videos', note: '4' },
    { icon: 'grid', label: 'Genres', note: '8' },
    { icon: 'download', label: 'Downloaded', note: '3' },
  ];
}
