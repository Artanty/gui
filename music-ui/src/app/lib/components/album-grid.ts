import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Album } from '../models';
import { MuiCoverArt } from './cover-art';

/** Responsive grid of album cards. */
@Component({
  selector: 'mui-album-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MuiCoverArt],
  template: `
    <div class="grid w-full gap-4" [class]="gridClass()">
      @for (album of albums(); track album.id) {
        <button
          type="button"
          class="group overflow-hidden rounded-xl border bg-card p-3 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg"
          (click)="albumSelect.emit(album)"
        >
          <div class="aspect-square overflow-hidden rounded-lg">
            <mui-cover-art [seed]="album.title" [size]="160" [rounded]="false" [fill]="true" class="transition-transform duration-300 group-hover:scale-105" />
          </div>
          <div class="mt-2.5 truncate text-sm font-semibold">{{ album.title }}</div>
          <div class="truncate text-xs text-muted-foreground">
            {{ album.year }} • {{ album.artist }}
          </div>
        </button>
      }
    </div>
  `,
})
export class MuiAlbumGrid {
  readonly albums = input.required<Album[]>();
  /** Fixed column count; omit for a responsive 2/3/4-column layout. */
  readonly columns = input<2 | 3 | 4 | undefined>(undefined);

  readonly albumSelect = output<Album>();

  protected readonly gridClass = computed(() => {
    const cols = this.columns();
    if (cols === 2) return 'grid-cols-2';
    if (cols === 3) return 'grid-cols-3';
    if (cols === 4) return 'grid-cols-4';
    return 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4';
  });
}
