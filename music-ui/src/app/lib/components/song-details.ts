import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Track } from '../models';
import { MuiIcon } from './icons';
import { MuiCoverArt } from './cover-art';
import { formatTime } from '../utils';

/** Detailed song information view with a meta grid and quick actions. */
@Component({
  selector: 'mui-song-details',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MuiIcon, MuiCoverArt],
  template: `
    <div class="w-full max-w-md rounded-xl border bg-card p-5 shadow-sm">
      <div class="flex items-start gap-4">
        <mui-cover-art [seed]="track().title" [size]="96" />
        <div class="min-w-0 flex-1">
          <h3 class="truncate text-lg font-bold">{{ track().title }}</h3>
          <p class="truncate text-sm text-muted-foreground">{{ track().artist }}</p>
          <p class="mt-0.5 truncate text-xs text-muted-foreground/80">
            {{ track().album }} • {{ formatTime(track().duration) }}
          </p>
          <div class="mt-2.5 flex gap-1.5">
            <button
              type="button"
              class="flex items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground transition-transform hover:scale-105"
              (click)="play.emit()"
            >
              <mui-icon name="play" [size]="13" /> Play
            </button>
            <button
              type="button"
              class="like-btn"
              [class.on]="liked()"
              [attr.aria-pressed]="liked()"
              aria-label="Like"
              (click)="likeToggle.emit(!liked())"
            >
              <mui-icon name="heart" [size]="15" />
            </button>
            <button type="button" class="like-btn" aria-label="Download" (click)="download.emit()">
              <mui-icon name="download" [size]="15" />
            </button>
          </div>
        </div>
      </div>

      <dl class="mt-5 grid grid-cols-3 gap-x-4 gap-y-3 border-t border-border pt-4 text-sm">
        @for (item of metaItems(); track item.label) {
          <div>
            <dt class="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              {{ item.label }}
            </dt>
            <dd class="mt-0.5 font-medium">{{ item.value }}</dd>
          </div>
        }
      </dl>
    </div>
  `,
  styles: `
    .like-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 2rem;
      height: 2rem;
      border-radius: 9999px;
      border: 1px solid var(--border);
      color: var(--muted-foreground);
      transition: all 0.15s ease;
    }
    .like-btn:hover {
      color: var(--foreground);
      border-color: var(--ring);
    }
    .like-btn.on {
      color: var(--primary);
      border-color: var(--primary);
    }
  `,
})
export class MuiSongDetails {
  readonly track = input.required<Track>();
  readonly liked = input(false);

  readonly play = output<void>();
  readonly download = output<void>();
  readonly likeToggle = output<boolean>();

  protected readonly formatTime = formatTime;

  protected readonly metaItems = computed(() => {
    const t = this.track();
    return [
      { label: 'BPM', value: t.bpm ? String(t.bpm) : '—' },
      { label: 'Key', value: t.key ?? '—' },
      { label: 'Genre', value: t.genre ?? '—' },
      { label: 'Album', value: t.album },
      { label: 'Duration', value: formatTime(t.duration) },
      { label: 'ISRC', value: `MOCK-${t.id.replace('T', '')}` },
    ];
  });
}
