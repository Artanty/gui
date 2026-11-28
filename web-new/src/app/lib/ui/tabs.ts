import {
  Component,
  Directive,
  ElementRef,
  computed,
  contentChildren,
  inject,
  input,
  model,
  signal,
} from '@angular/core';
import { cn } from '../utils';

/**
 * ```html
 * <div ui-tabs [(active)]="tab">
 *   <button ui-tab value="account">Account</button>
 *   <div ui-tab-panel value="account">…</div>
 * </div>
 * ```
 */
@Directive({ selector: '[ui-tabs]', host: { class: 'flex flex-col gap-2' } })
export class UiTabs {
  readonly active = model<string>('');

  readonly tabs = contentChildren(UiTab, { descendants: true });

  select(value: string): void {
    this.active.set(value);
  }

  /** Arrow-key navigation across the tab buttons. */
  moveFocus(from: UiTab, direction: 1 | -1): void {
    const list = this.tabs();
    const index = list.indexOf(from);
    if (index === -1) {
      return;
    }
    const next = list[(index + direction + list.length) % list.length];
    next.element().focus();
    this.select(next.value());
  }
}

@Directive({
  selector: 'button[ui-tab]',
  host: {
    type: 'button',
    role: 'tab',
    '[attr.aria-selected]': 'active()',
    '[attr.tabindex]': 'active() ? 0 : -1',
    '[class]': 'classes()',
    '(click)': 'select()',
    '(keydown.arrowright)': 'move(1)',
    '(keydown.arrowleft)': 'move(-1)',
  },
})
export class UiTab {
  private readonly parent = inject(UiTabs);
  private readonly elementRef = inject(ElementRef);

  /** Unique value linking the tab to its panel. */
  readonly value = input.required<string>();

  /** Extra Tailwind classes merged in from the consumer. */
  readonly class = input('');

  /** Exposed for the parent's arrow-key navigation. */
  readonly element = signal<HTMLElement>(this.elementRef.nativeElement as HTMLElement);

  protected readonly active = () => this.parent.active() === this.value();

  protected readonly classes = () =>
    cn(
      `inline-flex h-9 items-center justify-center gap-1.5 rounded-md px-3 py-1 text-sm font-medium
       whitespace-nowrap transition-all outline-none
       focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50`,
      this.active()
        ? 'bg-background text-foreground shadow-sm'
        : 'text-muted-foreground hover:text-foreground',
      this.class(),
    );

  protected select(): void {
    this.parent.select(this.value());
  }

  protected move(direction: 1 | -1): void {
    this.parent.moveFocus(this, direction);
  }
}

@Component({
  selector: '[ui-tab-panel]',
  template: `<ng-content />`,
  host: {
    role: 'tabpanel',
    tabindex: '0',
    '[class]': 'classes()',
    '[style.display]': 'active() ? "block" : "none"',
  },
})
export class UiTabPanel {
  private readonly parent = inject(UiTabs);

  readonly value = input.required<string>();

  protected readonly active = () => this.parent.active() === this.value();

  protected readonly classes = () =>
    cn('mt-2 flex-1 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50');
}
