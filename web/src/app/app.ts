import { Component, HostListener, inject } from '@angular/core';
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
