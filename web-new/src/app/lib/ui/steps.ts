import { Component, computed, input, model } from '@angular/core';

/**
 * ```html
 * <ui-steps [steps]="['Cart', 'Delivery', 'Payment']" [(current)]="step"></ui-steps>
 * ```
 */
@Component({
  selector: 'ui-steps',
  template: `
    <ol class="flex w-full items-center gap-2">
      @for (label of steps(); track $index) {
        <li class="flex min-w-0 flex-1 items-center gap-2">
          <span
            [class]="circleClasses($index)"
            [attr.aria-current]="$index === current() ? 'step' : null"
          >
            @if ($index < current()) {
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="size-4"><path d="M20 6 9 17l-5-5"/></svg>
            } @else {
              {{ $index + 1 }}
            }
          </span>
          <span
            [class]="labelClasses($index)"
          >{{ label }}</span>
          @if (!$last) {
            <span class="h-px flex-1 bg-border"></span>
          }
        </li>
      }
    </ol>
  `,
})
export class UiSteps {
  readonly steps = input.required<string[]>();
  /** Zero-based index of the current step. */
  readonly current = model(0);

  protected readonly total = computed(() => this.steps().length);

  protected circleClasses(index: number): string {
    const base =
      'flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-medium transition-colors';
    if (index < this.current()) {
      return `${base} border-primary bg-primary text-primary-foreground`;
    }
    if (index === this.current()) {
      return `${base} border-primary text-primary`;
    }
    return `${base} border-border bg-transparent text-muted-foreground`;
  }

  protected labelClasses(index: number): string {
    return index === this.current()
      ? 'text-xs font-medium text-foreground'
      : 'text-xs text-muted-foreground';
  }
}
