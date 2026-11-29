import { Directive, input } from '@angular/core';
import { cn } from '../utils';

/** `<input type="range" ui-slider min="0" max="100" />` — styled native slider. */
@Directive({
  selector: 'input[type=range][ui-slider]',
  host: {
    '[class]': 'classes()',
  },
})
export class UiSlider {
  /** Extra Tailwind classes merged in from the consumer. */
  readonly class = input('');

  protected readonly classes = () =>
    cn(
      `h-2 w-full cursor-pointer appearance-none rounded-full bg-muted accent-primary
       outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50
       disabled:cursor-not-allowed disabled:opacity-50`,
      this.class(),
    );
}
