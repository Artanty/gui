import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { VbCover } from './cover-art';

/** Square album/collection tile with an overlaid caption (ListRow variant). */
@Component({
  selector: 'vb-row-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, VbCover],
  template: `
    <a
      [routerLink]="link()"
      class="vb-snap relative block w-[190px] shrink-0 overflow-hidden rounded-lg"
    >
      <div class="aspect-square">
        <vb-cover [seed]="seed()" [size]="190" [rounded]="false" [fill]="true" />
      </div>
      <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent"></div>
      <div class="absolute inset-x-0 bottom-0 p-2.5">
        <div class="line-clamp-2 text-sm font-bold leading-tight">{{ title() }}</div>
        @if (subtitle()) {
          <div class="mt-0.5 line-clamp-1 text-[11px] text-white/70">{{ subtitle() }}</div>
        }
      </div>
    </a>
  `,
})
export class VbRowCard {
  readonly link = input.required<string[]>();
  readonly seed = input.required<string>();
  readonly title = input.required<string>();
  readonly subtitle = input('');
}
