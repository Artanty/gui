import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Genre } from '../models';
import { VbCover } from './cover-art';

/** Colored browse-category tile with a small artwork corner (GenreList). */
@Component({
  selector: 'vb-genre-tile',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [VbCover],
  template: `
    <div
      class="relative flex aspect-[1.6/1] items-start overflow-hidden rounded-lg p-3"
      [style.background]="genre().color"
    >
      <span
        class="text-sm font-bold leading-tight"
        [style.color]="genre().textDark ? 'rgba(0,0,0,0.85)' : '#ffffff'"
      >{{ genre().name }}</span>
      <div class="absolute -bottom-1 right-0 size-14 rotate-[25deg]">
        <vb-cover [seed]="genre().name" [size]="56" [rounded]="false" />
      </div>
    </div>
  `,
})
export class VbGenreTile {
  readonly genre = input.required<Genre>();
}
