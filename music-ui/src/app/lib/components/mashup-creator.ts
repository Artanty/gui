import { ChangeDetectionStrategy, Component, computed, input, model, output, signal } from '@angular/core';
import { Track } from '../models';
import { MuiIcon } from './icons';
import { MuiCoverArt } from './cover-art';
import { formatTime } from '../utils';

type MashupTab = 'Overview' | 'Timing & Tempo' | 'Stems' | 'Sections';

const SECTIONS = ['Intro', 'Verse', 'Chorus', 'Bridge'] as const;

/**
 * Mashup creator: combine track A (vocals) with track B (instrumentals),
 * with timing/tempo sync, per-source stem gains and section layout.
 */
@Component({
  selector: 'mui-mashup-creator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MuiIcon, MuiCoverArt],
  template: `
    <div class="w-full max-w-md rounded-xl border bg-card p-5 shadow-sm">
      <h3 class="text-sm font-semibold">Mashup Creator</h3>

      <div class="mt-3 flex gap-1 rounded-lg bg-muted p-0.5 text-xs">
        @for (tab of tabs; track tab) {
          <button
            type="button"
            class="flex-1 rounded-md px-2 py-1.5 font-medium transition-colors"
            [class.bg-card]="activeTab() === tab"
            [class.shadow-sm]="activeTab() === tab"
            [class.text-foreground]="activeTab() === tab"
            [class.text-muted-foreground]="activeTab() !== tab"
            (click)="activeTab.set(tab)"
          >
            {{ tab }}
          </button>
        }
      </div>

      @switch (activeTab()) {
        @case ('Overview') {
          <div class="mt-4 flex items-center justify-center gap-3">
            <div class="text-center">
              <mui-cover-art [seed]="trackA().title" [size]="72" />
              <div class="mt-1.5 w-20 truncate text-[11px] text-muted-foreground">{{ trackA().title }}</div>
            </div>
            <span class="text-lg font-bold text-muted-foreground">×</span>
            <div class="text-center">
              <mui-cover-art [seed]="trackB().title" [size]="72" />
              <div class="mt-1.5 w-20 truncate text-[11px] text-muted-foreground">{{ trackB().title }}</div>
            </div>
          </div>
          <h4 class="mt-3 text-center text-sm font-bold">
            {{ trackA().title }} × {{ trackB().title }}
          </h4>
          <p class="text-center text-xs text-muted-foreground">
            {{ trackA().title }} vocals + {{ trackB().title }} instrumentals
          </p>
          <div class="mt-3 flex justify-center gap-2">
            <button type="button" class="chip" (click)="zoom.update((z) => Math.max(0.5, z - 0.25))">
              <mui-icon name="close" [size]="11" /> Zoom Out
            </button>
            <button type="button" class="chip" (click)="zoom.update((z) => Math.min(4, z + 0.25))">
              <mui-icon name="plus" [size]="11" /> Zoom In
            </button>
          </div>
        }
        @case ('Timing & Tempo') {
          <div class="mt-4 grid grid-cols-2 gap-3 text-center">
            <div class="rounded-lg bg-muted p-3">
              <div class="text-[10px] uppercase tracking-wider text-muted-foreground">Track A</div>
              <div class="text-lg font-bold">{{ trackA().bpm ?? '—' }} BPM</div>
            </div>
            <div class="rounded-lg bg-muted p-3">
              <div class="text-[10px] uppercase tracking-wider text-muted-foreground">Track B</div>
              <div class="text-lg font-bold">{{ trackB().bpm ?? '—' }} BPM</div>
            </div>
          </div>
          <label class="mt-4 block text-xs font-medium text-muted-foreground">
            Tempo stretch: {{ stretch() }}%
          </label>
          <input
            type="range"
            class="mui-range mt-1.5 w-full"
            min="50"
            max="150"
            step="1"
            [value]="stretch()"
            [style.--mui-fill]="stretchPct()"
            aria-label="Tempo stretch percent"
            (input)="onStretch($event)"
          />
          <button type="button" class="chip mx-auto mt-3 block" (click)="autoSync()">
            Auto-sync tempo
          </button>
        }
        @case ('Stems') {
          <div class="mt-4 space-y-4">
            <div>
              <label class="text-xs font-medium text-muted-foreground">
                Vocals — {{ trackA().title }}: {{ Math.round(stemAGain() * 100) }}%
              </label>
              <input
                type="range"
                class="mui-range mt-1.5 w-full"
                min="0" max="1" step="0.01"
                [value]="stemAGain()"
                [style.--mui-fill]="gainPct(stemAGain())"
                aria-label="Track A vocal gain"
                (input)="onGain('a', $event)"
              />
            </div>
            <div>
              <label class="text-xs font-medium text-muted-foreground">
                Instrumentals — {{ trackB().title }}: {{ Math.round(stemBGain() * 100) }}%
              </label>
              <input
                type="range"
                class="mui-range mt-1.5 w-full"
                min="0" max="1" step="0.01"
                [value]="stemBGain()"
                [style.--mui-fill]="gainPct(stemBGain())"
                aria-label="Track B instrumental gain"
                (input)="onGain('b', $event)"
              />
            </div>
          </div>
        }
        @case ('Sections') {
          <ul class="mt-4 space-y-1.5">
            @for (section of SECTIONS; track section) {
              <li class="flex items-center gap-3 rounded-lg bg-muted px-3 py-2">
                <span class="w-14 text-xs font-semibold">{{ section }}</span>
                <span class="flex-1 text-[11px] text-muted-foreground">
                  {{ section === 'Intro' ? trackA().title : trackB().title }} —
                  {{ sectionStart(section) }}s
                </span>
                <input type="checkbox" class="size-3.5 accent-[var(--primary)]" checked
                  [attr.aria-label]="'Include ' + section" />
              </li>
            }
          </ul>
        }
      }

      <div class="mt-5 flex items-center gap-2">
        <button
          type="button"
          class="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105"
          [attr.aria-label]="isPlaying() ? 'Pause mashup' : 'Play mashup'"
          (click)="playPause.emit()"
        >
          <mui-icon [name]="isPlaying() ? 'pause' : 'play'" [size]="16" />
        </button>
        <input
          type="range"
          class="mui-range h-1.5 flex-1"
          min="0"
          [max]="totalDuration()"
          step="0.1"
          [value]="position()"
          [style.--mui-fill]="fillPct()"
          aria-label="Mashup position"
          (input)="onSeek($event)"
        />
        <span class="text-[11px] tabular-nums text-muted-foreground">{{ totalLabel() }}</span>
        <button
          type="button"
          class="flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-transform hover:scale-105"
          (click)="saveMashup.emit()"
        >
          Save Mashup
        </button>
      </div>
    </div>
  `,
  styles: `
    .chip {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      border-radius: 9999px;
      border: 1px solid var(--border);
      padding: 0.3125rem 0.75rem;
      font-size: 0.6875rem;
      font-weight: 500;
      color: var(--muted-foreground);
      transition: all 0.15s ease;
    }
    .chip:hover {
      color: var(--foreground);
      border-color: var(--ring);
    }
  `,
})
export class MuiMashupCreator {
  readonly trackA = input.required<Track>();
  readonly trackB = input.required<Track>();
  readonly isPlaying = input(false);
  readonly position = input(0);
  readonly zoom = model(1);
  /** Tempo stretch for track A in percent (100 = original). */
  readonly stretch = model(100);
  readonly stemAGain = model(0.9);
  readonly stemBGain = model(0.8);

  readonly playPause = output<void>();
  readonly seek = output<number>();
  readonly saveMashup = output<void>();

  protected readonly tabs: readonly MashupTab[] = ['Overview', 'Timing & Tempo', 'Stems', 'Sections'];
  protected readonly activeTab = signal<MashupTab>('Overview');
  protected readonly SECTIONS = SECTIONS;
  protected readonly Math = Math;

  protected readonly totalDuration = computed(
    () => Math.min(this.trackA().duration, this.trackB().duration),
  );
  protected readonly totalLabel = computed(() => formatTime(this.totalDuration()));
  protected readonly fillPct = computed(
    () => `${Math.min(100, (this.position() / (this.totalDuration() || 1)) * 100)}%`,
  );
  protected readonly stretchPct = computed(() => `${((this.stretch() - 50) / 100) * 100}%`);

  protected gainPct(gain: number): string {
    return `${Math.round(gain * 100)}%`;
  }

  protected sectionStart(section: (typeof SECTIONS)[number]): number {
    const total = this.totalDuration();
    const index = SECTIONS.indexOf(section);
    return Math.round((total / SECTIONS.length) * index);
  }

  protected onStretch(event: Event): void {
    this.stretch.set(Number((event.target as HTMLInputElement).value));
  }

  protected onGain(which: 'a' | 'b', event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    if (which === 'a') this.stemAGain.set(value);
    else this.stemBGain.set(value);
  }

  protected onSeek(event: Event): void {
    this.seek.emit(Number((event.target as HTMLInputElement).value));
  }

  protected autoSync(): void {
    const a = this.trackA().bpm;
    const b = this.trackB().bpm;
    if (a && b) this.stretch.set(Math.round((a / b) * 100));
  }
}
