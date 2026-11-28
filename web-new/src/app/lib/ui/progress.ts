import { Component, computed, input } from '@angular/core';
import { cn } from '../utils';

/** `<div ui-progress [value]="70"></div>` — value in 0..100. */
@Component({
  selector: '[ui-progress]',
  template: `
    <div
      class="h-full w-full flex-1 rounded-full bg-primary shadow-xs transition-all"
      [style.width.%]="percent()"
    ></div>
  `,
  host: {
    role: 'progressbar',
    '[attr.aria-valuemin]': '0',
    '[attr.aria-valuemax]': '100',
    '[attr.aria-valuenow]': 'clamped()',
    '[class]': 'classes()',
  },
})
export class UiProgress {
  readonly value = input<number>(0);
  /** Extra Tailwind classes merged in from the consumer. */
  readonly class = input('');

  protected readonly clamped = () => Math.min(Math.max(this.value(), 0), 100);
  protected readonly percent = () => `${this.clamped()}%`;

  protected readonly classes = () =>
    cn('relative h-2 w-full overflow-hidden rounded-full bg-primary/20', this.class());
}
