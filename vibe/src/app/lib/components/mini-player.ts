import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PlayerService } from '../player.service';
import { VbIcon } from './icons';
import { VbCover } from './cover-art';
import { MarqueeTitle } from './marquee';

/** Floating mini player above the tab bar — tap to open the full sheet. */
@Component({
  selector: 'vb-mini-player',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [VbIcon, VbCover, MarqueeTitle],
  template: `
    @if (p.current(); as track) {
      <button
        type="button"
        class="mx-3 mb-2 flex w-[calc(100%-24px)] items-center gap-3 rounded-xl bg-surface-4 p-2.5 text-left shadow-lg transition-opacity active:opacity-90"
        aria-label="Open now playing"
        (click)="p.openSheet()"
      >
        <vb-cover [seed]="track.album" [size]="40" />
        <span class="min-w-0 flex-1 overflow-hidden">
          <span class="block truncate text-[15px] font-semibold leading-tight" [marquee-title]="track.title">
            {{ track.title }}
          </span>
          <span class="block truncate text-xs text-text-muted">{{ track.artist }}</span>
        </span>
        <span class="flex items-center gap-3" (click)="$event.stopPropagation()">
          <button
            type="button"
            class="p-1 text-text"
            [attr.aria-label]="p.isPlaying() ? 'Pause' : 'Play'"
            (click)="p.toggle()"
          >
            <vb-icon [name]="p.isPlaying() ? 'pause' : 'play'" [size]="22" />
          </button>
          <button type="button" class="p-1 text-text" aria-label="Next track" (click)="p.next()">
            <vb-icon name="next" [size]="20" />
          </button>
        </span>
      </button>
    }
  `,
})
export class VbMiniPlayer {
  protected readonly p = inject(PlayerService);
}
