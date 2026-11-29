import { Component, computed, input, model } from '@angular/core';
import { cn } from '../utils';

/**
 * ```html
 * <ui-pagination [totalPages]="9" [(page)]="page"></ui-pagination>
 * ```
 */
@Component({
  selector: 'ui-pagination',
  template: `
    <div class="flex items-center gap-1">
      <button type="button" [class]="buttonClasses" [disabled]="page() <= 1" (click)="go(page() - 1)" aria-label="Previous page">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="size-4"><path d="m15 18-6-6 6-6"/></svg>
      </button>
      @for (p of visiblePages(); track $index) {
        @if (p === null) {
          <span class="px-1.5 text-sm text-muted-foreground">…</span>
        } @else {
          <button
            type="button"
            [class]="cn(buttonClasses, p === page() ? 'bg-primary text-primary-foreground' : '')"
            (click)="go(p)"
            [attr.aria-current]="p === page() ? 'page' : null"
          >
            {{ p }}
          </button>
        }
      }
      <button type="button" [class]="buttonClasses" [disabled]="page() >= totalPages()" (click)="go(page() + 1)" aria-label="Next page">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="size-4"><path d="m9 18 6-6-6-6"/></svg>
      </button>
    </div>
  `,
})
export class UiPagination {
  readonly totalPages = input.required<number>();
  readonly page = model(1);

  /** Reusable button look (mirrors ui-button outline/ghost styles). */
  protected readonly buttonClasses =
    'inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-input ' +
    'bg-background text-sm font-medium whitespace-nowrap transition-all outline-none ' +
    'hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 ' +
    'disabled:pointer-events-none disabled:opacity-50';

  protected cn = cn;

  /** Current page with 1-page context, ellipses at the edges. */
  protected readonly visiblePages = computed<number[]>(() => {
    const total = this.totalPages();
    const current = this.page();
    if (total <= 7) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }
    const pages = new Set<number>([1, total, current - 1, current, current + 1]);
    const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
    const out: number[] = [];
    for (let i = 0; i < sorted.length; i++) {
      if (i > 0 && sorted[i] - sorted[i - 1] > 1) {
        out.push(null as unknown as number);
      }
      out.push(sorted[i]);
    }
    return out;
  });

  protected go(page: number): void {
    const clamped = Math.min(Math.max(page, 1), this.totalPages());
    if (clamped !== this.page()) {
      this.page.set(clamped);
    }
  }
}
