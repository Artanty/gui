import { computed, Directive, input } from '@angular/core';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils';

export const inputVariants = cva(
  `flex w-full min-w-0 rounded-md border border-input bg-transparent text-base shadow-xs
   transition-[color,box-shadow] outline-none selection:bg-primary selection:text-primary-foreground
   file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium
   placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50
   focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]
   aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40`,
  {
    variants: {
      size: {
        default: 'h-9 px-3 py-1 md:text-sm',
        sm: 'h-8 px-3 py-1 text-sm md:text-xs',
        lg: 'h-10 px-4 py-2 md:text-sm',
      },
    },
    defaultVariants: {
      size: 'default',
    },
  },
);

export type InputVariant = VariantProps<typeof inputVariants>;

/** `<input ui-input placeholder="Email" />` — also works on `<textarea ui-input>`. */
@Directive({
  selector: 'input[ui-input], textarea[ui-input]',
  host: {
    '[class]': 'classes()',
  },
})
export class UiInput {
  readonly size = input<InputVariant['size']>('default');

  protected readonly classes = computed(() =>
    cn(inputVariants({ size: this.size() }), 'dark:bg-input/30'),
  );
}
