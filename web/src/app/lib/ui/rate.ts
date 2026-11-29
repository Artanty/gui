import { Component, computed, input, model } from '@angular/core';

/**
 * ```html
 * <ui-rate [(value)]="rating" [count]="5"></ui-rate>
 * ```
 */
@Component({
  selector: 'ui-rate',
  template: `
    <div class="flex items-center gap-0.5" role="radiogroup" [attr.aria-label]="label()">
      @for (star of stars(); track $index) {
        <button
          type="button"
          class="p-0.5 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 rounded-sm"
          [attr.aria-label]="$index + 1 + ' of ' + count()"
          (click)="set($index + 1)"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
            [attr.fill]="star ? 'var(--primary)' : 'none'"
            stroke="var(--primary)" stroke-width="2"
            stroke-linecap="round" stroke-linejoin="round"
            class="size-5 transition-transform hover:scale-110"
          >
            <path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/>
          </svg>
        </button>
      }
    </div>
  `,
})
export class UiRate {
  readonly count = input(5);
  readonly value = model(0);
  readonly label = input('Rating');

  protected readonly stars = computed(() =>
    Array.from({ length: this.count() }, (_, i) => i < this.value()),
  );

  protected set(value: number): void {
    this.value.set(value);
  }
}
