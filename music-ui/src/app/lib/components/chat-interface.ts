import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  input,
  model,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { ChatMessage } from '../models';
import { MuiIcon } from './icons';
import { MuiChatBubble } from './chat-bubble';

/**
 * Natural-language chat interface with AI-powered CRUD affordances.
 * Two-way bind `messages`; the parent (or a fake assistant) appends
 * replies in response to `messageSend`.
 */
@Component({
  selector: 'mui-chat-interface',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MuiIcon, MuiChatBubble],
  template: `
    <div class="flex w-full max-w-md flex-col overflow-hidden rounded-xl border bg-card shadow-sm">
      <div class="flex items-center gap-2.5 border-b border-border px-4 py-3">
        <div class="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <mui-icon name="star" [size]="15" />
        </div>
        <div class="min-w-0 flex-1">
          <h3 class="truncate text-sm font-semibold">{{ title() }}</h3>
          <p class="truncate text-[11px] text-muted-foreground">
            {{ typing() ? 'typing…' : 'Online • can read and write your catalog' }}
          </p>
        </div>
      </div>

      <div #scroller class="flex h-80 flex-col justify-end gap-3 overflow-y-auto p-4">
        @for (msg of messages(); track msg.id) {
          <mui-chat-bubble [msg]="msg" />
        }
        @if (typing()) {
          <div class="flex w-16 items-center justify-center gap-1 rounded-2xl bg-muted px-3 py-3">
            <span class="dot"></span>
            <span class="dot animation-delay-150"></span>
            <span class="dot animation-delay-300"></span>
          </div>
        }
      </div>

      <form class="flex items-center gap-2 border-t border-border p-3" (submit)="send($event)">
        <input
          #inputEl
          type="text"
          class="w-full rounded-full border border-input bg-background px-3.5 py-2 text-sm outline-none focus:border-ring"
          [placeholder]="placeholder()"
          aria-label="Message"
        />
        <button
          type="submit"
          class="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105 active:scale-95"
          aria-label="Send message"
        >
          <mui-icon name="send" [size]="15" />
        </button>
      </form>
    </div>
  `,
  styles: `
    .dot {
      width: 5px;
      height: 5px;
      border-radius: 9999px;
      background: var(--muted-foreground);
      opacity: 0.4;
      animation: mui-bounce 1s infinite;
    }
    .animation-delay-150 {
      animation-delay: 150ms;
    }
    .animation-delay-300 {
      animation-delay: 300ms;
    }
    @keyframes mui-bounce {
      0%, 100% { transform: translateY(0); opacity: 0.4; }
      50% { transform: translateY(-4px); opacity: 1; }
    }
  `,
})
export class MuiChatInterface {
  readonly messages = model.required<ChatMessage[]>();
  readonly title = input('Music Assistant');
  readonly placeholder = input('Ask to create, update or delete…');
  readonly typing = input(false);

  /** Fires with the raw text; append the assistant reply to `messages`. */
  readonly messageSend = output<string>();

  private readonly scroller = viewChild<ElementRef<HTMLDivElement>>('scroller');
  protected readonly draft = signal('');

  constructor() {
    // Keep the latest message in view.
    effect(() => {
      this.messages().length;
      queueMicrotask(() => {
        const el = this.scroller()?.nativeElement;
        if (el) el.scrollTop = el.scrollHeight;
      });
    });
  }

  protected send(event: Event): void {
    event.preventDefault();
    const el = this.scroller()?.nativeElement.closest('form')?.querySelector('input');
    const text = (el as HTMLInputElement | null)?.value?.trim();
    if (!text) return;
    const message: ChatMessage = {
      id: `U${Date.now().toString(36)}`,
      author: 'You',
      text,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
      own: true,
    };
    this.messages.update((list) => [...list, message]);
    this.messageSend.emit(text);
  }
}
