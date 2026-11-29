import { Directive } from '@angular/core';

/**
 * ```html
 * <span ui-avatar>
 *   <span ui-avatar-fallback>ZC</span>
 * </span>
 * ```
 */
@Directive({
  selector: '[ui-avatar]',
  host: {
    class: 'relative flex size-10 shrink-0 overflow-hidden rounded-full bg-muted',
  },
})
export class UiAvatar {}

@Directive({
  selector: '[ui-avatar-image]',
  host: { class: 'aspect-square size-full object-cover' },
})
export class UiAvatarImage {}

@Directive({
  selector: '[ui-avatar-fallback]',
  host: {
    class: 'flex size-full items-center justify-center rounded-full bg-muted text-sm font-medium',
  },
})
export class UiAvatarFallback {}
