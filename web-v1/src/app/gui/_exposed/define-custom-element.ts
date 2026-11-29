import { Injector } from '@angular/core';
import { createCustomElement } from '@angular/elements';
import { SelectComponent } from '../components/_remotes/select/select.component';
import { ToggleComponent } from '../components/_remotes/toggle/toggle.component';
import { InputComponent } from '../components/_remotes/input/input.component';
import { ButtonComponent } from '../components/_remotes/button/button.component';
import { InputColorComponent } from '../components/_remotes/input-color/input-color.component';
import { InputNumberComponent } from '../components/_remotes/input-number/input-number.component';
import { DropdownComponent } from '../components/_remotes/dropdown/dropdown.component';

const componentsToElements = [
  { component: SelectComponent, name: 'SelectComponent' },
  { component: ToggleComponent, name: 'ToggleComponent' },
  { component: InputComponent, name: 'InputComponent' },
  { component: ButtonComponent, name: 'ButtonComponent' },
  { component: InputColorComponent, name: 'InputColorComponent' },
  { component: InputNumberComponent, name: 'InputNumberComponent' },
  { component: DropdownComponent, name: 'DropdownComponent' },
];

function renameComponentToCustomElement(className: string): string {
  let name = className.replace(/Component$/, '');
  name = name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
  return `gui-${name}`;
}

export function defineCustomElements(injector: Injector): void {
  componentsToElements.forEach(({ component, name }) => {
    const elementName = renameComponentToCustomElement(name);
    
    if (customElements.get(elementName)) {
      return;
    }

    const injectorWithComponentName = Injector.create({
      providers: [
        { provide: 'componentName', useValue: name },
      ],
      parent: injector,
    });

    const webComponent = createCustomElement(component, {
      injector: injectorWithComponentName,
    });

    customElements.define(elementName, webComponent);
  });
}
