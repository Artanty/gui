import { Component, inject, signal, type WritableSignal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ThemeService, RANDOM_GROUPS, RandomGroup } from '../lib/theme/theme.service';
import { toHex } from '../lib/theme/color';
import { TOKEN_NAMES, TokenName } from '../lib/theme/presets';
import { UiButton } from '../lib/ui/button';
import { UiCard, UiCardContent, UiCardDescription, UiCardHeader, UiCardTitle } from '../lib/ui/card';
import { UiBadge } from '../lib/ui/badge';
import { UiSwitch } from '../lib/ui/switch';
import { UiSelect } from '../lib/ui/select';
import { UiSlider } from '../lib/ui/slider';

@Component({
  selector: 'app-theme-configurator',
  templateUrl: './theme-configurator.html',
  styleUrl: './theme-configurator.scss',
  imports: [
    FormsModule,
    UiButton,
    UiCard,
    UiCardHeader,
    UiCardTitle,
    UiCardDescription,
    UiCardContent,
    UiBadge,
    UiSwitch,
    UiSelect,
    UiSlider,
  ],
})
export class ThemeConfigurator {
  protected readonly theme = inject(ThemeService);
  protected readonly tokenNames = TOKEN_NAMES;
  protected readonly randomGroups = RANDOM_GROUPS;
  protected readonly copyState = signal<'idle' | 'ok'>('idle');
  protected readonly linkState = signal<'idle' | 'ok'>('idle');

  protected hex(name: TokenName): string {
    return toHex(this.theme.tokenValue(name));
  }

  protected onColor(name: TokenName, event: Event): void {
    this.theme.setToken(name, (event.target as HTMLInputElement).value);
  }

  protected onRadius(event: Event): void {
    this.theme.radius.set(Number((event.target as HTMLInputElement).value));
  }

  protected setGroup(group: RandomGroup, enabled: unknown): void {
    this.theme.setGroup(group, enabled === true || enabled === 'true');
  }

  protected async copyCss(): Promise<void> {
    await this.copyText(this.theme.copyCss(), this.copyState);
  }

  protected async copyLink(): Promise<void> {
    await this.copyText(location.href, this.linkState);
  }

  private async copyText(text: string, state: WritableSignal<'idle' | 'ok'>): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard permission denied — fall back to a temporary textarea.
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    state.set('ok');
    setTimeout(() => state.set('idle'), 1500);
  }
}
