import { Component, Directive, inject, input, model } from '@angular/core';
import { cn } from '../utils';

/**
 * Single-open accordion:
 *
 * ```html
 * <div ui-accordion>
 *   <div ui-accordion-item value="a">
 *     <button ui-accordion-trigger>Section</button>
 *     <div ui-accordion-panel>Content…</div>
 *   </div>
 * </div>
 * ```
 */
@Directive({
  selector: '[ui-accordion]',
  host: { class: 'w-full' },
})
export class UiAccordion {
  /** Value of the currently open item (`null` = all closed). */
  readonly open = model<string | null>(null);

  toggle(value: string): void {
    this.open.update((current) => (current === value ? null : value));
  }
}

@Directive({
  selector: '[ui-accordion-item]',
  host: { class: 'border-b' },
})
export class UiAccordionItem {
  readonly parent = inject(UiAccordion);
  readonly value = input.required<string>();

  readonly isOpen = () => this.parent.open() === this.value();
}

@Component({
  selector: 'button[ui-accordion-trigger]',
  host: {
    type: 'button',
    '[attr.aria-expanded]': 'item.isOpen()',
    '[class]': 'classes()',
    '(click)': 'item.parent.toggle(item.value())',
  },
  template: `
    <ng-content />
    <svg
      xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
      class="size-4 shrink-0 text-muted-foreground transition-transform duration-200"
      [class.rotate-180]="item.isOpen()"
    >
      <path d="m6 9 6 6 6-6"/>
    </svg>
  `,
})
export class UiAccordionTrigger {
  readonly item = inject(UiAccordionItem);

  protected readonly classes = () =>
    cn(
      `flex w-full items-center justify-between gap-4 py-4 text-left text-sm font-medium
       transition-all outline-none hover:underline
       focus-visible:ring-[3px] focus-visible:ring-ring/50 [&_svg]:pointer-events-none`,
    );
}

@Component({
  selector: '[ui-accordion-panel]',
  template: `
    <div class="overflow-hidden text-sm text-muted-foreground" [style.display]="item.isOpen() ? 'block' : 'none'">
      <div class="pb-4 pt-0"><ng-content /></div>
    </div>
  `,
})
export class UiAccordionPanel {
  readonly item = inject(UiAccordionItem);
}
