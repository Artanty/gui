import { computed, Directive, input } from '@angular/core';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils';

export const badgeVariants = cva(
  `inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden whitespace-nowrap
   rounded-md border px-2 py-0.5 text-xs font-medium transition-[color,box-shadow]
   [&>svg]:pointer-events-none [&>svg]:size-3
   focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]
   aria-invalid:border-destructive aria-invalid:ring-destructive/20`,
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-primary-foreground',
        secondary: 'border-transparent bg-secondary text-secondary-foreground',
        destructive:
          'border-transparent bg-destructive text-white focus-visible:ring-destructive/20',
        outline: 'text-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export type BadgeVariant = VariantProps<typeof badgeVariants>;

/** `<span ui-badge variant="secondary">New</span>` */
@Directive({
  selector: '[ui-badge]',
  host: {
    '[class]': 'classes()',
  },
})
export class UiBadge {
  readonly variant = input<BadgeVariant['variant']>('default');

  protected readonly classes = computed(() => cn(badgeVariants({ variant: this.variant() })));
}
