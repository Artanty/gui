import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** Section title row with an optional trailing action ("See all"). */
@Component({
  selector: 'vb-section-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-3 flex items-center justify-between px-5">
      <h2 class="text-[19px] font-bold leading-tight">{{ title() }}</h2>
      @if (action()) {
        <button
          type="button"
          class="text-xs font-semibold uppercase tracking-wide text-text-muted"
          (click)="actionClick.emit()"
        >
          {{ action() }}
        </button>
      }
    </div>
  `,
})
export class VbSectionHeader {
  readonly title = input.required<string>();
  readonly action = input('');
  readonly actionClick = output<void>();
}
