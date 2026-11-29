import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MuiCoverArt } from './cover-art';

/**
 * Generic media information card. Project extra actions (buttons, menus)
 * via the `actions` slot.
 *
 * ```html
 * <mui-media-card title="Midnight Groove" subtitle="The Sound Collective"
 *   meta="2026 • Album" [badge]="New">
 *   <div actions><button>...</button></div>
 * </mui-media-card>
 * ```
 */
@Component({
  selector: 'mui-media-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MuiCoverArt],
  template: `
    <div class="flex w-full max-w-md items-center gap-4 rounded-xl border bg-card p-4 shadow-sm">
      <mui-cover-art [seed]="artSeed() || title()" [size]="64" />
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-2">
          <h3 class="truncate text-sm font-semibold">{{ title() }}</h3>
          @if (badge()) {
            <span class="shrink-0 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">
              {{ badge() }}
            </span>
          }
        </div>
        <p class="truncate text-xs text-muted-foreground">{{ subtitle() }}</p>
        @if (meta()) {
          <p class="mt-1 truncate text-[11px] text-muted-foreground/80">{{ meta() }}</p>
        }
      </div>
      <div class="flex shrink-0 items-center gap-1">
        <ng-content select="[actions]" />
      </div>
    </div>
  `,
})
export class MuiMediaCard {
  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly meta = input('');
  readonly badge = input('');
  /** Cover seed; falls back to the title. */
  readonly artSeed = input('');
}
