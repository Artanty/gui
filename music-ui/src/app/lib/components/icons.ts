import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type IconName =
  | 'play'
  | 'pause'
  | 'prev'
  | 'next'
  | 'shuffle'
  | 'repeat'
  | 'repeat-one'
  | 'volume'
  | 'volume-low'
  | 'mute'
  | 'search'
  | 'plus'
  | 'close'
  | 'check'
  | 'chevron-left'
  | 'chevron-right'
  | 'chevron-down'
  | 'more'
  | 'heart'
  | 'star'
  | 'send'
  | 'trash'
  | 'edit'
  | 'download'
  | 'menu';

const PATHS: Record<IconName, string> = {
  play: 'M8 5.14v13.72c0 .8.87 1.3 1.56.9l11.2-6.86a1.05 1.05 0 0 0 0-1.8L9.56 4.24A1.05 1.05 0 0 0 8 5.14Z',
  pause: 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z',
  prev: 'M6 5h2.5v14H6zM20 5.6v12.8c0 .83-.92 1.33-1.62.9l-9.5-6.4a1.06 1.06 0 0 1 0-1.8l9.5-6.4c.7-.43 1.62.07 1.62.9Z',
  next: 'M18 5h-2.5v14H18zM4 5.6v12.8c0 .83.92 1.33 1.62.9l9.5-6.4a1.06 1.06 0 0 0 0-1.8l-9.5-6.4C4.92 4.27 4 4.77 4 5.6Z',
  shuffle:
    'M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5',
  repeat: 'M17 2l4 4-4 4M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 0 1-4 4H3',
  'repeat-one': 'M17 2l4 4-4 4M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 0 1-4 4H3M12 10h1.5v5',
  volume: 'M11 5 6 9H2v6h4l5 4V5ZM15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13',
  'volume-low': 'M11 5 6 9H2v6h4l5 4V5ZM15.5 8.5a5 5 0 0 1 0 7',
  mute: 'M11 5 6 9H2v6h4l5 4V5ZM22 9l-6 6M16 9l6 6',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM21 21l-4.35-4.35',
  plus: 'M12 5v14M5 12h14',
  close: 'M18 6 6 18M6 6l12 12',
  check: 'M20 6 9 17l-5-5',
  'chevron-left': 'M15 18l-6-6 6-6',
  'chevron-right': 'M9 18l6-6-6-6',
  'chevron-down': 'M6 9l6 6 6-6',
  more: 'M12 12h.01M12 5h.01M12 19h.01',
  heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z',
  star: 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z',
  send: 'M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z',
  trash: 'M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6',
  edit: 'M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3Z',
  download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3',
  menu: 'M4 6h16M4 12h16M4 18h16',
};

/**
 * Tiny inline icon set shared by all MusicUI components. Strokes inherit
 * `currentColor`, so color comes from the parent button/text.
 */
@Component({
  selector: 'mui-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      [attr.width]="size()"
      [attr.height]="size()"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      @if (filled()) {
        <path [attr.d]="path()" [attr.fill]="'currentColor'" stroke="none" />
      } @else {
        @if (multi()) {
          <path [attr.d]="path()" />
        } @else {
          <path [attr.d]="path()" />
        }
      }
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      line-height: 0;
      flex-shrink: 0;
    }
  `,
  host: { '[attr.role]': 'null' },
})
export class MuiIcon {
  readonly name = input.required<IconName>();
  readonly size = input(18);
  /** Fill instead of stroke — used by play/pause-style glyphs. */
  readonly filled = computed(() => FILLED.has(this.name()));
  /** Multi-subpath icons need stroke (not fill). */
  readonly multi = computed(() => MULTI.has(this.name()));

  protected readonly path = computed(() => PATHS[this.name()]);
}

const FILLED: ReadonlySet<IconName> = new Set(['play', 'pause', 'prev', 'next']);
const MULTI: ReadonlySet<IconName> = new Set([
  'shuffle', 'repeat', 'repeat-one', 'volume', 'volume-low', 'mute', 'search', 'plus',
  'close', 'check', 'chevron-left', 'chevron-right', 'chevron-down', 'more', 'heart',
  'star', 'send', 'trash', 'edit', 'download', 'menu',
]);
