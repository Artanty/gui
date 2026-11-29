import { Component, HostListener, effect, inject } from '@angular/core';
import { ThemeService } from './lib/theme/theme.service';
import { ThemeConfigurator } from './components/theme-configurator';
import { Showcase } from './components/showcase';
import { UiBadge } from './lib/ui/badge';
import { UiButton } from './lib/ui/button';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
  imports: [ThemeConfigurator, Showcase, UiBadge, UiButton],
})
export class App {
  protected readonly theme = inject(ThemeService);

  constructor() {
    // S178 relay: mirror every theme mutation to the drum builder's server
    // (drum_web :8080, /api/theme). The /builder page's 🎨 Pull reads it
    // back from there — localStorage can't serve this cross-origin, and a
    // third-party iframe gets a partitioned (empty) store. Fire-and-forget:
    // an offline drum builder must never break the kit.
    effect(() => {
      const snapshot = [
        this.theme.mode(),
        this.theme.tokens(),
        this.theme.radius(),
        this.theme.layout(),
        this.theme.enabledGroups(),
      ];
      const preset = this.theme.encodePreset();
      fetch('http://127.0.0.1:8080/api/theme', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ preset }),
      }).catch(() => {
        /* drum builder offline — nothing to sync into */
      });
    });
  }

  /** Global shortcut: press R to randomize (ignored while typing in a field). */
  @HostListener('document:keydown.r', ['$event'])
  onRandomizeShortcut(event: Event): void {
    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        target.isContentEditable)
    ) {
      return;
    }
    this.theme.randomize();
  }
}
