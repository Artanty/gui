import { computed, Directive, input } from '@angular/core';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils';

/**
 * Styled native `<select>` — keyboard/screen-reader behavior comes for free.
 * The chevron is drawn by `select[ui-select]` rules in `styles.scss`.
 */
export const selectVariants = cva(
  `w-full min-w-0 rounded-md border border-input bg-transparent py-1 pl-3 pr-8 text-base shadow-xs
   transition-[color,box-shadow] outline-none
   disabled:cursor-not-allowed disabled:opacity-50
   focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]
   aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40`,
  {
    variants: {
      size: {
        default: 'h-9 text-sm md:text-sm',
        sm: 'h-8 text-xs',
        lg: 'h-10 text-sm',
      },
    },
    defaultVariants: {
      size: 'default',
    },
  },
);

export type SelectVariant = VariantProps<typeof selectVariants>;

/** `<select ui-select><option>…</option></select>` */
@Directive({
  selector: 'select[ui-select]',
  host: {
    '[class]': 'classes()',
  },
})
export class UiSelect {
  readonly size = input<SelectVariant['size']>('default');

  protected readonly classes = computed(() =>
    cn(selectVariants({ size: this.size() }), 'dark:bg-input/30 dark:hover:bg-input/50'),
  );
}
