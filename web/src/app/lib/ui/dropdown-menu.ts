import { Directive, inject } from '@angular/core';
import { Menu as NgMenu, MenuItem } from '@angular/aria/menu';
import { cn } from '../utils';

/**
 * Headless behavior comes from `@angular/aria` (Menu / MenuItem / MenuTrigger);
 * these directives add the shadcn look. Trigger + panel live in a positioned parent:
 *
 * ```html
 * <div ui-dropdown>
 *   <button ui-button ngMenuTrigger [menu]="menu">Open</button>
 *   <div ngMenu #menu="ngMenu" ui-dropdown-panel (itemSelected)="onAction($event)">
 *     <button ui-dropdown-item [value]="'account'">Account</button>
 *     <div ui-dropdown-separator></div>
 *   </div>
 * </div>
 * ```
 */

/** Positioning parent for a trigger + panel pair. */
@Directive({
  selector: '[ui-dropdown]',
  host: { class: 'relative inline-block' },
})
export class UiDropdown {}

/** The floating menu panel; visibility follows the attached `ngMenu` state. */
@Directive({
  selector: '[ui-dropdown-panel]',
  host: {
    '[class]': 'classes()',
    '[style.display]': 'open() ? "block" : "none"',
  },
})
export class UiDropdownPanel {
  private readonly menu = inject(NgMenu, { optional: true });

  protected readonly open = () => this.menu?.visible() ?? false;

  protected readonly classes = () =>
    cn(
      `absolute left-0 top-full z-50 mt-1 min-w-[8rem] overflow-hidden rounded-md border
       bg-popover p-1 text-popover-foreground shadow-md`,
    );
}

/** One selectable row of the menu. */
@Directive({
  selector: '[ui-dropdown-item]',
  hostDirectives: [{ directive: MenuItem, inputs: ['value', 'disabled'] }],
  host: {
    '[class]': 'classes()',
    '[attr.data-active]': 'item.active() ? "" : null',
  },
})
export class UiDropdownItem {
  private readonly item = inject(MenuItem);

  protected readonly classes = () =>
    cn(
      `relative flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-sm
       outline-none focus:bg-accent focus:text-accent-foreground
       data-[active]:bg-accent data-[active]:text-accent-foreground
       data-[disabled]:pointer-events-none data-[disabled]:opacity-50
       [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4`,
    );
}

/** Non-interactive row used to group items. */
@Directive({
  selector: '[ui-dropdown-label]',
  host: { class: 'px-2 py-1.5 text-sm font-medium' },
})
export class UiDropdownLabel {}

@Directive({
  selector: '[ui-dropdown-separator]',
  host: { class: '-mx-1 my-1 h-px bg-muted' },
})
export class UiDropdownSeparator {}
