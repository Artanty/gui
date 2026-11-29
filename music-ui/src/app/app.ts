import { Component, inject } from '@angular/core';
import { ThemeService } from './lib/theme.service';
import { Showcase } from './components/showcase';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
  imports: [Showcase],
})
export class App {
  protected readonly theme = inject(ThemeService);
}
