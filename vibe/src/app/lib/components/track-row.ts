import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { PlayerService } from '../player.service';
import { Track } from '../models';
import { VbIcon } from './icons';
import { VbCover } from './cover-art';

/**
 * 56px track row (ListView equivalent): cover, title, artist, optional
 * index, more button. Tap plays.
 */
@Component({
  selector: 'vb-track-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [VbIcon, VbCover],
  template: `
    <div class="flex items-center gap-3 border-b border-[#252525] py-1.5" [class]="customClass()">
      @if (showIndex()) {
        <span class="w-6 text-center text-[15px] tabular-nums text-text-dim">{{ index() + 1 }}</span>
      }
      <button type="button" class="shrink-0" (click)="play()" [attr.aria-label]="'Play ' + track().title">
        <vb-cover [seed]="track().album" [size]="44" />
      </button>
      <button type="button" class="min-w-0 flex-1 text-left" (click)="play()">
        <div
          class="truncate text-sm font-medium text-text"
          [style.color]="accent() || null"
        >{{ track().title }}</div>
        <div class="mt-0.5 truncate text-xs text-text-muted">{{ track().artist }}</div>
      </button>
      <button type="button" class="p-1 text-text" aria-label="More options">
        <vb-icon name="more-v" [size]="18" />
      </button>
    </div>
  `,
})
export class VbTrackRow {
  readonly track = input.required<Track>();
  readonly index = input(0);
  readonly showIndex = input(false);
  /** Hex color override (albums colorize rows by extracted palette). */
  readonly accent = input<string | undefined>(undefined);
  readonly customClass = input('');

  private readonly player = inject(PlayerService);

  protected play(): void {
    this.player.play(this.track());
  }
}
