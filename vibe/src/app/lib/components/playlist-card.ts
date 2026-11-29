import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Playlist } from '../models';
import { VbCover } from './cover-art';

/** Playlist card for horizontal carousels (FlatlistPlaylist equivalent). */
@Component({
  selector: 'vb-playlist-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, VbCover],
  template: `
    <a
      [routerLink]="['/playlist', playlist().id]"
      class="vb-snap block w-40 shrink-0 overflow-hidden rounded-lg bg-surface-3 p-2.5 transition-transform active:scale-98"
    >
      <div class="aspect-square overflow-hidden rounded-md">
        <vb-cover [seed]="playlist().title" [size]="150" [rounded]="false" [fill]="true" />
      </div>
      <div class="mt-2 line-clamp-1 text-sm font-semibold">{{ playlist().title }}</div>
      <div class="mt-0.5 line-clamp-2 text-[11px] leading-snug text-text-muted">
        {{ playlist().description }}
      </div>
    </a>
  `,
})
export class VbPlaylistCard {
  readonly playlist = input.required<Playlist>();
}
