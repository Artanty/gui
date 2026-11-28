import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Menu as NgMenu, MenuTrigger } from '@angular/aria/menu';
import { UiButton } from '../lib/ui/button';
import { UiInput } from '../lib/ui/input';
import { UiLabel } from '../lib/ui/label';
import { UiSelect } from '../lib/ui/select';
import { UiSwitch } from '../lib/ui/switch';
import { UiCheckbox } from '../lib/ui/checkbox';
import { UiBadge } from '../lib/ui/badge';
import {
  UiCard,
  UiCardContent,
  UiCardDescription,
  UiCardFooter,
  UiCardHeader,
  UiCardTitle,
} from '../lib/ui/card';
import {
  UiDropdown,
  UiDropdownItem,
  UiDropdownLabel,
  UiDropdownPanel,
  UiDropdownSeparator,
} from '../lib/ui/dropdown-menu';

@Component({
  selector: 'app-showcase',
  templateUrl: './showcase.html',
  styleUrl: './showcase.scss',
  imports: [
    FormsModule,
    NgMenu,
    UiButton,
    UiInput,
    UiLabel,
    UiSelect,
    UiSwitch,
    UiCheckbox,
    UiBadge,
    UiCard,
    UiCardHeader,
    UiCardTitle,
    UiCardDescription,
    UiCardContent,
    UiCardFooter,
    UiDropdown,
    UiDropdownPanel,
    UiDropdownItem,
    UiDropdownLabel,
    UiDropdownSeparator,
    MenuTrigger,
  ],
})
export class Showcase {
  protected readonly switchOn = signal(false);
  protected readonly newsletter = signal(true);
  protected readonly selectValue = signal('light');
  protected readonly lastMenuAction = signal<string | null>(null);

  protected onMenuAction(value: unknown): void {
    this.lastMenuAction.set(String(value));
  }
}
