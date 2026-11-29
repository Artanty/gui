import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { Location } from '@angular/common';
import { PlayerService } from '../lib/player.service';
import { TRACKS } from '../lib/data/mock-data';
import { VbCover } from '../lib/components/cover-art';
import { VbIcon } from '../lib/components/icons';
import { formatTime } from '../lib/utils';

/**
 * Shorts-style full-screen feed (SampleScreen/MusicShorts equivalent):
 * vertical snap paging over looping "canvas" tiles with synced playback.
 */
@Component({
  selector: 'vb-shorts',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [VbCover, VbIcon],
  template: `
    <div class="relative h-full w-full overflow-hidden bg-black">
      <div
        #scroller
        class="h-full w-full snap-y snap-mandatory overflow-y-auto"
        (scroll)="onScroll($event)"
      >
        @for (track of feed(); track track.id) {
          <section class="relative flex h-full w-full snap-start items-center justify-center">
            <div class="absolute inset-0 opacity-70 blur-2xl">
              <vb-cover [seed]="track.album" [size]="600" [rounded]="false" [fill]="true" />
            </div>
            <div class="absolute inset-0 bg-black/40"></div>

            <div class="absolute left-4 top-4 z-10">
              <button type="button" class="p-1.5 text-white" aria-label="Back" (click)="back()">
                <vb-icon name="chevron-back" [size]="22" />
              </button>
            </div>
            <div class="absolute top-4 z-10 text-sm font-bold tracking-wide">Explore</div>

            <div class="relative z-10 w-64 text-center">
              <div class="mx-auto aspect-square w-56 overflow-hidden rounded-2xl shadow-2xl">
                <vb-cover [seed]="track.album" [size]="240" [rounded]="false" [fill]="true" />
              </div>
              <div class="mt-3 text-sm font-bold">{{ track.title }}</div>
              <div class="text-xs text-white/70">{{ track.artist }}</div>
              <div class="mx-auto mt-3 w-40">
                <div class="h-1 w-full overflow-hidden rounded-full bg-white/25">
                  <div
                    class="h-full rounded-full bg-white transition-[width] duration-250"
                    [style.width.%]="track.id === p.current()?.id ? p.progress() * 100 : 0"
                  ></div>
                </div>
              </div>
            </div>

            <div class="absolute right-5 bottom-24 z-10 flex flex-col items-center gap-6 text-white">
              <button type="button" aria-label="Like">
                <vb-icon name="heart-outline" [size]="26" />
              </button>
              <button type="button" aria-label="Share">
                <vb-icon name="share" [size]="24" />
              </button>
              <button
                type="button"
                class="flex size-12 items-center justify-center rounded-full bg-white text-black"
                [attr.aria-label]="isActive(track.id) ? 'Pause' : 'Play'"
                (click)="toggle(track)"
              >
                <vb-icon [name]="isActive(track.id) ? 'pause' : 'play'" [size]="22" />
              </button>
            </div>
          </section>
        }
      </div>
    </div>
  `,
})
export class VbShorts {
  readonly id = input<string | undefined>(undefined);

  protected readonly p = inject(PlayerService);
  private readonly location = inject(Location);
  private readonly scroller = viewChild<ElementRef<HTMLDivElement>>('scroller');
  /** Index of the tile currently ≥50% visible. */
  protected readonly currentIndex = signal(0);
  private readonly programmaticScroll = signal(false);

  protected readonly feed = computed(() => TRACKS.slice(0, 5));
  protected readonly formatTime = formatTime;

  constructor() {
    // Jump to the requested video once rendered, then autoplay it.
    effect(() => {
      const index = Math.max(0, this.feed().findIndex((t) => t.id === this.id()));
      const el = this.scroller()?.nativeElement;
      if (el && el.scrollHeight > 0) {
        const target = index * el.clientHeight;
        if (Math.abs(el.scrollTop - target) > 4) {
          this.programmaticScroll.set(true);
          el.scrollTop = target;
          queueMicrotask(() => this.programmaticScroll.set(false));
        }
      }
      const track = this.feed()[this.currentIndex()];
      if (track && this.p.current()?.id !== track.id) this.p.play(track, this.feed());
    });
  }

  protected isActive(id: string): boolean {
    return this.p.current()?.id === id && this.p.isPlaying();
  }

  protected toggle(track: (typeof TRACKS)[number]): void {
    this.p.togglePlay(track, this.feed());
  }

  protected back(): void {
    this.p.isPlaying.set(false);
    this.location.back();
  }

  protected onScroll(event: Event): void {
    if (this.programmaticScroll()) return;
    const el = event.target as HTMLElement;
    const index = Math.round(el.scrollTop / el.clientHeight);
    if (index !== this.currentIndex() && index >= 0 && index < this.feed().length) {
      this.currentIndex.set(index);
      this.p.play(this.feed()[index], this.feed());
    }
  }
}
