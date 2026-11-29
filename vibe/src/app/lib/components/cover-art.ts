import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { hashString } from '../utils';

const GRADIENTS: ReadonlyArray<[string, string]> = [
  ['#4c1d95', '#1e1b4b'],
  ['#7c2d92', '#27272a'],
  ['#9a3412', '#431407'],
  ['#155e75', '#082f49'],
  ['#15803d', '#052e16'],
  ['#b91c1c', '#450a0a'],
  ['#a16207', '#422006'],
  ['#3730a3', '#1e1b4b'],
  ['#0f766e', '#042f2e'],
  ['#be185d', '#500724'],
];

/**
 * Deterministic gradient cover art with initials — keeps the rebuild free
 * of binary assets (the original bundles images/fonts we cannot reuse).
 */
@Component({
  selector: 'vb-cover',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="flex h-full w-full items-center justify-center font-bold text-white/90 select-none"
      [class]="cls()"
      [style.background]="'linear-gradient(135deg,' + colors()[0] + ',' + colors()[1] + ')'"
      [style.font-size.px]="initialsSize()"
      aria-hidden="true"
    >
      {{ initials() }}
    </div>
  `,
  host: { '[style.width]': 'width()', '[style.height]': 'height()', '[style.display]': '"block"' },
})
export class VbCover {
  readonly seed = input.required<string>();
  readonly size = input(48);
  readonly rounded = input(true);
  readonly fill = input(false);
  readonly customClass = input('');

  protected readonly colors = computed(() => GRADIENTS[hashString(this.seed()) % GRADIENTS.length]);
  protected readonly initials = computed(() =>
    this.seed().trim().split(/\s+/).slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join(''),
  );
  protected readonly initialsSize = computed(() => Math.max(10, Math.round(this.size() * 0.3)));
  protected readonly cls = computed(() => (this.rounded() ? 'rounded-md overflow-hidden ' : '') + this.customClass());
  protected readonly width = computed(() => (this.fill() ? '100%' : `${this.size()}px`));
  protected readonly height = computed(() => (this.fill() ? '100%' : `${this.size()}px`));
}
