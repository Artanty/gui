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
import { UiAlert, UiAlertDescription, UiAlertTitle } from '../lib/ui/alert';
import { UiAvatar, UiAvatarFallback } from '../lib/ui/avatar';
import { UiProgress } from '../lib/ui/progress';
import { UiSlider } from '../lib/ui/slider';
import { UiSkeleton } from '../lib/ui/skeleton';
import { UiTabs, UiTab, UiTabPanel } from '../lib/ui/tabs';
import {
  UiAccordion,
  UiAccordionItem,
  UiAccordionTrigger,
  UiAccordionPanel,
} from '../lib/ui/accordion';
import {
  UiTable,
  UiTableHeader,
  UiTableBody,
  UiTableRow,
  UiTableHead,
  UiTableCell,
} from '../lib/ui/table';
import { UiPagination } from '../lib/ui/pagination';
import { UiRadio } from '../lib/ui/radio';
import { UiRate } from '../lib/ui/rate';
import { UiSteps } from '../lib/ui/steps';
import {
  UiTimeline,
  UiTimelineItem,
  UiTimelineTitle,
  UiTimelineTime,
} from '../lib/ui/timeline';
import { UiTooltip } from '../lib/ui/tooltip';
import { UiSeparator } from '../lib/ui/separator';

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
    UiAlert,
    UiAlertTitle,
    UiAlertDescription,
    UiAvatar,
    UiAvatarFallback,
    UiProgress,
    UiSlider,
    UiSkeleton,
    UiTabs,
    UiTab,
    UiTabPanel,
    UiAccordion,
    UiAccordionItem,
    UiAccordionTrigger,
    UiAccordionPanel,
    UiTable,
    UiTableHeader,
    UiTableBody,
    UiTableRow,
    UiTableHead,
    UiTableCell,
    UiPagination,
    UiRadio,
    UiRate,
    UiSteps,
    UiTimeline,
    UiTimelineItem,
    UiTimelineTitle,
    UiTimelineTime,
    UiTooltip,
    UiSeparator,
  ],
})
export class Showcase {
  protected readonly switchOn = signal(false);
  protected readonly newsletter = signal(true);
  protected readonly selectValue = signal('light');
  protected readonly lastMenuAction = signal<string | null>(null);
  protected readonly activeTab = signal('account');
  protected readonly accordionOpen = signal<string | null>('item-1');
  protected readonly page = signal(2);
  protected readonly totalPages = signal(9);
  protected readonly currentStep = signal(1);
  protected readonly rating = signal(3);
  protected readonly plan = signal('pro');
  protected readonly volume = signal(60);

  protected onMenuAction(value: unknown): void {
    this.lastMenuAction.set(String(value));
  }
}
