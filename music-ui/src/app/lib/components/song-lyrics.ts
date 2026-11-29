import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { Track } from '../models';
import { MuiIcon } from './icons';
import { MuiCoverArt } from './cover-art';

/**
 * Lyrics display with time-synced highlighting. The active line is derived
 * from the playback `position` proportionally across the lyric lines, and
 * the container auto-scrolls to keep it centered.
 */
@Component({
  selector: 'mui-song-lyrics',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MuiCoverArt],
  template: `
    <div class="w-full max-w-sm rounded-xl border bg-card p-5 shadow-sm">
      <div class="flex items-center gap-3">
        <mui-cover-art [seed]="track().title" [size]="44" />
        <div class="min-w-0 flex-1">
          <div class="truncate text-sm font-semibold">{{ track().title }}</div>
          <div class="truncate text-xs text-muted-foreground">{{ track().artist }}</div>
        </div>
        <div class="flex items-center gap-1">
          <button type="button" class="fs-btn" aria-label="Smaller text" (click)="zoom(-1)">
            A-
          </button>
          <button type="button" class="fs-btn" aria-label="Larger text" (click)="zoom(1)">
            A+
          </button>
        </div>
      </div>

      <div
        #container
        class="mt-4 h-64 overflow-y-auto scroll-smooth pr-1"
        role="log"
        aria-label="Song lyrics"
      >
        @if (lines().length === 0) {
          <p class="py-10 text-center text-sm text-muted-foreground">
            No lyrics available for this track
          </p>
        }
        @for (line of lines(); track $index) {
          <p
            class="py-1.5 leading-snug transition-colors duration-300"
            [style.font-size.px]="fontSize()"
            [class.font-semibold]="$index === activeLine()"
            [class.text-foreground]="$index === activeLine()"
            [class.text-muted-foreground]="$index !== activeLine()"
            [class.opacity-50]="$index !== activeLine()"
          >
            {{ line }}
          </p>
        }
      </div>
    </div>
  `,
  styles: `
    .fs-btn {
      border-radius: 9999px;
      border: 1px solid var(--border);
      padding: 0.125rem 0.5rem;
      font-size: 0.6875rem;
      color: var(--muted-foreground);
      transition: all 0.15s ease;
    }
    .fs-btn:hover {
      color: var(--foreground);
      border-color: var(--ring);
    }
  `,
})
export class MuiSongLyrics {
  readonly track = input.required<Track>();
  /** Current playback position in seconds (drives the synced highlight). */
  readonly position = input(0);

  private readonly container = viewChild<ElementRef<HTMLDivElement>>('container');
  protected readonly fontSize = signal(15);
  protected readonly activeLine = signal(-1);
  protected readonly lines = signal<string[]>([]);

  constructor() {
    // Reset lyrics when the track changes.
    effect(() => {
      this.lines.set(this.track().lyrics ?? []);
    });
    // Derive the active line from proportional progress.
    effect(() => {
      const lines = this.lines();
      if (!lines.length) {
        this.activeLine.set(-1);
        return;
      }
      const t = this.track();
      const fraction = Math.min(0.999, Math.max(0, this.position() / (t.duration || 1)));
      const index = Math.floor(fraction * lines.length);
      if (index !== this.activeLine()) {
        this.activeLine.set(index);
        // Auto-scroll: keep the active line in view.
        queueMicrotask(() => {
          const el = this.container()?.nativeElement;
          const target = el?.children[index] as HTMLElement | undefined;
          if (el && target) {
            el.scrollTo({ top: target.offsetTop - el.clientHeight / 2 + target.clientHeight / 2 });
          }
        });
      }
    });
  }

  protected zoom(direction: 1 | -1): void {
    this.fontSize.update((size) => Math.min(24, Math.max(12, size + direction)));
  }
}
