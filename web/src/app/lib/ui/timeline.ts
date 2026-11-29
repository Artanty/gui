import { Directive } from '@angular/core';

/**
 * ```html
 * <ul ui-timeline>
 *   <li ui-timeline-item>
 *     <div ui-timeline-title>Ordered</div>
 *     <div ui-timeline-time>09:24</div>
 *   </li>
 * </ul>
 * ```
 */
@Directive({
  selector: 'ul[ui-timeline], ol[ui-timeline]',
  host: { class: 'relative ml-3 border-l border-border' },
})
export class UiTimeline {}

@Directive({
  selector: 'li[ui-timeline-item]',
  host: { class: 'relative pb-6 pl-6 last:pb-0' },
})
export class UiTimelineItem {}

@Directive({
  selector: '[ui-timeline-title]',
  host: { class: 'text-sm font-medium leading-none' },
})
export class UiTimelineTitle {}

@Directive({
  selector: '[ui-timeline-time]',
  host: { class: 'mt-1 text-xs text-muted-foreground' },
})
export class UiTimelineTime {}
