import { Directive, input } from '@angular/core';
import { cn } from '../utils';

/** `<div ui-skeleton class="h-4 w-48"></div>` — pulsing placeholder block. */
@Directive({
  selector: '[ui-skeleton]',
  host: {
    '[class]': 'classes()',
    'aria-hidden': 'true',
  },
})
export class UiSkeleton {
  /** Extra Tailwind classes merged in from the consumer (size it via classes). */
  readonly class = input('');

  protected readonly classes = () => cn('animate-pulse rounded-md bg-muted', this.class());
}
