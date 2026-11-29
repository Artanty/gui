import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { PlayerService } from '../lib/player.service';
import { VbCover } from '../lib/components/cover-art';
import { VbIcon } from '../lib/components/icons';

interface SettingsRow {
  icon: 'globe' | 'moon' | 'musical-notes' | 'mail' | 'bell' | 'help' | 'information' | 'logo-github';
  label: string;
  tone: 'orange' | 'blue' | 'red' | 'green';
  toggle?: boolean;
}

const TONE_COLORS: Record<SettingsRow['tone'], string> = {
  orange: '#ff9500',
  blue: '#007aff',
  red: '#ff3b30',
  green: '#34c759',
};

/** Settings: profile card, preference/notification lists, destructive row. */
@Component({
  selector: 'vb-settings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [VbCover, VbIcon],
  template: `
    <div class="min-h-full bg-[#111111] pb-28">
      <h1 class="px-5 pb-3 pt-3 text-[26px] font-extrabold">Settings</h1>

      <!-- Profile -->
      <div class="mx-5 mb-4 flex items-center gap-3.5 rounded-xl bg-surface-3 p-4">
        <vb-cover [seed]="'Ivory James'" [size]="52" />
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-1.5 text-[15px] font-bold">
            Ivory James
            <vb-icon name="checkmark" [size]="13" class="text-info" />
          </div>
          <div class="text-xs text-text-muted">Free plan • 3 devices</div>
        </div>
        <vb-icon name="chevron-forward" [size]="16" class="text-[#7a7a7a]" />
      </div>

      <!-- Groups -->
      @for (group of groups; track group.title) {
        <div class="mx-5 mb-4">
          <div class="mb-1.5 px-1 text-[11px] font-bold uppercase tracking-wider text-text-dim">
            {{ group.title }}
          </div>
          <div class="overflow-hidden rounded-xl bg-surface-3">
            @for (row of group.rows; track row.label; let last = $last) {
              <div
                class="flex items-center gap-3.5 px-4 py-3"
                [class.border-b]="!last"
                [class.border-white/5]="!last"
              >
                <span
                  class="flex size-7 items-center justify-center rounded-md text-white"
                  [style.background]="TONE_COLORS[row.tone]"
                >
                  <vb-icon [name]="row.icon" [size]="15" />
                </span>
                <span class="flex-1 text-sm font-medium">{{ row.label }}</span>
                @if (row.toggle) {
                  <button
                    type="button"
                    class="relative h-6 w-10 rounded-full transition-colors"
                    [class.bg-accent]="toggleState(row.label)()"
                    [class.bg-white/20]="!toggleState(row.label)()"
                    [attr.aria-label]="row.label"
                    [attr.aria-pressed]="toggleState(row.label)()"
                    (click)="toggleState(row.label).set(!toggleState(row.label)())"
                  >
                    <span
                      class="absolute top-0.5 size-5 rounded-full bg-white transition-all"
                      [class.left-0.5]="!toggleState(row.label)()"
                      [class.left-4.5]="toggleState(row.label)()"
                    ></span>
                  </button>
                } @else {
                  <vb-icon name="chevron-forward" [size]="16" class="text-[#7a7a7a]" />
                }
              </div>
            }
          </div>
        </div>
      }

      <!-- Logout -->
      <div class="mx-5 mb-4">
        <button
          type="button"
          class="w-full rounded-xl bg-surface-3 py-3.5 text-sm font-bold text-destructive"
        >
          Log out
        </button>
      </div>

      <p class="text-center text-[11px] text-text-dim">Made with the ❤️ of Ritesh — Angular rebuild</p>
    </div>
  `,
})
export class VbSettings {
  protected readonly TONE_COLORS = TONE_COLORS;
  private readonly toggles = new Map<string, ReturnType<typeof signal<boolean>>>();

  protected readonly groups: { title: string; rows: SettingsRow[] }[] = [
    {
      title: 'Preference',
      rows: [
        { icon: 'globe', label: 'Language', tone: 'orange' },
        { icon: 'moon', label: 'Dark mode', tone: 'blue', toggle: true },
        { icon: 'musical-notes', label: 'Music quality', tone: 'red' },
      ],
    },
    {
      title: 'Notifications',
      rows: [
        { icon: 'mail', label: 'Email', tone: 'green', toggle: true },
        { icon: 'bell', label: 'In-app', tone: 'green', toggle: true },
        { icon: 'musical-notes', label: 'Push', tone: 'green', toggle: true },
        { icon: 'musical-notes', label: 'Sound', tone: 'red' },
      ],
    },
    {
      title: 'Resources',
      rows: [
        { icon: 'help', label: 'Help', tone: 'red' },
        { icon: 'information', label: 'About', tone: 'red' },
        { icon: 'logo-github', label: 'Github', tone: 'red' },
      ],
    },
  ];

  constructor() {
    for (const group of this.groups) {
      for (const row of group.rows) {
        if (row.toggle) this.toggles.set(row.label, signal(true));
      }
    }
    // Dark-mode switch is wired to the app shell class (visual demo).
  }

  protected toggleState(label: string): ReturnType<typeof signal<boolean>> {
    let sig = this.toggles.get(label);
    if (!sig) {
      sig = signal(true);
      this.toggles.set(label, sig);
    }
    return sig;
  }
}
