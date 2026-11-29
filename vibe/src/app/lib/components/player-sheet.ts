import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { PlayerService } from '../player.service';
import { VbIcon } from './icons';
import { VbCover } from './cover-art';
import { MarqueeTitle } from './marquee';
import { formatTime } from '../utils';

/**
 * Full-screen now-playing sheet: cover carousel, marquee title, synced
 * progress, transport + volume controls. Slides up over the app; the tab
 * bar and mini player stay hidden underneath it.
 */
@Component({
  selector: 'vb-player-sheet',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [VbIcon, VbCover, MarqueeTitle],
  template: `
    @if (p.current(); as track) {
      <div class="vb-sheet absolute inset-0 z-30 flex flex-col bg-gradient-to-br from-[#1a1a1a] via-[#141414] to-[#0d0d0d] px-6 pb-6 pt-3">
        <button type="button" class="mx-auto mb-5 h-1.5 w-12 rounded-full bg-white/30" aria-label="Close player" (click)="p.closeSheet()"></button>

        <!-- Cover carousel: horizontal snap of the queue's covers. -->
        <div class="vb-scroll-x -mx-6 flex gap-4 overflow-x-auto px-6 pb-1">
          @for (q of p.queue(); track q.id) {
            <div class="vb-snap aspect-square w-[82%] shrink-0 overflow-hidden rounded-2xl" (click)="p.play(q)">
              <vb-cover [seed]="q.album" [size]="380" [rounded]="false" [fill]="true" />
            </div>
          }
        </div>

        <div class="mt-5">
          <div class="flex items-start justify-between gap-3">
            <div class="min-w-0 flex-1">
              <h2 class="truncate text-xl font-bold" [marquee-title]="track.title">{{ track.title }}</h2>
              <p class="mt-0.5 truncate text-sm text-text-muted">{{ track.album }}</p>
            </div>
            <div class="flex items-center gap-4 pt-1">
              <vb-icon name="star" [size]="20" class="text-text" />
              <vb-icon name="more-v" [size]="20" class="text-text" />
            </div>
          </div>
        </div>

        <div class="mt-5">
          <input
            type="range"
            class="vb-range w-full"
            min="0"
            max="1"
            step="0.001"
            [value]="p.progress()"
            [style.--vb-fill]="fillPct()"
            aria-label="Playback position"
            (input)="onSeek($event)"
          />
          <div class="mt-1.5 flex justify-between text-xs tabular-nums text-text-muted">
            <span>{{ formatTime(p.position()) }}</span>
            <span>-{{ formatTime(remaining()) }}</span>
          </div>
        </div>

        <div class="mt-4 flex items-center justify-center gap-10">
          <button type="button" class="p-2 text-text" aria-label="Previous track" (click)="p.previous()">
            <vb-icon name="prev" [size]="26" />
          </button>
          <button
            type="button"
            class="flex size-16 items-center justify-center rounded-full bg-white text-black shadow-xl transition-transform active:scale-95"
            [attr.aria-label]="p.isPlaying() ? 'Pause' : 'Play'"
            (click)="p.toggle()"
          >
            <vb-icon [name]="p.isPlaying() ? 'pause' : 'play'" [size]="30" />
          </button>
          <button type="button" class="p-2 text-text" aria-label="Next track" (click)="p.next()">
            <vb-icon name="next" [size]="26" />
          </button>
        </div>

        <div class="mt-5 flex items-center gap-2.5">
          <vb-icon name="volume" [size]="18" class="text-text-muted" />
          <input
            type="range"
            class="vb-range h-1 flex-1 opacity-70"
            min="0"
            max="1"
            step="0.01"
            [value]="volume()"
            [style.--vb-fill]="volumeFill()"
            aria-label="Volume"
            (input)="onVolume($event)"
          />
          <vb-icon name="mute" [size]="18" class="text-text-muted" />
        </div>

        <div class="mt-6 flex items-center justify-around text-text-muted">
          <vb-icon name="lyrics" [size]="20" />
          <vb-icon name="share" [size]="20" />
          <vb-icon name="queue" [size]="20" />
        </div>
      </div>
    }
  `,
})
export class VbPlayerSheet {
  protected readonly p = inject(PlayerService);
  protected readonly formatTime = formatTime;

  protected readonly remaining = computed(() => {
    const t = this.p.current();
    return t ? Math.max(0, t.duration - this.p.position()) : 0;
  });
  protected readonly fillPct = computed(() => `${(this.p.progress() * 100).toFixed(1)}%`);
  protected readonly volume = signal(0.8);
  protected readonly volumeFill = computed(() => `${Math.round(this.volume() * 100)}%`);

  protected onSeek(event: Event): void {
    this.p.seekFraction(Number((event.target as HTMLInputElement).value));
  }

  protected onVolume(event: Event): void {
    // Volume is cosmetic in the mock engine; the binding demonstrates the API.
    this.volume.set(Number((event.target as HTMLInputElement).value));
  }
}
