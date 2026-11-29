import { Directive, ElementRef, effect, inject, input } from '@angular/core';

/**
 * Title marquee: adds the scrolling animation class when the title is
 * long enough to overflow (MovingText equivalent, threshold ~25 chars).
 */
@Directive({
  selector: '[marquee-title]',
})
export class MarqueeTitle {
  /** Aliased to the selector so `[marquee-title]="..."` binds directly. */
  readonly title = input.required<string>({ alias: 'marquee-title' });
  constructor() {
    const el = inject<ElementRef<HTMLElement>>(ElementRef);
    effect(() => {
      el.nativeElement.classList.toggle('vb-marquee', this.title().length >= 25);
    });
  }
}
