import { Component, inject, signal } from '@angular/core';
import { ThemeService } from './theme.service';
import { Showcase } from './components/showcase';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
  imports: [Showcase],
})
export class App {
  protected readonly theme = inject(ThemeService);

  /** Swatches written into --aui-primary-color for the whole showcase. */
  protected readonly colors = [
    'hsl(204 88% 52%)',
    'hsl(0 0% 10%)',
    'hsl(29 100% 48%)',
    'hsl(332 92% 52%)',
    'hsl(160 95% 44%)',
    'hsl(252 96% 54%)',
  ];
  protected readonly primary = signal(this.colors[0]);
}
