import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { cn, hashString } from '../utils';

const GRADIENTS: ReadonlyArray<[string, string]> = [
  ['oklch(0.55 0.24 285)', 'oklch(0.35 0.15 300)'],
  ['oklch(0.6 0.24 330)', 'oklch(0.4 0.16 340)'],
  ['oklch(0.62 0.22 45)', 'oklch(0.42 0.14 30)'],
  ['oklch(0.6 0.16 200)', 'oklch(0.38 0.1 220)'],
  ['oklch(0.58 0.2 155)', 'oklch(0.36 0.12 165)'],
  ['oklch(0.55 0.22 20)', 'oklch(0.36 0.14 10)'],
  ['oklch(0.62 0.2 75)', 'oklch(0.4 0.12 65)'],
  ['oklch(0.5 0.22 250)', 'oklch(0.32 0.14 260)'],
  ['oklch(0.58 0.2 190)', 'oklch(0.36 0.12 210)'],
  ['oklch(0.6 0.18 100)', 'oklch(0.38 0.12 110)'],
  ['oklch(0.52 0.24 310)', 'oklch(0.34 0.15 320)'],
  ['oklch(0.56 0.2 15)', 'oklch(0.36 0.12 25)'],
];

/**
 * Deterministic album-art placeholder: a stable gradient + initials derived
 * from the seed (usually "title"). Keeps the library free of binary assets.
 */
@Component({
  selector: 'mui-cover-art',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [class]="cls()"
      [style.background]="'linear-gradient(135deg,' + colors()[0] + ',' + colors()[1] + ')'"
      [style.font-size.px]="initialsSize()"
      aria-hidden="true"
    >
      {{ initials() }}
    </div>
  `,
  styles: `
    div {
      display: flex;
      align-items: center;
      justify-content: center;
      color: oklch(1 0 0 / 0.9);
      font-weight: 700;
      letter-spacing: 0.05em;
      user-select: none;
      width: 100%;
      height: 100%;
      min-height: inherit;
    }
  `,
  host: { '[style.display]': '"block"', '[style.width]': 'width()', '[style.height]': 'height()' },
})
export class MuiCoverArt {
  /** Seed string — usually the track/album title; identical seeds render identically. */
  readonly seed = input.required<string>();
  readonly size = input(48);
  readonly rounded = input(true);
  /** Stretch to 100% of the parent instead of a fixed pixel size. */
  readonly fill = input(false);
  readonly customClass = input('');

  protected readonly colors = computed(() => GRADIENTS[hashString(this.seed()) % GRADIENTS.length]);
  protected readonly initials = computed(() => {
    const words = this.seed().trim().split(/\s+/).slice(0, 2);
    return words.map((w) => w.charAt(0).toUpperCase()).join('');
  });
  protected readonly initialsSize = computed(() => Math.max(10, Math.round(this.size() * 0.3)));
  protected readonly cls = computed(() =>
    cn(
      'flex h-full w-full items-center justify-center font-bold text-white/90 select-none',
      this.rounded() && 'rounded-md overflow-hidden',
      this.customClass(),
    ),
  );
  protected readonly width = computed(() => (this.fill() ? '100%' : `${this.size()}px`));
  protected readonly height = computed(() => (this.fill() ? '100%' : `${this.size()}px`));
}
