import { computed, Directive, input } from '@angular/core';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../utils';

export const alertVariants = cva(
  `relative grid w-full grid-cols-[0_1fr] items-start gap-y-0.5 rounded-lg border px-4 py-3 text-sm
   [&>svg]:size-4 [&>svg]:translate-y-0.5 [&>svg~*]:pl-6`,
  {
    variants: {
      variant: {
        default: 'bg-card text-card-foreground',
        info: 'border-primary/30 bg-primary/5 text-card-foreground [&>svg]:text-primary',
        success: 'border-emerald-600/30 bg-emerald-600/5 text-card-foreground [&>svg]:text-emerald-600',
        warning: 'border-amber-500/30 bg-amber-500/5 text-card-foreground [&>svg]:text-amber-500',
        destructive:
          'border-destructive/40 bg-destructive/5 text-destructive [&>svg]:text-destructive',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export type AlertVariant = VariantProps<typeof alertVariants>;

/**
 * ```html
 * <div ui-alert variant="destructive">
 *   <svg>…</svg>
 *   <div ui-alert-title>Heads up</div>
 *   <div ui-alert-description>Something went wrong.</div>
 * </div>
 * ```
 */
@Directive({
  selector: '[ui-alert]',
  host: {
    role: 'alert',
    '[class]': 'classes()',
  },
})
export class UiAlert {
  readonly variant = input<AlertVariant['variant']>('default');

  protected readonly classes = computed(() => cn(alertVariants({ variant: this.variant() })));
}

@Directive({
  selector: '[ui-alert-title]',
  host: { class: 'col-start-2 line-clamp-1 min-h-4 font-medium tracking-tight' },
})
export class UiAlertTitle {}

@Directive({
  selector: '[ui-alert-description]',
  host: {
    class:
      'col-start-2 grid justify-items-start gap-1 text-sm opacity-80 [&_p]:leading-relaxed',
  },
})
export class UiAlertDescription {}
