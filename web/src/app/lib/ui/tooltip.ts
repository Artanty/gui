import { Directive, input } from '@angular/core';

/**
 * `<button ui-tooltip="Copy">…</button>` — CSS-only tooltip shown above the
 * element on hover/focus (see `[ui-tooltip]` rules in `styles.scss`).
 */
@Directive({
  selector: '[ui-tooltip]',
  host: {
    '[attr.data-tooltip]': 'tooltip()',
    '[class]': '"relative " + (class() || "")',
  },
})
export class UiTooltip {
  readonly tooltip = input.required<string>({ alias: 'ui-tooltip' });
  /** Extra Tailwind classes merged in from the consumer. */
  readonly class = input('');
}
