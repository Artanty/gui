import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { PlayerService } from './lib/player.service';
import { VbBottomNav } from './lib/components/bottom-nav';
import { VbMiniPlayer } from './lib/components/mini-player';
import { VbPlayerSheet } from './lib/components/player-sheet';
import { TAB_ROUTES } from './app.routes';

/**
 * Phone-frame shell: the mobile UI renders inside a 430px column
 * (full-bleed on small screens) with the tab bar + mini player on tab
 * routes, the shorts feed full-screen, and the now-playing sheet overlay.
 */
@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, VbBottomNav, VbMiniPlayer, VbPlayerSheet],
})
export class App {
  private readonly router = inject(Router);
  protected readonly p = inject(PlayerService);

  private readonly url = signal(this.router.url);

  constructor() {
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe((e) => this.url.set(e.urlAfterRedirects));
  }

  protected readonly isShorts = computed(() => this.url().startsWith('/shorts'));
  protected readonly isTabRoute = computed(() =>
    TAB_ROUTES.some((r) => this.url().startsWith(r)),
  );
  protected readonly chromeVisible = computed(
    () => this.isTabRoute() && !this.p.sheetOpen(),
  );
}
