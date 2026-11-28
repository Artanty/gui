import { Component, inject, signal } from '@angular/core';
import { ThemeService } from '../lib/theme/theme.service';
import { toHex } from '../lib/theme/color';
import { TOKEN_NAMES, TokenName } from '../lib/theme/presets';
import { UiButton } from '../lib/ui/button';
import { UiCard, UiCardContent, UiCardDescription, UiCardHeader, UiCardTitle } from '../lib/ui/card';
import { UiBadge } from '../lib/ui/badge';

@Component({
  selector: 'app-theme-configurator',
  templateUrl: './theme-configurator.html',
  styleUrl: './theme-configurator.scss',
  imports: [
    UiButton,
    UiCard,
    UiCardHeader,
    UiCardTitle,
    UiCardDescription,
    UiCardContent,
    UiBadge,
  ],
})
export class ThemeConfigurator {
  protected readonly theme = inject(ThemeService);
  protected readonly tokenNames = TOKEN_NAMES;
  protected readonly copyState = signal<'idle' | 'ok'>('idle');

  protected hex(name: TokenName): string {
    return toHex(this.theme.tokenValue(name));
  }

  protected onColor(name: TokenName, event: Event): void {
    this.theme.setToken(name, (event.target as HTMLInputElement).value);
  }

  protected onRadius(event: Event): void {
    this.theme.radius.set(Number((event.target as HTMLInputElement).value));
  }

  protected async copyCss(): Promise<void> {
    const css = this.theme.copyCss();
    try {
      await navigator.clipboard.writeText(css);
    } catch {
      // Clipboard permission denied — fall back to a temporary textarea.
      const ta = document.createElement('textarea');
      ta.value = css;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    this.copyState.set('ok');
    setTimeout(() => this.copyState.set('idle'), 1500);
  }
}
