import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Location } from '@angular/common';
import { inject } from '@angular/core';
import { VbIcon } from './icons';

/** Detail-page header: back button + centered title + optional action. */
@Component({
  selector: 'vb-detail-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [VbIcon],
  template: `
    <div class="sticky top-0 z-20 flex h-12 items-center bg-[#141414]/90 px-4 backdrop-blur-xl">
      <button
        type="button"
        class="-ml-1 p-2 text-text"
        aria-label="Go back"
        (click)="back()"
      >
        <vb-icon name="chevron-back" [size]="22" />
      </button>
      <h1 class="pointer-events-none absolute inset-x-0 text-center text-sm font-bold" [class.opacity-0]="!showTitle()">
        {{ title() }}
      </h1>
      <span class="ml-auto">
        <ng-content select="[actions]" />
      </span>
    </div>
  `,
})
export class VbDetailHeader {
  /** The title fades in once the hero scrolls under the bar. */
  readonly title = input('');
  readonly showTitle = input(true);

  private readonly location = inject(Location);

  protected back(): void {
    this.location.back();
  }
}
