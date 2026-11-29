import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { cn, hashString } from '../utils';

export type PresenceStatus = 'online' | 'away' | 'busy' | 'offline';

const DOT_COLORS: Record<PresenceStatus, string> = {
  online: 'var(--success)',
  away: 'var(--warning)',
  busy: 'var(--destructive)',
  offline: 'var(--muted-foreground)',
};

/** Avatar + real-time presence indicator dot (and optional label/count). */
@Component({
  selector: 'mui-presence-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="inline-flex items-center gap-2">
      <span class="relative inline-flex" [style.width.px]="size()" [style.height.px]="size()">
        <span
          class="flex size-full items-center justify-center rounded-full font-semibold text-white"
          [style.background]="'oklch(0.55 0.18 ' + hue() + ')'"
          [style.font-size.px]="size() * 0.38"
          aria-hidden="true"
        >
          {{ initials() }}
        </span>
        <span
          class="absolute bottom-0 right-0 block rounded-full border-2 border-card"
          [style.width.px]="size() * 0.3"
          [style.height.px]="size() * 0.3"
          [style.background]="dotColor()"
          [attr.aria-label]="status()"
          title="{{ name() }} — {{ status() }}"
        ></span>
      </span>
      @if (showLabel()) {
        <span class="text-xs">
          <span class="font-medium">{{ name() }}</span>
          @if (count()) {
            <span class="ml-1 rounded-full bg-muted px-1.5 py-0.5 text-[10px] tabular-nums text-muted-foreground">
              {{ count() }}
            </span>
          }
        </span>
      }
    </div>
  `,
})
export class MuiPresenceBadge {
  readonly name = input.required<string>();
  readonly status = input<PresenceStatus>('online');
  readonly size = input(32);
  readonly showLabel = input(false);
  /** Optional counter (e.g. unread messages). */
  readonly count = input(0);
  readonly customClass = input('');

  protected readonly hue = computed(() => hashString(this.name()) % 360);
  protected readonly dotColor = computed(() => DOT_COLORS[this.status()]);
  protected readonly initials = computed(() =>
    this.name().split(/\s+/).map((w) => w.charAt(0)).slice(0, 2).join('').toUpperCase(),
  );
  protected readonly cn = cn;
}
