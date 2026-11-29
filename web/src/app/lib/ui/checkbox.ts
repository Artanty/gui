import { Directive, input } from '@angular/core';
import { cn } from '../utils';

/**
 * `<input type="checkbox" ui-checkbox />` — native checkbox, `:checked` /
 * `:indeterminate` visuals come from the `input[ui-checkbox]` rules in `styles.scss`.
 */
@Directive({
  selector: 'input[type=checkbox][ui-checkbox]',
  host: {
    '[class]': 'classes()',
  },
})
export class UiCheckbox {
  /** Extra Tailwind classes merged in from the consumer. */
  readonly class = input('');

  protected readonly classes = () =>
    cn(
      `size-4 shrink-0 rounded-[4px] border border-input shadow-xs outline-none
       focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]
       disabled:cursor-not-allowed disabled:opacity-50
       aria-invalid:border-destructive aria-invalid:ring-destructive/20
       dark:bg-input/30 dark:checked:bg-primary dark:checked:border-primary`,
      this.class(),
    );
}
