import { ChangeDetectionStrategy, Component, input, model, output, signal } from '@angular/core';
import { MuiIcon } from './icons';

export interface ContentItem {
  id: string;
  label: string;
  detail: string;
}

/**
 * Universal CRUD interface demo: a managed list with inline create/edit
 * form. Two-way bind `items`; the component emits intent outputs so the
 * parent can persist or route the operations (e.g. through the chat
 * assistant).
 */
@Component({
  selector: 'mui-crud-ui-showcase',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MuiIcon],
  template: `
    <div class="w-full max-w-md rounded-xl border bg-card shadow-sm">
      <div class="flex items-center justify-between border-b border-border p-4">
        <div>
          <h3 class="text-sm font-semibold">{{ entityName() }}</h3>
          <p class="text-xs text-muted-foreground">{{ items().length }} items</p>
        </div>
        <button
          type="button"
          class="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground transition-transform hover:scale-105"
          (click)="startCreate()"
        >
          <mui-icon name="plus" [size]="13" /> New
        </button>
      </div>

      <ul class="max-h-64 divide-y divide-border overflow-y-auto">
        @for (item of items(); track item.id) {
          <li class="group flex items-center gap-3 px-4 py-2.5">
            <div class="min-w-0 flex-1">
              <div class="truncate text-sm font-medium">{{ item.label }}</div>
              <div class="truncate text-xs text-muted-foreground">{{ item.detail }}</div>
            </div>
            <button type="button" class="row-btn" aria-label="Edit" (click)="startEdit(item)">
              <mui-icon name="edit" [size]="14" />
            </button>
            <button type="button" class="row-btn hover:text-destructive" aria-label="Delete" (click)="remove(item.id)">
              <mui-icon name="trash" [size]="14" />
            </button>
          </li>
        } @empty {
          <li class="px-4 py-6 text-center text-sm text-muted-foreground">Nothing here yet</li>
        }
      </ul>

      @if (editing()) {
        <form class="border-t border-border p-4" (submit)="save($event)">
          <div class="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {{ draftId() ? 'Edit item' : 'New item' }}
          </div>
          <input
            class="mb-2 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring"
            placeholder="Name"
            [value]="draftLabel()"
            aria-label="Item name"
            (input)="draftLabel.set(inputValue($event))"
          />
          <input
            class="mb-3 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm outline-none focus:border-ring"
            placeholder="Detail"
            [value]="draftDetail()"
            aria-label="Item detail"
            (input)="draftDetail.set(inputValue($event))"
          />
          <div class="flex justify-end gap-2">
            <button type="button" class="form-btn" (click)="cancel()">
              Cancel
            </button>
            <button
              type="submit"
              class="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-50"
              [disabled]="!draftLabel().trim()"
            >
              {{ draftId() ? 'Save changes' : 'Create' }}
            </button>
          </div>
        </form>
      }
    </div>
  `,
  styles: `
    .row-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 1.75rem;
      height: 1.75rem;
      border-radius: 0.375rem;
      color: var(--muted-foreground);
      opacity: 0;
      transition: all 0.15s ease;
    }
    .group:hover .row-btn,
    .row-btn:focus-visible {
      opacity: 1;
    }
    .row-btn:hover {
      background: var(--accent);
      color: var(--foreground);
    }
    .form-btn {
      border-radius: 0.5rem;
      border: 1px solid var(--border);
      padding: 0.375rem 0.75rem;
      font-size: 0.75rem;
      font-weight: 600;
      color: var(--muted-foreground);
      transition: all 0.15s ease;
    }
    .form-btn:hover {
      color: var(--foreground);
      border-color: var(--ring);
    }
  `,
})
export class MuiCrudUiShowcase {
  readonly entityName = input('Content');
  readonly items = model.required<ContentItem[]>();

  /** Emitted after any local mutation so the parent can sync/persist. */
  readonly changed = output<{ op: 'create' | 'update' | 'delete'; item?: ContentItem; id?: string }>();

  protected readonly editing = signal(false);
  protected readonly draftId = signal<string | null>(null);
  protected readonly draftLabel = signal('');
  protected readonly draftDetail = signal('');

  protected startCreate(): void {
    this.editing.set(true);
    this.draftId.set(null);
    this.draftLabel.set('');
    this.draftDetail.set('');
  }

  protected startEdit(item: ContentItem): void {
    this.editing.set(true);
    this.draftId.set(item.id);
    this.draftLabel.set(item.label);
    this.draftDetail.set(item.detail);
  }

  protected cancel(): void {
    this.editing.set(false);
  }

  protected save(event: Event): void {
    event.preventDefault();
    const label = this.draftLabel().trim();
    if (!label) return;
    const detail = this.draftDetail().trim();
    const id = this.draftId();
    if (id) {
      const updated: ContentItem = { id, label, detail };
      this.items.update((list) => list.map((i) => (i.id === id ? updated : i)));
      this.changed.emit({ op: 'update', item: updated });
    } else {
      const created: ContentItem = {
        id: `C${Date.now().toString(36)}`,
        label,
        detail,
      };
      this.items.update((list) => [...list, created]);
      this.changed.emit({ op: 'create', item: created });
    }
    this.editing.set(false);
  }

  protected remove(id: string): void {
    this.items.update((list) => list.filter((i) => i.id !== id));
    this.changed.emit({ op: 'delete', id });
  }

  protected inputValue(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }
}
