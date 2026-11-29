import { Directive } from '@angular/core';

/**
 * shadcn-style card parts. Compose on plain elements:
 *
 * ```html
 * <div ui-card>
 *   <div ui-card-header>
 *     <div ui-card-title>Title</div>
 *     <div ui-card-description>Subtitle</div>
 *   </div>
 *   <div ui-card-content>…</div>
 *   <div ui-card-footer>…</div>
 * </div>
 * ```
 */
@Directive({ selector: '[ui-card]', host: { class: 'bg-card text-card-foreground flex flex-col gap-6 rounded-xl border py-6 shadow-sm' } })
export class UiCard {}

@Directive({ selector: '[ui-card-header]', host: { class: 'flex flex-col gap-1.5 px-6' } })
export class UiCardHeader {}

@Directive({ selector: '[ui-card-title]', host: { class: 'font-semibold leading-none' } })
export class UiCardTitle {}

@Directive({ selector: '[ui-card-description]', host: { class: 'text-sm text-muted-foreground' } })
export class UiCardDescription {}

@Directive({ selector: '[ui-card-content]', host: { class: 'px-6' } })
export class UiCardContent {}

@Directive({ selector: '[ui-card-footer]', host: { class: 'flex items-center px-6' } })
export class UiCardFooter {}
