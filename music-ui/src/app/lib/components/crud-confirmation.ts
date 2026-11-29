import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import { MuiIcon } from './icons';

export type CrudOperation = 'create' | 'update' | 'delete';

const OP_META: Record<CrudOperation, { title: string; icon: 'plus' | 'edit' | 'trash'; tone: string }> = {
  create: { title: 'Create confirmation', icon: 'plus', tone: 'var(--success)' },
  update: { title: 'Update confirmation', icon: 'edit', tone: 'var(--primary)' },
  delete: { title: 'Delete confirmation', icon: 'trash', tone: 'var(--destructive)' },
};

/**
 * Confirmation card for AI-driven CRUD operations: shows what will change
 * and asks the user to confirm before it is applied. Two-way bind `open`.
 */
@Component({
  selector: 'mui-crud-confirmation',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MuiIcon],
  template: `
    @if (open()) {
      <div
        class="w-full max-w-sm rounded-xl border bg-card p-5 shadow-lg"
        role="alertdialog"
        aria-label="Confirm operation"
      >
        <div class="flex items-start gap-3">
          <div
            class="flex size-10 shrink-0 items-center justify-center rounded-full"
            [style.background]="meta().tone"
            [style.color]="'white'"
          >
            <mui-icon [name]="meta().icon" [size]="17" />
          </div>
          <div class="min-w-0 flex-1">
            <h3 class="text-sm font-bold">{{ meta().title }}</h3>
            <p class="mt-1 text-sm text-muted-foreground">{{ summary() }}</p>
            @if (diff()) {
              <div class="mt-3 rounded-lg bg-muted p-3 text-xs">
                @for (line of diffLines(); track line) {
                  <div class="py-0.5 font-mono" [innerHTML]="line"></div>
                }
              </div>
            }
          </div>
          <button type="button" class="x-btn" aria-label="Dismiss" (click)="cancel.emit(); open.set(false)">
            <mui-icon name="close" [size]="14" />
          </button>
        </div>

        <div class="mt-4 flex justify-end gap-2">
          <button
            type="button"
            class="rounded-lg border border-border px-3.5 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
            (click)="cancel.emit(); open.set(false)"
          >
            Cancel
          </button>
          <button
            type="button"
            class="rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white transition-transform hover:scale-105"
            [style.background]="meta().tone"
            (click)="confirm.emit(); open.set(false)"
          >
            Confirm
          </button>
        </div>
      </div>
    }
  `,
  styles: `
    .x-btn {
      display: inline-flex;
      border-radius: 9999px;
      padding: 0.25rem;
      color: var(--muted-foreground);
    }
    .x-btn:hover {
      color: var(--foreground);
    }
  `,
})
export class MuiCrudConfirmation {
  readonly operation = input.required<CrudOperation>();
  readonly entityName = input.required<string>();
  /** Human-readable description of the change, e.g. "Friday Drive ← Cosmic Harmony". */
  readonly summary = input.required<string>();
  /** Optional before → after lines; strings may contain "->" to render an arrow. */
  readonly diff = input<string[]>([]);
  readonly open = model(true);

  readonly confirm = output<void>();
  readonly cancel = output<void>();

  protected readonly meta = computed(() => OP_META[this.operation()]);
  protected readonly diffLines = computed(() =>
    this.diff().map((line) =>
      line
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(
          /->/g,
          ' <span class="text-muted-foreground">→</span> ',
        ),
    ),
  );
}
