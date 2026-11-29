import { Directive, input } from '@angular/core';
import { cn } from '../utils';

/**
 * `<input type="radio" ui-radio name="plan" />` — native radio, checked visuals
 * come from the `input[ui-radio]` rules in `styles.scss`.
 */
@Directive({
  selector: 'input[type=radio][ui-radio]',
  host: {
    '[class]': 'classes()',
  },
})
export class UiRadio {
  /** Extra Tailwind classes merged in from the consumer. */
  readonly class = input('');

  protected readonly classes = () =>
    cn(
      `size-4 shrink-0 rounded-full border border-input shadow-xs outline-none appearance-none
       focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]
       disabled:cursor-not-allowed disabled:opacity-50
       aria-invalid:border-destructive aria-invalid:ring-destructive/20
       dark:bg-input/30 dark:checked:bg-primary`,
      this.class(),
    );
}
