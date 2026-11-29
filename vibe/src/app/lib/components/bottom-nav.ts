import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { VbIcon } from './icons';

/** Bottom tab bar: Home / Search / Library / Settings with a blurred backdrop. */
@Component({
  selector: 'vb-bottom-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, VbIcon],
  template: `
    <nav class="border-t border-white/5 bg-[#141414]/80 backdrop-blur-xl">
      <div class="grid grid-cols-4 pt-2 pb-4">
        @for (tab of tabs; track tab.link) {
          <a
            [routerLink]="tab.link"
            routerLinkActive="text-text"
            class="flex flex-col items-center gap-1 py-1 text-text-muted transition-colors"
            [routerLinkActiveOptions]="{ exact: tab.exact }"
          >
            <vb-icon [name]="tab.icon" [size]="22" />
            <span class="text-[10px] font-medium">{{ tab.label }}</span>
          </a>
        }
      </div>
    </nav>
  `,
})
export class VbBottomNav {
  protected readonly tabs = [
    { link: '/home', label: 'Home', icon: 'home' as const, exact: true },
    { link: '/search', label: 'Search', icon: 'search' as const, exact: true },
    { link: '/library', label: 'Library', icon: 'library' as const, exact: true },
    { link: '/settings', label: 'Settings', icon: 'settings' as const, exact: true },
  ];
}
