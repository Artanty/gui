import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ChatMessage } from '../models';
import { MuiIcon } from './icons';
import { hashString } from '../utils';

const AVATAR_HUES = [265, 330, 155, 45, 200, 20, 290] as const;

/** A single chat message: own vs incoming, with an optional CRUD accent. */
@Component({
  selector: 'mui-chat-bubble',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MuiIcon],
  template: `
    <div class="flex w-full items-end gap-2" [class.flex-row-reverse]="msg().own">
      <div
        class="flex size-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white"
        [style.background]="'oklch(0.55 0.18 ' + hue() + ')'"
        aria-hidden="true"
      >
        {{ initials() }}
      </div>
      <div class="max-w-[80%]">
        <div
          class="rounded-2xl px-3.5 py-2 text-sm leading-snug shadow-sm"
          [class]="bubbleClass()"
        >
          @if (msg().kind === 'crud') {
            <div class="mb-1 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider opacity-80">
              <mui-icon name="check" [size]="11" /> CRUD applied
            </div>
          }
          {{ msg().text }}
        </div>
        <div class="mt-1 text-[10px] text-muted-foreground" [class.text-right]="msg().own">
          {{ msg().author }} • {{ msg().time }}
        </div>
      </div>
    </div>
  `,
})
export class MuiChatBubble {
  readonly msg = input.required<ChatMessage>();

  protected readonly hue = computed(() => AVATAR_HUES[hashString(this.msg().author) % AVATAR_HUES.length]);
  protected readonly initials = computed(() =>
    this.msg().author.split(/\s+/).map((w) => w.charAt(0)).slice(0, 2).join('').toUpperCase(),
  );
  protected readonly bubbleClass = computed(() => {
    const own = this.msg().own;
    const crud = this.msg().kind === 'crud';
    if (own) return 'bg-primary text-primary-foreground rounded-br-sm';
    if (crud) return 'bg-accent text-accent-foreground border border-primary/40 rounded-bl-sm';
    return 'bg-muted text-foreground rounded-bl-sm';
  });
}
