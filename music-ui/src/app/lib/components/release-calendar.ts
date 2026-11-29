import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Release } from '../models';
import { MuiCoverArt } from './cover-art';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

/** Upcoming releases grouped by month, with type badges. */
@Component({
  selector: 'mui-release-calendar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MuiCoverArt],
  template: `
    <div class="w-full max-w-md rounded-xl border bg-card shadow-sm">
      <div class="border-b border-border p-4">
        <h3 class="text-sm font-semibold">Release Calendar</h3>
        <p class="text-xs text-muted-foreground">{{ releases().length }} upcoming releases</p>
      </div>
      @for (group of grouped(); track group.month) {
        <div class="px-4 py-3">
          <div class="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {{ group.month }}
          </div>
          <ul class="mt-2 space-y-1">
            @for (release of group.items; track release.id) {
              <li>
                <button
                  type="button"
                  class="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-accent"
                  (click)="releaseSelect.emit(release)"
                >
                  <div class="w-10 shrink-0 text-center">
                    <div class="text-sm font-bold leading-none">{{ day(release.date) }}</div>
                    <div class="text-[10px] text-muted-foreground">{{ weekday(release.date) }}</div>
                  </div>
                  <mui-cover-art [seed]="release.title" [size]="36" />
                  <div class="min-w-0 flex-1">
                    <div class="truncate text-sm font-medium">{{ release.title }}</div>
                    <div class="truncate text-xs text-muted-foreground">{{ release.artist }}</div>
                  </div>
                  <span
                    class="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold"
                    [style]="typeStyle(release.type)"
                  >
                    {{ release.type }}
                  </span>
                </button>
              </li>
            }
          </ul>
        </div>
      }
    </div>
  `,
})
export class MuiReleaseCalendar {
  readonly releases = input.required<Release[]>();
  readonly releaseSelect = output<Release>();

  protected readonly grouped = computed(() => {
    const map = new Map<string, Release[]>();
    for (const release of [...this.releases()].sort((a, b) => a.date.localeCompare(b.date))) {
      const d = new Date(release.date + 'T00:00:00');
      const key = `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(release);
    }
    return [...map.entries()].map(([month, items]) => ({ month, items }));
  });

  protected day(date: string): number {
    return new Date(date + 'T00:00:00').getDate();
  }

  protected weekday(date: string): string {
    return new Date(date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short' });
  }

  protected typeStyle(type: Release['type']): string {
    switch (type) {
      case 'Album':
        return 'background: var(--primary); color: var(--primary-foreground)';
      case 'EP':
        return 'background: var(--accent); color: var(--accent-foreground)';
      default:
        return 'background: var(--muted); color: var(--muted-foreground)';
    }
  }
}
