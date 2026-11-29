import { Component, Type, input } from '@angular/core';
import { createCustomElement } from '@angular/elements';
import { ThemeService } from '../lib/theme/theme.service';
import { ensureApp } from './theme';
import {
  BadgeVariant,
  ButtonVariant,
  InputVariant,
  SelectVariant,
  UiBadge,
  UiButton,
  UiCard,
  UiCheckbox,
  UiInput,
  UiLabel,
  UiSelect,
  UiSwitch,
} from '../lib/ui';

/**
 * Custom-element wrappers over the kit's primitives, for pages that can't
 * import Angular code (the drum /builder). Content is input-driven (not
 * ng-content) because Angular Elements instantiates the component on
 * createElement — children appended later are never projected.
 */

@Component({
  selector: 'ui-button',
  imports: [UiButton],
  styles: ':host { display: inline-flex; }',
  template: `<button ui-button [variant]="variant()" [size]="size()">{{ label() }}</button>`,
})
export class UiButtonElement {
  readonly variant = input<ButtonVariant['variant']>('default');
  readonly size = input<ButtonVariant['size']>('default');
  readonly label = input('Button');
}

@Component({
  selector: 'ui-input',
  imports: [UiInput],
  styles: ':host { display: contents; }',
  template: `<input ui-input [size]="size()" [placeholder]="placeholder()" />`,
})
export class UiInputElement {
  readonly size = input<InputVariant['size']>('default');
  readonly placeholder = input('Email');
}

@Component({
  selector: 'ui-label',
  imports: [UiLabel],
  styles: ':host { display: inline-flex; }',
  template: `<label ui-label>{{ label() }}</label>`,
})
export class UiLabelElement {
  readonly label = input('Email');
}

@Component({
  selector: 'ui-select',
  imports: [UiSelect],
  styles: ':host { display: contents; }',
  template: `
    <select ui-select [size]="size()">
      <option>Basic 8ths</option>
      <option>Steady 16ths</option>
      <option>Fill</option>
    </select>
  `,
})
export class UiSelectElement {
  readonly size = input<SelectVariant['size']>('default');
}

@Component({
  selector: 'ui-switch',
  imports: [UiSwitch],
  styles: ':host { display: inline-flex; }',
  template: `<button ui-switch></button>`,
})
export class UiSwitchElement {}

@Component({
  selector: 'ui-checkbox',
  imports: [UiCheckbox],
  styles: ':host { display: contents; }',
  template: `<input type="checkbox" ui-checkbox />`,
})
export class UiCheckboxElement {}

@Component({
  selector: 'ui-badge',
  imports: [UiBadge],
  styles: ':host { display: inline-flex; }',
  template: `<span ui-badge [variant]="variant()">{{ label() }}</span>`,
})
export class UiBadgeElement {
  readonly variant = input<BadgeVariant['variant']>('default');
  readonly label = input('New');
}

@Component({
  selector: 'ui-card',
  imports: [UiCard],
  styles: ':host { display: contents; }',
  template: `
    <div ui-card class="w-64">
      <div class="px-6">
        <div class="font-semibold leading-none">Basic 8ths</div>
        <div class="text-sm text-muted-foreground">Steady · 1 bar</div>
      </div>
      <div class="px-6 text-sm">384 notes written</div>
    </div>
  `,
})
export class UiCardElement {}

const ELEMENTS: Array<[string, Type<unknown>]> = [
  ['ui-button', UiButtonElement],
  ['ui-input', UiInputElement],
  ['ui-label', UiLabelElement],
  ['ui-select', UiSelectElement],
  ['ui-switch', UiSwitchElement],
  ['ui-checkbox', UiCheckboxElement],
  ['ui-badge', UiBadgeElement],
  ['ui-card', UiCardElement],
];

/**
 * Define the `ui-*` custom elements on the consuming page. Idempotent —
 * already-registered tags are skipped. Returns the tags defined now.
 */
export async function defineUiElements(): Promise<string[]> {
  const appRef = await ensureApp();
  const injector = appRef.injector;
  // Instantiate ThemeService now so its effect writes the token CSS custom
  // properties onto the consuming page's <html> immediately.
  injector.get(ThemeService);

  const defined: string[] = [];
  for (const [tag, component] of ELEMENTS) {
    if (customElements.get(tag)) {
      continue;
    }
    customElements.define(tag, createCustomElement(component, { injector }));
    defined.push(tag);
  }
  return defined;
}
