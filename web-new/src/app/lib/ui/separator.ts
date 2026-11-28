import { computed, Directive, input } from '@angular/core';
import { cn } from '../utils';

/** `<div ui-separator></div>` or `<div ui-separator orientation="vertical">`. */
@Directive({
  selector: '[ui-separator]',
  host: {
    role: 'separator',
    '[class]': 'classes()',
  },
})
export class UiSeparator {
  readonly orientation = input<'horizontal' | 'vertical'>('horizontal');

  protected readonly classes = computed(() =>
    cn(
      'shrink-0 bg-border',
      this.orientation() === 'vertical' ? 'h-full w-px' : 'h-px w-full',
    ),
  );
}
